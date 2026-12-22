import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { Template } from "@/models/template.model";
import { resolveTemplateDoc, resolveTemplateId } from "@/lib/template-resolve";
import { getEffectiveCustomization, pickCustomizationForFields } from "@/lib/template-customization";
import { resolveTemplateColorPresets } from "@/lib/template-color-presets";
import { updatePortfolioSchema, formatZodError } from "@/lib/validations/portfolio.schemas";
import { flushPortfolioCacheForPortfolio } from "@/lib/portfolio-cache";
import { getAuthenticatedUserId, apiError } from "@/lib/api-helpers";
import { normalizeSlug } from "@/lib/slug-helpers";
import { APP_CONFIG } from "@/lib/config";
import { getPublishAccessForUserId } from "@/lib/trial";
import { softDeletePortfolio } from "@/lib/portfolio-soft-delete";

// GET /api/portfolios/[id] — get full portfolio (owner only)
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    await connectDB();

    const portfolio = await Portfolio.findById(id).lean();
    if (!portfolio || portfolio.deletedAt) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    // Parallel: domain lookup + full template doc (replaces 3 sequential queries)
    const [domain, templateDoc] = await Promise.all([
      Domain.findOne({ portfolioId: id, type: "subdomain" }).lean(),
      resolveTemplateDoc(portfolio, Template),
    ]);

    const machineName = templateDoc?.machineName?.trim()?.toLowerCase() ?? "elegance";
    const customizationFields = templateDoc?.customizationFields ?? [];
    const templateDefaultCustomization = pickCustomizationForFields(
      templateDoc?.defaultCustomization ?? {},
      customizationFields
    );
    const effectiveCustomization = getEffectiveCustomization(
      templateDefaultCustomization,
      portfolio.customization,
      customizationFields
    );

    return NextResponse.json({
      portfolio: {
        ...portfolio,
        id: portfolio._id.toString(),
        templateId: portfolio.templateId?.toString?.() ?? null,
        machineName,
        slug: domain?.slug ?? "",
        url: domain?.domain ? `https://${domain.domain}` : null,
        templateIsDarkMode: Boolean(templateDoc?.isDarkMode),
        templateDefaultCustomization,
        templateCustomizationFields: customizationFields,
        templateColorPresets: resolveTemplateColorPresets(templateDoc),
        customization: effectiveCustomization,
      },
    });
  } catch (error) {
    console.error("[GET /api/portfolios/[id]]", error);
    return apiError(
      process.env.NODE_ENV === "development" ? error.message : "Failed to fetch portfolio.",
      500
    );
  }
}

