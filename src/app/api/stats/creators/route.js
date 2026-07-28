import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";

/**
 * GET /api/stats/creators
 * Public count of active creators (users) for social proof.
 */
export async function GET() {
  try {
    await connectDB();
    const count = await User.countDocuments({ isActive: { $ne: false } });
    return NextResponse.json(
      { count },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } }
    );
  } catch (error) {
    console.error("GET /api/stats/creators error:", error);
    return NextResponse.json({ count: 0 }, { status: 200 });
  }
}
