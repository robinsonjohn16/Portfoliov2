import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Template } from "@/models/template.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";
import {
  normalizeCustomization,
  normalizeCustomizationFields,
  normalizeColorPresets,
  toMachineName,
} from "@/lib/admin-template-helpers";
import { hasTemplateComponent } from "@/lib/template-resolve";
import { parseAndValidateTemplateManifest } from "@/lib/template-manifest";

/**
 * GET /api/admin/templates
 * Admin-only full template listing.
 */
export async function GET(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);
    await connectDB();
    const templates = await Template.find({})
      .sort({ order: 1, name: 1 })
      .lean();
    return NextResponse.json({ templates });
  } catch (error) {
    console.error("[GET /api/admin/templates]", error);
    return NextResponse.json({ error: "Failed to fetch templates." }, { status: 500 });
  }
}

/**
 * POST /api/admin/templates
 * Admin-only create template record.
 */
export async function POST(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const body = await request.json();
    const name = String(body?.name || "").trim();
    const machineName = toMachineName(body?.machineName || name);

    if (!name) {
      return NextResponse.json({ error: "Template name is required." }, { status: 400 });
    }
    if (!machineName) {
      return NextResponse.json({ error: "Machine name is required." }, { status: 400 });
    }

    await connectDB();

    const existing = await Template.findOne({ machineName }).select("_id").lean();
    if (existing) {
      return NextResponse.json(
        { error: `Template machineName "${machineName}" already exists. Use customization setup to update.` },
        { status: 409 }
      );
    }

    let defaultCustomization = normalizeCustomization(body?.defaultCustomization);
    let customizationFields = normalizeCustomizationFields(
      body?.customizationFields,
      defaultCustomization
    );
    let colorPresets = normalizeColorPresets(body?.colorPresets);

    if (body?.manifest !== undefined) {
      const validation = parseAndValidateTemplateManifest(body.manifest, { machineName });
      if (!validation.ok) {
        return NextResponse.json(
          { error: "Manifest validation failed.", errors: validation.errors, warnings: validation.warnings },
          { status: 400 }
        );
      }
      defaultCustomization = validation.normalized.defaultCustomization;
      customizationFields = validation.normalized.customizationFields;
      colorPresets = validation.normalized.colorPresets ?? [];
    }

    const doc = new Template({
      name,
      machineName,
      description: String(body?.description || "").trim(),
      image: String(body?.image || "").trim(),
      order: Number.isFinite(Number(body?.order)) ? Number(body.order) : 0,
      isDarkMode: Boolean(body?.isDarkMode),
      defaultCustomization,
      customizationFields,
      colorPresets,
    });
    await doc.save({ strict: false });
    const template = doc.toObject();

    return NextResponse.json(
      {
        template,
        presetCount: colorPresets.length,
        hasComponent: hasTemplateComponent(machineName),
        warning: hasTemplateComponent(machineName)
          ? null
          : `No React component for "${machineName}". Add src/components/templates/${machineName}/page.tsx`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/admin/templates]", error);
    return NextResponse.json({ error: "Failed to create template." }, { status: 500 });
  }
}
