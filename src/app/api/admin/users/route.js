import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Package } from "@/models/package.model";

async function requireAdmin(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.id) return { ok: false, status: 401, error: "Unauthorized." };
  if (token.role !== "admin") return { ok: false, status: 403, error: "Admin only." };
  return { ok: true, userId: token.id };
}

/**
 * GET /api/admin/users
 * List/search users. Admin only.
 * Query: q (search by name or email), limit (default 20), skip (default 0).
 */
export async function GET(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const packageSlug = searchParams.get("package")?.trim()?.toLowerCase();
    const roleFilter = searchParams.get("role")?.trim()?.toLowerCase();
    const limit = Math.min(Number(searchParams.get("limit")) || 20, 100);
    const skip = Math.max(0, Number(searchParams.get("skip")) || 0);

    const filter = {};
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ];
    }
    if (roleFilter === "user" || roleFilter === "admin") {
      filter.role = roleFilter;
    }
    if (packageSlug === "trial" || packageSlug === "paid") {
      const pkg = await Package.findOne({ slug: packageSlug }).select("_id").lean();
      if (pkg) filter.packageId = pkg._id;
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("name email image role isActive packageId trialEndsAt createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const packageIds = [...new Set(users.map((u) => u.packageId).filter(Boolean))];
    const packages = await Package.find({ _id: { $in: packageIds } })
      .select("_id name slug isTrial")
      .lean();
    const packageMap = Object.fromEntries(packages.map((p) => [p._id.toString(), p]));

    const list = users.map((u) => {
      const pkg = u.packageId ? packageMap[u.packageId.toString()] : null;
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        image: u.image,
        role: u.role,
        isActive: u.isActive,
        packageId: u.packageId?.toString() ?? null,
        package: pkg ? { id: pkg._id.toString(), name: pkg.name, slug: pkg.slug, isTrial: pkg.isTrial } : null,
        trialEndsAt: u.trialEndsAt ?? null,
        createdAt: u.createdAt,
      };
    });

    return NextResponse.json({ users: list, total });
  } catch (err) {
    console.error("[GET /api/admin/users]", err);
    return NextResponse.json({ error: "Failed to list users." }, { status: 500 });
  }
}
