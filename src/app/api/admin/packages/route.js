import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Package } from "@/models/package.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";

/**
 * GET /api/admin/packages
 * List subscription packages (trial, paid) for admin dropdowns. Admin only.
 */
export async function GET(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);
    await connectDB();
    const packages = await Package.find({}).sort({ order: 1 }).select("_id name slug isTrial").lean();
    return NextResponse.json({
      packages: packages.map((p) => ({
        id: p._id.toString(),
        name: p.name,
        slug: p.slug,
        isTrial: p.isTrial,
      })),
    });
  } catch (err) {
    console.error("[GET /api/admin/packages]", err);
    return NextResponse.json({ error: "Failed to list packages." }, { status: 500 });
  }
}
