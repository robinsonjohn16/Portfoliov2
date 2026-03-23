import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Account } from "@/models/account.model";
import { Package } from "@/models/package.model";

async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return token?.id || null;
}

// GET /api/user/me — get current user profile and linked providers
export async function GET(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(userId)
      .select("name email image phonecode phone role packageId trialEndsAt aiTokens createdAt +password")
      .lean();
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const accounts = await Account.find({ userId }).select("provider").lean();
    const providers = (accounts || []).map((a) => a.provider?.toLowerCase()).filter(Boolean);
    const hasPassword = !!user.password;
    delete user.password;

    // Resolve package (trial vs paid) for the user
    let packageInfo = null;
    if (user.packageId) {
      const pkg = await Package.findById(user.packageId)
        .select("_id name slug isTrial")
        .lean();
      if (pkg) {
        packageInfo = {
          id: pkg._id.toString(),
          name: pkg.name,
          slug: pkg.slug,
          isTrial: pkg.isTrial,
        };
      }
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image,
        phonecode: user.phonecode ?? null,
        phone: user.phone ?? null,
        createdAt: user.createdAt,
        providers,
        hasPassword,
        package: packageInfo,
        trialEndsAt: user.trialEndsAt ?? null,
        role: user.role ?? "user",
        aiTokens: user.aiTokens ?? 50,
      },
    });
  } catch (error) {
    console.error("[GET /api/user/me]", error);
    return NextResponse.json({ error: "Failed to fetch user." }, { status: 500 });
  }
}

// PATCH /api/user/me — update current user profile
export async function PATCH(request) {
  try {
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

    const updateData = {};
    if (body.name?.trim()) updateData.name = body.name.trim();
    if (body.image !== undefined) updateData.image = body.image;
    if (body.phonecode !== undefined) updateData.phonecode = body.phonecode?.trim() || null;
    if (body.phone !== undefined) updateData.phone = body.phone?.trim() || null;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const updated = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("name email image phonecode phone").lean();

    return NextResponse.json({
      success: true,
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        image: updated.image,
        phonecode: updated.phonecode,
        phone: updated.phone,
      },
    });
  } catch (error) {
    console.error("[PATCH /api/user/me]", error);
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}
