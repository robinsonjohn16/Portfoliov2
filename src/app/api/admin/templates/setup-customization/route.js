import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Template } from "@/models/template.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";
import {
  parseAndValidateTemplateManifest,
} from "@/lib/template-manifest";
import {
  toMachineName,
} from "@/lib/admin-template-helpers";
import { hasTemplateComponent } from "@/lib/template-resolve";
import {
  normalizeCustomizationFields,
} from "@/lib/admin-template-helpers";

/**
 * POST /api/admin/templates/setup-customization
 * Upsert template customization (defaultCustomization + customizationFields).
 * Body: { machineName, name?, description?, image?, order?, isDarkMode?, manifest? }
 *   OR: { machineName, name?, ..., defaultCustomization, customizationFields }
 */
export async function POST(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const body = await request.json();
    const machineName = toMachineName(body?.machineName || "");

    if (!machineName) {
      return NextResponse.json(
        { error: "machineName is required." },
        { status: 400 }
      );
    }

    let defaultCustomization;
    let customizationFields;
    let colorPresets = [];

    if (body?.manifest !== undefined) {
      const validation = parseAndValidateTemplateManifest(body.manifest, {
        machineName,
      });
      if (!validation.ok) {
        return NextResponse.json(
          {
            error: "Manifest validation failed.",
            errors: validation.errors,
            warnings: validation.warnings,
          },
          { status: 400 }
        );
      }
      defaultCustomization = validation.normalized.defaultCustomization;
      customizationFields = validation.normalized.customizationFields;
      colorPresets = validation.normalized.colorPresets ?? [];
    } else if (body?.defaultCustomization !== undefined) {
      const validation = parseAndValidateTemplateManifest(
        {
          defaultCustomization: body.defaultCustomization,
          customizationFields: body.customizationFields ?? [],
          colorPresets: body.colorPresets ?? [],
        },
        { machineName }
      );
      if (!validation.ok) {
        return NextResponse.json(
          {
            error: "Customization validation failed.",
            errors: validation.errors,
            warnings: validation.warnings,
          },
          { status: 400 }
        );
      }
      defaultCustomization = validation.normalized.defaultCustomization;
      customizationFields = validation.normalized.customizationFields;
      colorPresets = validation.normalized.colorPresets ?? [];
    } else {
      return NextResponse.json(
        { error: "Provide manifest or defaultCustomization." },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await Template.findOne({ machineName }).lean();
    const displayName =
      String(body?.name || existing?.name || "").trim() ||
      machineName.charAt(0).toUpperCase() + machineName.slice(1);

    const update = {
      name: displayName,
      machineName,
      defaultCustomization,
      customizationFields,
      colorPresets,
    };

    if (body?.description !== undefined) {
      update.description = String(body.description || "").trim();
    } else if (!existing) {
      update.description = "";
    }

    if (body?.image !== undefined) {
      update.image = String(body.image || "").trim();
    } else if (!existing) {
      update.image = "";
    }

    if (body?.order !== undefined && Number.isFinite(Number(body.order))) {
      update.order = Number(body.order);
    } else if (!existing) {
      update.order = 0;
    }

    if (body?.isDarkMode !== undefined) {
      update.isDarkMode = Boolean(body.isDarkMode);
    }

    let template;
    if (existing?._id) {
      await Template.collection.updateOne({ _id: existing._id }, { $set: update });
      template = await Template.collection.findOne({ _id: existing._id });
    } else {
      const now = new Date();
      const insertDoc = {
        ...update,
        description: update.description ?? "",
        image: update.image ?? "",
        order: update.order ?? 0,
        isDarkMode: update.isDarkMode ?? false,
        createdAt: now,
        updatedAt: now,
      };
      const { insertedId } = await Template.collection.insertOne(insertDoc);
      template = await Template.collection.findOne({ _id: insertedId });
    }

    return NextResponse.json({
      template,
      created: !existing,
      hasComponent: hasTemplateComponent(machineName),
      warning: hasTemplateComponent(machineName)
        ? null
        : `No React component for "${machineName}". Portfolios will 404 until code is added.`,
      keyCount: Object.keys(defaultCustomization).length,
      fieldCount: customizationFields.length,
      presetCount: colorPresets.length,
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON in manifest." }, { status: 400 });
    }
    console.error("[POST /api/admin/templates/setup-customization]", error);
    return NextResponse.json(
      { error: "Failed to save template customization." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/templates/setup-customization/validate
 * Dry-run validation only (same body as POST).
 */
export async function PUT(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const body = await request.json();
    const machineName = toMachineName(body?.machineName || "");

    if (!machineName) {
      return NextResponse.json(
        { error: "machineName is required." },
        { status: 400 }
      );
    }

    const raw =
      body?.manifest !== undefined
        ? body.manifest
        : {
            defaultCustomization: body?.defaultCustomization ?? {},
            customizationFields: body?.customizationFields ?? [],
            colorPresets: body?.colorPresets ?? [],
          };

    const validation = parseAndValidateTemplateManifest(raw, { machineName });

    return NextResponse.json({
      ok: validation.ok,
      errors: validation.errors,
      warnings: validation.warnings,
      normalized: validation.normalized,
      registeredInCode: hasTemplateComponent(machineName),
      keyCount: validation.normalized
        ? Object.keys(validation.normalized.defaultCustomization).length
        : 0,
      fieldCount: validation.normalized?.customizationFields?.length ?? 0,
      presetCount: validation.normalized?.colorPresets?.length ?? 0,
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }
    console.error("[PUT /api/admin/templates/setup-customization]", error);
    return NextResponse.json({ error: "Validation failed." }, { status: 500 });
  }
}
