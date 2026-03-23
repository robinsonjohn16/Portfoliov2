import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { Template } from "@/models/template.model";
import { getTemplateMachineName, resolveTemplateId } from "@/lib/template-resolve";
import { getEffectiveCustomization } from "@/lib/template-registry";
import { sectionSchemas, formatZodError } from "@/lib/validations/portfolio.schemas";

const SECTION_KEYS = [
  "profile",
  "about",
  "skills",
  "experience",
  "education",
  "projects",
  "certifications",
  "achievements",
  "testimonials",
  "socialLinks",
  "customization",
];
const META_KEYS = ["title", "description", "status", "visibility", "templateId"];

async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return token?.id || null;
}

/**
 * GET /api/portfolios/[id]/sections/[section]
 * Fetch a single section of a portfolio. Owner only.
 */
export async function GET(request, { params }) {
  try {
    const { id, section } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const sectionKey = (section || "").trim().toLowerCase();
    if (!sectionKey) {
      return NextResponse.json({ error: "Section key is required." }, { status: 400 });
    }

    await connectDB();

    const portfolio = await Portfolio.findById(id).lean();
    if (!portfolio) {
      return NextResponse.json({ error: "Portfolio not found." }, { status: 404 });
    }
    if (portfolio.userId.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (sectionKey === "meta") {
      const meta = {};
      for (const key of META_KEYS) meta[key] = portfolio[key] != null ? (portfolio[key]?.toString?.() ?? portfolio[key]) : null;
      const subdomainDomain = await Domain.findOne({ portfolioId: id, type: "subdomain" }).select("slug").lean();
      meta.slug = subdomainDomain?.slug ?? "";
      return NextResponse.json({ meta });
    }

    if (SECTION_KEYS.includes(sectionKey)) {
      const value = portfolio[sectionKey];
      return NextResponse.json({ [sectionKey]: value ?? null });
    }

    return NextResponse.json({ error: "Invalid section." }, { status: 400 });
  } catch (error) {
    console.error("[GET /api/portfolios/[id]/sections/[section]]", error);
    return NextResponse.json(
      { error: process.env.NODE_ENV === "development" ? error.message : "Failed to fetch section." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/portfolios/[id]/sections/[section]
 * Update a single section (or meta) of a portfolio. Body is the section payload only.
 * - section = profile | about | skills | experience | education | projects | certifications | achievements | testimonials | socialLinks | customization | meta
 * - For "meta", body may contain { title?, description?, slug?, status?, visibility?, templateId? }
 */
export async function PATCH(request, { params }) {
  try {
    const { id, section } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const sectionKey = (section || "").trim().toLowerCase();
    if (!sectionKey) {
      return NextResponse.json({ error: "Section key is required." }, { status: 400 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const schema = sectionSchemas[sectionKey];
    if (!schema) {
      return NextResponse.json({ error: "Invalid section." }, { status: 400 });
    }
    const parsed = schema.safeParse(body);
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

    const updateData = {};

    if (sectionKey === "meta") {
      for (const key of META_KEYS) {
        if (body[key] !== undefined) {
          updateData[key] = body[key];
        }
      }
      if (body.templateId !== undefined) {
        const resolved = await resolveTemplateId(body.templateId, Template);
        updateData.templateId = resolved;
      }
      const subdomainDomain = await Domain.findOne({ portfolioId: id, type: "subdomain" }).lean();
      const currentSlug = subdomainDomain?.slug ?? "";
      if (body.slug != null && body.slug !== currentSlug) {
        const newSlug = String(body.slug).trim().toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9-]/g, "");
        if (!newSlug) {
          return NextResponse.json({ error: "Invalid slug." }, { status: 400 });
        }
        const existingWithSlug = await Domain.findOne({ type: "subdomain", slug: newSlug }).lean();
        if (existingWithSlug && existingWithSlug.portfolioId.toString() !== id) {
          return NextResponse.json({ error: "You already have a portfolio with this URL slug." }, { status: 409 });
        }
        const rootHost = (process.env.NEXT_PUBLIC_MAIN_DOMAIN || process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000").split(":")[0];
        await Domain.updateOne(
          { portfolioId: id, type: "subdomain" },
          { $set: { domain: `${newSlug}.${rootHost}`, slug: newSlug } }
        );
      }
    } else if (SECTION_KEYS.includes(sectionKey)) {
      updateData[sectionKey] = body;
    } else {
      return NextResponse.json({ error: "Invalid section." }, { status: 400 });
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const updated = await Portfolio.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    const machineName = await getTemplateMachineName(updated, Template);
    const domainAfter = await Domain.findOne({ portfolioId: id, type: "subdomain" }).select("slug").lean();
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
        templateIsDarkMode,
        templateDefaultCustomization,
        customization: effectiveCustomization,
      },
    });
  } catch (error) {
    console.error("[PATCH /api/portfolios/[id]/sections/[section]]", error);
    return NextResponse.json(
      { error: process.env.NODE_ENV === "development" ? error.message : "Failed to update section." },
      { status: 500 }
    );
  }
}
