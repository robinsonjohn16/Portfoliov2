import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Template } from "@/models/template.model";
import { hasTemplateComponent } from "@/lib/template-resolve";
import { templateCover } from "@/lib/templates";

/**
 * GET /api/templates
 * Returns templates from DB (source of truth), sorted by order then name.
 */
export async function GET() {
  try {
    await connectDB();
    const rows = await Template.find({})
      .sort({ order: 1, name: 1 })
      .lean();

    const templates = rows.map((t) => ({
      ...t,
      image: templateCover(t.machineName, t.image),
      hasComponent: hasTemplateComponent(t.machineName),
    }));

    return NextResponse.json(
      { templates },
      { headers: { "Cache-Control": "s-maxage=3600, stale-while-revalidate=86400" } }
    );
  } catch (error) {
    console.error("GET /api/templates error:", error);
    return NextResponse.json(
      { error: "Failed to fetch templates." },
      { status: 500 }
    );
  }
}
