import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Pricing } from "@/models/pricing.model";

/**
 * GET /api/pricing
 * Returns all pricing packages from DB, sorted by order then name.
 */
export async function GET() {
  try {
    await connectDB();
    const packages = await Pricing.find({})
      .sort({ order: 1, name: 1 })
      .lean();
    return NextResponse.json(
      { packages },
      { headers: { "Cache-Control": "s-maxage=3600, stale-while-revalidate=86400" } }
    );
  } catch (error) {
    console.error("GET /api/pricing error:", error);
    return NextResponse.json(
      { error: "Failed to fetch pricing." },
      { status: 500 }
    );
  }
}
