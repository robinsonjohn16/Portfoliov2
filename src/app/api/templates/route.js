import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Template } from "@/models/template.model";

/**
 * GET /api/templates
 * Returns all templates from DB, sorted by order then name.
 * Used by builder and template picker.
 */
export async function GET() {
  try {
    await connectDB();
    const templates = await Template.find({})
      .sort({ order: 1, name: 1 })
      .lean();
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
