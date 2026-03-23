import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { Template } from "@/models/template.model";
import { getTemplateMachineName, resolveTemplateId } from "@/lib/template-resolve";
import { getEffectiveCustomization } from "@/lib/template-registry";
import { updatePortfolioSchema, formatZodError } from "@/lib/validations/portfolio.schemas";

async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return token?.id || null;
}

// GET /api/portfolios/[id] — get full portfolio (owner only)
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();

    const portfolio = await Portfolio.findById(id).lean();
    if (!portfolio) {
      return NextResponse.json({ error: "Portfolio not found." }, { status: 404 });
    }
    if (portfolio.userId.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const domain = await Domain.findOne({ portfolioId: id, type: "subdomain" }).lean();
    const machineName = await getTemplateMachineName(portfolio, Template);
    const templateDoc = await Template.findOne({ machineName }).select("isDarkMode defaultCustomization").lean();
    const templateIsDarkMode = Boolean(templateDoc?.isDarkMode);
    const templateDefaultCustomization = templateDoc?.defaultCustomization ?? {};
    const effectiveCustomization = getEffectiveCustomization(templateDefaultCustomization, portfolio.customization);

    const templateIdStr = portfolio.templateId?.toString?.() ?? null;

    return NextResponse.json({
      portfolio: {
        ...portfolio,
        id: portfolio._id.toString(),
        templateId: templateIdStr,
        machineName,
        slug: domain?.slug ?? "",
        url: domain?.domain ? `https://${domain.domain}` : null,
        templateIsDarkMode,
        templateDefaultCustomization,
        customization: effectiveCustomization,
      },
    });
  } catch (error) {
    console.error("[GET /api/portfolios/[id]]", error);
    return NextResponse.json({ error: "Failed to fetch portfolio." }, { status: 500 });
  }
}

// PATCH /api/portfolios/[id] — update portfolio (owner only)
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

    const parsed = updatePortfolioSchema.safeParse(body);
    if (!parsed.success) {
      const { error, details } = formatZodError(parsed.error);
      return NextResponse.json(
        details ? { error, details } : { error },
        { status: 400 }
      );
    }
    body = parsed.data;

    await connectDB();

    const portfolio = await Portfolio.findById(id);
    if (!portfolio) {
      return NextResponse.json({ error: "Portfolio not found." }, { status: 404 });
    }
    if (portfolio.userId.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const rootHost = (process.env.NEXT_PUBLIC_MAIN_DOMAIN || process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000").split(":")[0];
    const primaryDomain = await Domain.findOne({ portfolioId: id, type: "subdomain" }).lean();
    const currentSlug = primaryDomain?.slug ?? "";

    if (body.slug != null && body.slug !== currentSlug) {
      const newSlug = String(body.slug).trim().toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9-]/g, "");
      if (!newSlug) {
        return NextResponse.json({ error: "Invalid slug." }, { status: 400 });
      }
      const existingWithSlug = await Domain.findOne({ type: "subdomain", slug: newSlug }).lean();
      if (existingWithSlug && existingWithSlug.portfolioId.toString() !== id) {
        return NextResponse.json({ error: "You already have a portfolio with this URL slug." }, { status: 409 });
      }
      await Domain.updateOne(
        { portfolioId: id, type: "subdomain" },
        { $set: { domain: `${newSlug}.${rootHost}`, slug: newSlug } }
      );
    }
    delete body.slug;

    if (body.templateId !== undefined) {
      const resolved = await resolveTemplateId(body.templateId, Template);
      body.templateId = resolved;
    }

    const allowedFields = [
      "title", "description", "status", "visibility", "templateId", "customization",
      "profile", "about", "skills", "projects", "experience", "education",
      "certifications", "achievements", "testimonials", "socialLinks",
    ];

    const updateData = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    const updated = await Portfolio.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    const domainAfter = await Domain.findOne({ portfolioId: id, type: "subdomain" }).lean();
    const machineName = await getTemplateMachineName(updated, Template);
    const templateDoc = await Template.findOne({ machineName }).select("isDarkMode defaultCustomization").lean();
    const templateIsDarkMode = Boolean(templateDoc?.isDarkMode);
    const templateDefaultCustomization = templateDoc?.defaultCustomization ?? {};
    const effectiveCustomization = getEffectiveCustomization(templateDefaultCustomization, updated.customization);

    return NextResponse.json({
      success: true,
      portfolio: {
        ...updated,
        id: updated._id.toString(),
        templateId: updated.templateId?.toString?.() ?? null,
        machineName,
        slug: domainAfter?.slug ?? "",
        url: domainAfter?.domain ? `https://${domainAfter.domain}` : null,
        templateIsDarkMode,
        templateDefaultCustomization,
        customization: effectiveCustomization,
      },
    });
  } catch (error) {
    console.error("[PATCH /api/portfolios/[id]]", error);
    return NextResponse.json(
      { error: process.env.NODE_ENV === "development" ? error.message : "Failed to update portfolio." },
      { status: 500 }
    );
  }
}

// DELETE /api/portfolios/[id] — delete portfolio and its domains (owner only)
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();

    const portfolio = await Portfolio.findById(id);
    if (!portfolio) {
      return NextResponse.json({ error: "Portfolio not found." }, { status: 404 });
    }
    if (portfolio.userId.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    await Domain.deleteMany({ portfolioId: id });
    await Portfolio.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/portfolios/[id]]", error);
    return NextResponse.json({ error: "Failed to delete portfolio." }, { status: 500 });
  }
}
