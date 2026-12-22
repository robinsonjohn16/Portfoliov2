import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Package } from "@/models/package.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";

// GET /api/admin/users — list/search users (admin only)
export async function GET(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    await connectDB();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const packageSlug = searchParams.get("package")?.trim()?.toLowerCase();
    const roleFilter = searchParams.get("role")?.trim()?.toLowerCase();
    const limit = Math.min(Number(searchParams.get("limit")) || 20, 100);
    const skip = Math.max(0, Number(searchParams.get("skip")) || 0);

    const filter = {};
    if (q) {
      const pattern = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: pattern, $options: "i" } },
        { email: { $regex: pattern, $options: "i" } },
      ];
    }
    if (roleFilter === "user" || roleFilter === "admin") filter.role = roleFilter;
    if (packageSlug === "trial" || packageSlug === "paid") {
      const pkg = await Package.findOne({ slug: packageSlug }).select("_id").lean();
      if (pkg) filter.packageId = pkg._id;
    }

    // populate("packageId") eliminates the separate Package.find batch query
    const [users, total] = await Promise.all([
      User.find(filter)
        .select("name email image role isActive packageId trialEndsAt createdAt")
        .populate("packageId", "_id name slug isTrial")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const list = users.map((u) => {
      const pkg = u.packageId;
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        image: u.image,
        role: u.role,
        isActive: u.isActive,
        packageId: pkg?._id?.toString() ?? null,
        package: pkg
          ? { id: pkg._id.toString(), name: pkg.name, slug: pkg.slug, isTrial: pkg.isTrial }
          : null,
        trialEndsAt: u.trialEndsAt ?? null,
        createdAt: u.createdAt,
      };
    });

    return NextResponse.json({ users: list, total });
  } catch (err) {
    console.error("[GET /api/admin/users]", err);
    return apiError("Failed to list users.", 500);
  }
}
