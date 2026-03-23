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
 * GET /api/admin/users/[id]
 * Get one user with package. Admin only.
 */
export async function GET(request, context) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const params = await context.params;
    const id = params?.id;
    if (!id) {
      return NextResponse.json({ error: "User ID required." }, { status: 400 });
    }

    await connectDB();

    const user = await User.findById(id)
      .select("name email image role isActive packageId trialEndsAt aiTokens createdAt")
      .lean();
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    let packageInfo = null;
    if (user.packageId) {
      const pkg = await Package.findById(user.packageId).select("_id name slug isTrial").lean();
      if (pkg) {
        packageInfo = {
          id: pkg._id.toString(),
          name: pkg.name,
          slug: pkg.slug,
          isTrial: pkg.isTrial,
        };
      }
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
        isActive: user.isActive,
        packageId: user.packageId?.toString() ?? null,
        package: packageInfo,
        trialEndsAt: user.trialEndsAt ?? null,
        aiTokens: user.aiTokens ?? 50,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("[GET /api/admin/users/[id]]", err);
    return NextResponse.json({ error: "Failed to fetch user." }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/users/[id]
 * Update user (package, trialEndsAt, role). Admin only.
 * Body: { packageId?: string | null, trialEndsAt?: string (ISO) | null, role?: "user" | "admin" }
 */
export async function PATCH(request, context) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const params = await context.params;
    const id = params?.id;
    if (!id) {
      return NextResponse.json({ error: "User ID required." }, { status: 400 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    await connectDB();

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const update = {};

    if (body.packageId !== undefined) {
      if (body.packageId === null || body.packageId === "") {
        update.packageId = null;
      } else {
        const pkg = await Package.findById(body.packageId).select("_id").lean();
        if (!pkg) return NextResponse.json({ error: "Invalid packageId." }, { status: 400 });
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
      if (!["user", "admin"].includes(body.role)) {
        return NextResponse.json({ error: "Invalid role." }, { status: 400 });
      }
      update.role = body.role;
    }

    if (body.aiTokens !== undefined) {
      const val = Number(body.aiTokens);
      if (!Number.isInteger(val) || val < 0) {
        return NextResponse.json({ error: "aiTokens must be a non-negative integer." }, { status: 400 });
      }
      update.aiTokens = val;
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    )
      .select("name email image role isActive packageId trialEndsAt aiTokens createdAt")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    let packageInfo = null;
    if (updated.packageId) {
      const pkg = await Package.findById(updated.packageId).select("_id name slug isTrial").lean();
      if (pkg) packageInfo = { id: pkg._id.toString(), name: pkg.name, slug: pkg.slug, isTrial: pkg.isTrial };
    }

    return NextResponse.json({
      success: true,
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        image: updated.image,
        role: updated.role,
        isActive: updated.isActive,
        packageId: updated.packageId?.toString() ?? null,
        package: packageInfo,
        trialEndsAt: updated.trialEndsAt ?? null,
        aiTokens: updated.aiTokens ?? 50,
        createdAt: updated.createdAt,
      },
    });
  } catch (err) {
    console.error("[PATCH /api/admin/users/[id]]", err);
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}
