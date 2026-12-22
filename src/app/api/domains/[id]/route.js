import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectDB from "@/lib/db";
import { Domain } from "@/models/domain.model";
import { flushPortfolioCacheForPortfolio } from "@/lib/portfolio-cache";

async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return token?.id || null;
}

// PATCH /api/domains/[id] — update domain settings
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    await connectDB();

    const domain = await Domain.findById(id);
    if (!domain) {
      return NextResponse.json({ error: "Domain not found." }, { status: 404 });
    }
    if (domain.userId.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    if (domain.type === "subdomain") {
      return NextResponse.json({ error: "Subdomain records cannot be edited directly." }, { status: 400 });
    }

    const updateData = {};
    if (body.isPrimary !== undefined) updateData.isPrimary = body.isPrimary;
    if (body.redirectTo !== undefined) updateData.redirectTo = body.redirectTo;
    // `verified` is not accepted here: an owner can't vouch for their own domain.

    const updated = await Domain.findByIdAndUpdate(id, { $set: updateData }, { new: true }).lean();

    await flushPortfolioCacheForPortfolio(domain.portfolioId.toString());

    return NextResponse.json({
      success: true,
      domain: {
        id: updated._id.toString(),
        domain: updated.domain,
        isPrimary: updated.isPrimary,
        verified: updated.verified,
        redirectTo: updated.redirectTo,
      },
    });
  } catch (error) {
    console.error("[PATCH /api/domains/[id]]", error);
    return NextResponse.json({ error: "Failed to update domain." }, { status: 500 });
  }
}

// DELETE /api/domains/[id] — disconnect a custom domain
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();

    const domain = await Domain.findById(id);
    if (!domain) {
      return NextResponse.json({ error: "Domain not found." }, { status: 404 });
    }
    if (domain.userId.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    if (domain.type === "subdomain") {
      return NextResponse.json(
        { error: "Subdomain records are managed automatically and cannot be removed here." },
        { status: 400 }
      );
    }

    await Domain.findByIdAndDelete(id);
    await flushPortfolioCacheForPortfolio(domain.portfolioId.toString(), [domain.domain]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/domains/[id]]", error);
    return NextResponse.json({ error: "Failed to disconnect domain." }, { status: 500 });
  }
}