// PATCH /api/portfolios/[id] — update portfolio (owner only)
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    let body;
    try {
      body = await request.json();
    } catch {
      return apiError("Invalid request body.");
    }

    const parsed = updatePortfolioSchema.safeParse(body);
    if (!parsed.success) {
      const { error, details } = formatZodError(parsed.error);
      return NextResponse.json(details ? { error, details } : { error }, { status: 400 });
    }
    body = parsed.data;

    await connectDB();

    const portfolio = await Portfolio.findById(id);
    if (!portfolio || portfolio.deletedAt) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    // Publishing requires active trial or paid plan. Users cannot unpublish (draft/archived).
    if (body.status != null && body.status !== portfolio.status) {
      if (body.status !== "published") {
        return apiError(
          "Unpublishing is not available. Delete your portfolio if you want to take it offline permanently.",
          400
        );
      }
      const access = await getPublishAccessForUserId(userId);
      if (!access.ok) {
        return NextResponse.json(
          { error: access.reason, code: access.code },
          { status: 402 }
        );
      }
    }

    const rootHost = APP_CONFIG.mainDomain.split(":")[0];
    const primaryDomain = await Domain.findOne({ portfolioId: id, type: "subdomain" }).lean();
    const currentSlug = primaryDomain?.slug ?? "";
    const staleCacheKeys = [];

    if (body.slug != null && body.slug !== currentSlug) {
      const newSlug = normalizeSlug(body.slug);
      if (!newSlug) return apiError("Invalid slug. It may be reserved or contain invalid characters.");
      const existingWithSlug = await Domain.findOne({ type: "subdomain", slug: newSlug }).lean();
      if (existingWithSlug && existingWithSlug.portfolioId.toString() !== id) {
        return apiError("A portfolio with this URL slug already exists.", 409);
      }
      if (currentSlug) {
        staleCacheKeys.push(currentSlug, primaryDomain?.domain, `${currentSlug}.${rootHost}`);
      }
      // Upsert: a portfolio restored without its subdomain has no record yet.
      await Domain.updateOne(
        { portfolioId: id, type: "subdomain" },
        {
          $set: { domain: `${newSlug}.${rootHost}`, slug: newSlug },
          $setOnInsert: { userId: portfolio.userId, isPrimary: true, verified: true },
        },
        { upsert: true }
      );
    }
    delete body.slug;

    if (body.templateId !== undefined) {
      try {
        body.templateId = await resolveTemplateId(body.templateId, Template);
      } catch (err) {
        if (err?.code === "TEMPLATE_NOT_FOUND") {
          return apiError(err.message, 404);
        }
        throw err;
      }
    }

    const templateDocForSave = await resolveTemplateDoc(
      { templateId: body.templateId ?? portfolio.templateId },
      Template
    );
    const customizationFields = templateDocForSave?.customizationFields ?? [];

    if (body.customization !== undefined) {
      body.customization = pickCustomizationForFields(body.customization, customizationFields);
    } else if (
      body.templateId !== undefined &&
      String(body.templateId || "") !== String(portfolio.templateId || "")
    ) {
      // Template changed — start from new template defaults.
      body.customization = {};
    }

    const allowedFields = [
      "title", "description", "status", "visibility", "templateId", "customization",
      "profile", "about", "skills", "projects", "experience", "education",
      "certifications", "achievements", "testimonials", "socialLinks",
    ];
    const updateData = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) updateData[field] = body[field];
    }

    const updated = await Portfolio.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    // Parallel: domain (may have changed) + full template doc
    const [domainAfter, templateDoc] = await Promise.all([
      Domain.findOne({ portfolioId: id, type: "subdomain" }).lean(),
      resolveTemplateDoc(updated, Template),
    ]);
    const machineName = templateDoc?.machineName?.trim()?.toLowerCase() ?? "elegance";
    const templateDefaultCustomization = pickCustomizationForFields(
      templateDoc?.defaultCustomization ?? {},
      customizationFields
    );
    const effectiveCustomization = getEffectiveCustomization(
      templateDefaultCustomization,
      updated.customization,
      customizationFields
    );

    await flushPortfolioCacheForPortfolio(id, staleCacheKeys);

    return NextResponse.json({
      success: true,
      portfolio: {
        ...updated,
        id: updated._id.toString(),
        templateId: updated.templateId?.toString?.() ?? null,
        machineName,
        slug: domainAfter?.slug ?? "",
        url: domainAfter?.domain ? `https://${domainAfter.domain}` : null,
        templateIsDarkMode: Boolean(templateDoc?.isDarkMode),
        templateDefaultCustomization,
        templateCustomizationFields: customizationFields,
        templateColorPresets: resolveTemplateColorPresets(templateDoc),
        customization: effectiveCustomization,
      },
    });
  } catch (error) {
    console.error("[PATCH /api/portfolios/[id]]", error);
    return apiError(
      process.env.NODE_ENV === "development" ? error.message : "Failed to update portfolio.",
      500
    );
  }
}

// DELETE /api/portfolios/[id] — soft-delete portfolio (owner only); subdomain is released
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    await connectDB();

    const portfolio = await Portfolio.findById(id);
    if (!portfolio || portfolio.deletedAt) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    await softDeletePortfolio(portfolio, { deletedBy: userId });

    return NextResponse.json({
      success: true,
      message: "Portfolio deleted. You can create a new one anytime.",
    });
  } catch (error) {
    console.error("[DELETE /api/portfolios/[id]]", error);
    return apiError(
      process.env.NODE_ENV === "development" ? error.message : "Failed to delete portfolio.",
      500
    );
  }
}
