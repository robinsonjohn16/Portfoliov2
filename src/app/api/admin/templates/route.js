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
 * GET /api/admin/templates
 * Admin-only full template listing.
 */
export async function GET(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);
    await connectDB();
    const templates = await Template.find({}).sort({ order: 1, name: 1 }).lean();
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
        { error: `Template machineName "${machineName}" already exists.` },
        { status: 409 }
      );
    }

    const template = await Template.create({
      name,
      machineName,
      description: String(body?.description || "").trim(),
      image: String(body?.image || "").trim(),
      order: Number.isFinite(Number(body?.order)) ? Number(body.order) : 0,
      isDarkMode: Boolean(body?.isDarkMode),
      defaultCustomization: normalizeCustomization(body?.defaultCustomization),
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/templates]", error);
    return NextResponse.json({ error: "Failed to create template." }, { status: 500 });
  }
}
