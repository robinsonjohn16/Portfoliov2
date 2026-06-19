import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Template } from "@/models/template.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";

function toMachineName(value = "") {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeCustomization(value) {
  if (!value) return {};
  if (typeof value === "object") return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  return {};
}

/**
 * PATCH /api/admin/templates/[id]
 * Admin-only template update.
 */
export async function PATCH(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await params;
    const body = await request.json();

    await connectDB();
    const current = await Template.findById(id);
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

    current.name = nextName;
    current.machineName = nextMachineName;
    if (body?.description !== undefined) current.description = String(body.description || "").trim();
    if (body?.image !== undefined) current.image = String(body.image || "").trim();
    if (body?.order !== undefined && Number.isFinite(Number(body.order))) {
      current.order = Number(body.order);
    }
    if (body?.isDarkMode !== undefined) current.isDarkMode = Boolean(body.isDarkMode);
    if (body?.defaultCustomization !== undefined) {
      current.defaultCustomization = normalizeCustomization(body.defaultCustomization);
    }

    await current.save();
    return NextResponse.json({ template: current });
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
