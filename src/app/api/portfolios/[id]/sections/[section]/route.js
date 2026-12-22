import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { Template } from "@/models/template.model";
import { resolveTemplateDoc, resolveTemplateId } from "@/lib/template-resolve";
import { getEffectiveCustomization, pickCustomizationForFields } from "@/lib/template-customization";
import { resolveTemplateColorPresets } from "@/lib/template-color-presets";
import { sectionSchemas, formatZodError } from "@/lib/validations/portfolio.schemas";
import { getAuthenticatedUserId, apiError } from "@/lib/api-helpers";
import { normalizeSlug } from "@/lib/slug-helpers";
import { APP_CONFIG } from "@/lib/config";
import { flushPortfolioCacheForPortfolio } from "@/lib/portfolio-cache";
import { getPublishAccessForUserId } from "@/lib/trial";

const SECTION_KEYS = [
  "profile", "about", "skills", "experience", "education", "projects",
  "certifications", "achievements", "testimonials", "publications", "services",
  "socialLinks", "seo", "sectionVisibility", "sectionOrder", "sectionTitles", "navbar", "customization",
  "resume",
];
const META_KEYS = ["title", "description", "status", "visibility", "templateId"];

function normalizeSectionKey(rawSection) {
  const value = String(rawSection || "").trim();
  if (!value) return "";
  if (value === "meta") return "meta";
  const match = SECTION_KEYS.find((key) => key.toLowerCase() === value.toLowerCase());
  return match || "";
}

// GET /api/portfolios/[id]/sections/[section] — fetch one section (owner only)
export async function GET(request, { params }) {
  try {
    const { id, section } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    const sectionKey = normalizeSectionKey(section);
    if (!sectionKey) return apiError("Section key is required.");

    await connectDB();

    const portfolio = await Portfolio.findById(id).lean();
    if (!portfolio || portfolio.deletedAt) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    if (sectionKey === "meta") {
      const meta = {};
      for (const key of META_KEYS) {
        meta[key] = portfolio[key] != null ? (portfolio[key]?.toString?.() ?? portfolio[key]) : null;
      }
      const subdomainDomain = await Domain.findOne({ portfolioId: id, type: "subdomain" })
        .select("slug")
        .lean();
      meta.slug = subdomainDomain?.slug ?? "";
      return NextResponse.json({ meta });
    }

    if (SECTION_KEYS.includes(sectionKey)) {
      return NextResponse.json({ [sectionKey]: portfolio[sectionKey] ?? null });
    }

    return apiError("Invalid section.");
  } catch (error) {
    console.error("[GET /api/portfolios/[id]/sections/[section]]", error);
    return apiError(
      process.env.NODE_ENV === "development" ? error.message : "Failed to fetch section.",
      500
    );
  }
}

