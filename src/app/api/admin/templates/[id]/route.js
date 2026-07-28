import { NextResponse } from "next/server";
import mongoose from "mongoose";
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
 * PATCH /api/admin/templates/[id]
 * Admin-only full template update (all Template collection fields).
 */
export async function PATCH(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await params;
    const body = await request.json();

    await connectDB();
    const current = await Template.findById(id).lean();
    if (!current) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }

    const nextName =
      body?.name !== undefined ? String(body.name || "").trim() : current.name;
    const nextMachineName =
      body?.machineName !== undefined
        ? toMachineName(body.machineName || nextName)
        : current.machineName;

    if (!nextName) {
      return NextResponse.json({ error: "Template name is required." }, { status: 400 });
    }
    if (!nextMachineName) {
      return NextResponse.json({ error: "Machine name is required." }, { status: 400 });
    }

    const duplicate = await Template.findOne({
      machineName: nextMachineName,
      _id: { $ne: current._id },
    })
      .select("_id")
      .lean();
    if (duplicate) {
      return NextResponse.json(
        { error: `Template machineName "${nextMachineName}" already exists.` },
        { status: 409 }
      );
    }

    const $set = {
      name: nextName,
      machineName: nextMachineName,
    };

    if (body?.description !== undefined) {
      $set.description = String(body.description || "").trim();
    }
    if (body?.image !== undefined) {
      $set.image = String(body.image || "").trim();
    }
    if (body?.order !== undefined && Number.isFinite(Number(body.order))) {
      $set.order = Number(body.order);
    }
    if (body?.isDarkMode !== undefined) {
      $set.isDarkMode = Boolean(body.isDarkMode);
    }

    let defaultCustomization = current.defaultCustomization || {};
    let customizationFields = current.customizationFields || [];
    let colorPresets = current.colorPresets || [];

    if (body?.manifest !== undefined) {
      const validation = parseAndValidateTemplateManifest(body.manifest, {
        machineName: nextMachineName,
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
    } else {
      if (body?.defaultCustomization !== undefined) {
        defaultCustomization = normalizeCustomization(body.defaultCustomization);
      }
      if (body?.customizationFields !== undefined) {
        customizationFields = normalizeCustomizationFields(
          body.customizationFields,
          defaultCustomization
        );
      }
      if (body?.colorPresets !== undefined) {
        colorPresets = normalizeColorPresets(
          body.colorPresets,
          customizationFields,
          defaultCustomization
        );
      }
    }

    $set.defaultCustomization = defaultCustomization;
    $set.customizationFields = customizationFields;
    $set.colorPresets = colorPresets;

    const objectId = mongoose.Types.ObjectId.createFromHexString(String(id));
    await Template.collection.updateOne({ _id: objectId }, { $set });
    const template = await Template.collection.findOne({ _id: objectId });

    return NextResponse.json({
      template,
      presetCount: Array.isArray(template?.colorPresets) ? template.colorPresets.length : 0,
      hasComponent: hasTemplateComponent(template.machineName),
      warning: hasTemplateComponent(template.machineName)
        ? null
        : `No React component for "${template.machineName}". Portfolios using this template will 404 until code is added.`,
    });
  } catch (error) {
    console.error("[PATCH /api/admin/templates/[id]]", error);
    return NextResponse.json({ error: "Failed to update template." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/templates/[id]
 * Admin-only template deletion.
 */
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await params;
    await connectDB();

    const doc = await Template.findById(id).select("machineName").lean();
    if (!doc) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }
    if (doc.machineName === "elegance") {
      return NextResponse.json(
        { error: 'Cannot delete default template "elegance".' },
        { status: 400 }
      );
    }

    await Template.deleteOne({ _id: id });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/admin/templates/[id]]", error);
    return NextResponse.json({ error: "Failed to delete template." }, { status: 500 });
  }
}
