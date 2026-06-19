import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { Template } from "@/models/template.model";
import { resolveTemplateDoc, resolveTemplateId } from "@/lib/template-resolve";
import { getEffectiveCustomization } from "@/lib/template-registry";
import { sectionSchemas, formatZodError } from "@/lib/validations/portfolio.schemas";
import { getAuthenticatedUserId, apiError } from "@/lib/api-helpers";
import { normalizeSlug } from "@/lib/slug-helpers";
import { APP_CONFIG } from "@/lib/config";

const SECTION_KEYS = [
  "profile", "about", "skills", "experience", "education", "projects",
  "certifications", "achievements", "testimonials", "socialLinks", "customization",
];
const META_KEYS = ["title", "description", "status", "visibility", "templateId"];

function normalizeSectionKey(rawSection) {
  const value = String(rawSection || "").trim();
  if (!value) return "";
  const lowered = value.toLowerCase();
  const aliases = { sociallinks: "socialLinks" };
  return aliases[lowered] || lowered;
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
    if (!portfolio) return apiError("Portfolio not found.", 404);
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
    if (!portfolio) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    const updateData = {};

    if (sectionKey === "meta") {
      for (const key of META_KEYS) {
        if (body[key] !== undefined) updateData[key] = body[key];
      }
      if (body.templateId !== undefined) {
        updateData.templateId = await resolveTemplateId(body.templateId, Template);
      }

      const subdomainDomain = await Domain.findOne({ portfolioId: id, type: "subdomain" }).lean();
      const currentSlug = subdomainDomain?.slug ?? "";

      if (body.slug != null && body.slug !== currentSlug) {
        const newSlug = normalizeSlug(body.slug);
        if (!newSlug) return apiError("Invalid slug. It may be reserved or contain invalid characters.");
        const existingWithSlug = await Domain.findOne({ type: "subdomain", slug: newSlug }).lean();
        if (existingWithSlug && existingWithSlug.portfolioId.toString() !== id) {
          return apiError("A portfolio with this URL slug already exists.", 409);
        }
        const rootHost = APP_CONFIG.mainDomain.split(":")[0];
        await Domain.updateOne(
          { portfolioId: id, type: "subdomain" },
          { $set: { domain: `${newSlug}.${rootHost}`, slug: newSlug } }
        );
      }
    } else if (SECTION_KEYS.includes(sectionKey)) {
      updateData[sectionKey] = body;
    } else {
      return apiError("Invalid section.");
    }

    if (Object.keys(updateData).length === 0) {
      return apiError("No valid fields to update.");
    }

    const updated = await Portfolio.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    // Parallel: domain slug + full template doc (replaces 3 sequential queries)
    const [domainAfter, templateDoc] = await Promise.all([
      Domain.findOne({ portfolioId: id, type: "subdomain" }).select("slug").lean(),
      resolveTemplateDoc(updated, Template),
    ]);
    const machineName = templateDoc?.machineName?.trim()?.toLowerCase() ?? "elegance";
    const effectiveCustomization = getEffectiveCustomization(
      templateDoc?.defaultCustomization ?? {},
      updated.customization
    );

    return NextResponse.json({
      success: true,
      portfolio: {
        ...updated,
        id: updated._id.toString(),
        templateId: updated.templateId?.toString?.() ?? null,
        machineName,
        slug: domainAfter?.slug ?? "",
        templateIsDarkMode: Boolean(templateDoc?.isDarkMode),
        templateDefaultCustomization: templateDoc?.defaultCustomization ?? {},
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