// PATCH /api/portfolios/[id]/sections/[section] — update one section (owner only)
export async function PATCH(request, { params }) {
  try {
    const { id, section } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    const sectionKey = normalizeSectionKey(section);
    if (!sectionKey) return apiError("Section key is required.");

    let body;
    try {
      body = await request.json();
    } catch {
      return apiError("Invalid request body.");
    }

    const schema = sectionSchemas[sectionKey];
    if (!schema) return apiError("Invalid section.");

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const { error, details } = formatZodError(parsed.error);
      return NextResponse.json(details ? { error, details } : { error }, { status: 400 });
    }
    body = parsed.data;

    await connectDB();

    const portfolio = await Portfolio.findById(id);
    if (!portfolio || portfolio.deletedAt) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    const staleCacheKeys = [];
    const updateData = {};

    if (sectionKey === "meta") {
      // Same gate as PATCH /api/portfolios/[id] — this route must not bypass it.
      if (body.status != null && body.status !== portfolio.status) {
        if (body.status !== "published") {
          return apiError(
            "Unpublishing is not available. Delete your portfolio if you want to take it offline permanently.",
            400
          );
        }
        const access = await getPublishAccessForUserId(userId);
        if (!access.ok) {
          return NextResponse.json({ error: access.reason, code: access.code }, { status: 402 });
        }
      }

      const subdomainDomain = await Domain.findOne({ portfolioId: id, type: "subdomain" }).lean();
      const currentSlug = subdomainDomain?.slug ?? "";
      const rootHost = APP_CONFIG.mainDomain.split(":")[0];

      for (const key of META_KEYS) {
        if (body[key] !== undefined) updateData[key] = body[key];
      }
      if (body.templateId !== undefined) {
        try {
          updateData.templateId = await resolveTemplateId(body.templateId, Template);
        } catch (err) {
          if (err?.code === "TEMPLATE_NOT_FOUND") {
            return apiError(err.message, 404);
          }
          throw err;
        }
        // Drop old template overrides so the new template's defaults apply.
        if (
          String(updateData.templateId || "") !==
          String(portfolio.templateId || "")
        ) {
          updateData.customization = {};
        }
      }

      if (body.slug != null && body.slug !== currentSlug) {
        const newSlug = normalizeSlug(body.slug);
        if (!newSlug) return apiError("Invalid slug. It may be reserved or contain invalid characters.");
        const existingWithSlug = await Domain.findOne({ type: "subdomain", slug: newSlug }).lean();
        if (existingWithSlug && existingWithSlug.portfolioId.toString() !== id) {
          return apiError("A portfolio with this URL slug already exists.", 409);
        }
        if (currentSlug) {
          staleCacheKeys.push(currentSlug, subdomainDomain?.domain, `${currentSlug}.${rootHost}`);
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
    } else if (SECTION_KEYS.includes(sectionKey)) {
      if (sectionKey === "customization") {
        const templateDoc = await resolveTemplateDoc(portfolio, Template);
        updateData[sectionKey] = pickCustomizationForFields(
          body,
          templateDoc?.customizationFields ?? []
        );
      } else if (sectionKey === "sectionTitles") {
        // Always replace the whole map so cleared headings don't linger.
        updateData.sectionTitles =
          body && typeof body === "object" && !Array.isArray(body) ? body : {};
      } else {
        updateData[sectionKey] = body;
      }
    } else {
      return apiError("Invalid section.");
    }

    if (Object.keys(updateData).length === 0) {
      return apiError("No valid fields to update.");
    }

    // Mixed paths (sectionTitles / sectionVisibility) can be dropped by a stale
    // compiled model during Next hot reload — force the schema path to exist.
    if (updateData.sectionTitles !== undefined && !Portfolio.schema.path("sectionTitles")) {
      return apiError("Server schema out of date. Restart the app and try again.", 500);
    }

    const updated = await Portfolio.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    if (updateData.sectionTitles !== undefined && updated) {
      const persisted = updated.sectionTitles;
      const expectedKeys = Object.keys(updateData.sectionTitles);
      const missing =
        !persisted ||
        typeof persisted !== "object" ||
        expectedKeys.some((key) => persisted[key] !== updateData.sectionTitles[key]);
      if (missing && expectedKeys.length > 0) {
        // Fallback write if strict mode silently stripped the Mixed path.
        await Portfolio.collection.updateOne(
          { _id: portfolio._id },
          { $set: { sectionTitles: updateData.sectionTitles } }
        );
        updated.sectionTitles = updateData.sectionTitles;
      }
    }

    // Parallel: domain slug + full template doc (replaces 3 sequential queries)
    const [domainAfter, templateDoc] = await Promise.all([
      Domain.findOne({ portfolioId: id, type: "subdomain" }).select("slug").lean(),
      resolveTemplateDoc(updated, Template),
    ]);
    const machineName = templateDoc?.machineName?.trim()?.toLowerCase() ?? "elegance";
    const customizationFields = templateDoc?.customizationFields ?? [];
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
        templateIsDarkMode: Boolean(templateDoc?.isDarkMode),
        templateDefaultCustomization,
        templateCustomizationFields: customizationFields,
        templateColorPresets: resolveTemplateColorPresets(templateDoc),
        customization: effectiveCustomization,
      },
    });
  } catch (error) {
    console.error("[PATCH /api/portfolios/[id]/sections/[section]]", error);
    return apiError(
      process.env.NODE_ENV === "development" ? error.message : "Failed to update section.",
      500
    );
  }
}
