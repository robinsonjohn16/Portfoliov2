import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Package } from "@/models/package.model";
import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";
import { activePortfolioFilter } from "@/lib/portfolio-soft-delete";

function formatUser(u) {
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
    aiTokens: u.aiTokens ?? 50,
    createdAt: u.createdAt,
  };
}

// GET /api/admin/users/[id]
export async function GET(request, context) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await context.params;
    if (!id) return apiError("User ID required.");

    await connectDB();

    const user = await User.findById(id)
      .select("name email image role isActive packageId trialEndsAt aiTokens createdAt")
      .populate("packageId", "_id name slug isTrial")
      .lean();
    if (!user) return apiError("User not found.", 404);

    const [portfolio, deletedPortfolios] = await Promise.all([
      Portfolio.findOne({ userId: id, ...activePortfolioFilter })
        .select("_id title status updatedAt")
        .lean(),
      Portfolio.find({ userId: id, deletedAt: { $ne: null } })
        .select("_id title status deletedAt deletedSlug updatedAt")
        .sort({ deletedAt: -1 })
        .limit(20)
        .lean(),
    ]);

    let portfolioMeta = null;
    if (portfolio) {
      const domain = await Domain.findOne({ portfolioId: portfolio._id, type: "subdomain" })
        .select("slug domain")
        .lean();
      portfolioMeta = {
        id: portfolio._id.toString(),
        title: portfolio.title,
        status: portfolio.status,
        updatedAt: portfolio.updatedAt,
        slug: domain?.slug ?? "",
        url: domain?.domain ? `https://${domain.domain}` : null,
      };
    }

    return NextResponse.json({
      user: formatUser(user),
      portfolio: portfolioMeta,
      deletedPortfolios: deletedPortfolios.map((p) => ({
        id: p._id.toString(),
        title: p.title,
        status: p.status,
        deletedAt: p.deletedAt,
        deletedSlug: p.deletedSlug || "",
        updatedAt: p.updatedAt,
      })),
    });
  } catch (err) {
    console.error("[GET /api/admin/users/[id]]", err);
    return apiError("Failed to fetch user.", 500);
  }
}

// PATCH /api/admin/users/[id] — update package, trialEndsAt, role, aiTokens
export async function PATCH(request, context) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await context.params;
    if (!id) return apiError("User ID required.");

    let body;
    try {
      body = await request.json();
    } catch {
      return apiError("Invalid JSON body.");
    }

    await connectDB();

    const existing = await User.findById(id);
    if (!existing) return apiError("User not found.", 404);

    const update = {};

    if (body.packageId !== undefined) {
      if (body.packageId === null || body.packageId === "") {
        update.packageId = null;
      } else {
        const pkg = await Package.findById(body.packageId).select("_id").lean();
        if (!pkg) return apiError("Invalid packageId.");
        update.packageId = pkg._id;
      }
    }

    if (Object.prototype.hasOwnProperty.call(body, "trialEndsAt")) {
      const raw = body.trialEndsAt;
      if (raw === null || raw === "" || raw === undefined) {
        update.trialEndsAt = null;
      } else {
        const d = new Date(raw);
        update.trialEndsAt = isNaN(d.getTime()) ? null : d;
      }
    }

    if (body.role !== undefined) {
      if (!["user", "admin"].includes(body.role)) return apiError("Invalid role.");
      update.role = body.role;
    }

    if (body.aiTokens !== undefined) {
      const val = Number(body.aiTokens);
      if (!Number.isInteger(val) || val < 0) return apiError("aiTokens must be a non-negative integer.");
      update.aiTokens = val;
    }

    if (Object.keys(update).length === 0) return apiError("No valid fields to update.");

    const updated = await User.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true })
      .select("name email image role isActive packageId trialEndsAt aiTokens createdAt")
      .populate("packageId", "_id name slug isTrial")
      .lean();
    if (!updated) return apiError("User not found.", 404);

    return NextResponse.json({ success: true, user: formatUser(updated) });
  } catch (err) {
    console.error("[PATCH /api/admin/users/[id]]", err);
    return apiError("Failed to update user.", 500);
  }
}
