import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Template } from "@/models/template.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";
import { hasTemplateComponent } from "@/lib/template-resolve";

/**
 * GET /api/admin/templates/registered
 * DB templates + whether a code component exists for machineName.
 */
export async function GET(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    await connectDB();
    const dbTemplates = await Template.find({})
      .sort({ order: 1, name: 1 })
      .lean();

    const templates = dbTemplates.map((t) => {
      const defaultKeys = Object.keys(t.defaultCustomization || {}).length;
      const fieldCount = Array.isArray(t.customizationFields)
        ? t.customizationFields.length
        : 0;
      const presetCount = Array.isArray(t.colorPresets) ? t.colorPresets.length : 0;

      return {
        id: t._id.toString(),
        templateId: t._id.toString(),
        machineName: t.machineName,
        name: t.name,
        description: t.description || "",
        image: t.image || "",
        order: t.order ?? 0,
        isDarkMode: Boolean(t.isDarkMode),
        hasComponent: hasTemplateComponent(t.machineName),
        defaultKeyCount: defaultKeys,
        fieldCount,
        presetCount,
        isConfigured: defaultKeys > 0 && fieldCount > 0 && presetCount > 0,
        updatedAt: t.updatedAt,
      };
    });

    return NextResponse.json({ templates });
  } catch (error) {
    console.error("[GET /api/admin/templates/registered]", error);
    return NextResponse.json({ error: "Failed to load templates." }, { status: 500 });
  }
}
