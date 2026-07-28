import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Template } from "@/models/template.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";

/**
 * POST /api/admin/templates/reorder
 * Body: { items: [{ id: string, order: number }] }
 */
export async function POST(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const body = await request.json();
    const items = Array.isArray(body?.items) ? body.items : [];

    if (!items.length) {
      return NextResponse.json({ error: "items array is required." }, { status: 400 });
    }

    await connectDB();

    const ops = items
      .filter((item) => item?.id && Number.isFinite(Number(item.order)))
      .map((item) => ({
        updateOne: {
          filter: { _id: item.id },
          update: { $set: { order: Number(item.order) } },
        },
      }));

    if (!ops.length) {
      return NextResponse.json({ error: "No valid reorder items." }, { status: 400 });
    }

    await Template.bulkWrite(ops);
    const templates = await Template.find({}).sort({ order: 1, name: 1 }).lean();

    return NextResponse.json({ templates });
  } catch (error) {
    console.error("[POST /api/admin/templates/reorder]", error);
    return NextResponse.json({ error: "Failed to reorder templates." }, { status: 500 });
  }
}
