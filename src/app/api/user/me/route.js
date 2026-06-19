import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Account } from "@/models/account.model";
import { getAuthenticatedUserId, apiError } from "@/lib/api-helpers";

// GET /api/user/me — current user profile with linked providers
export async function GET(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    await connectDB();

    // Parallel: user (with package populated) + OAuth accounts
    const [user, accounts] = await Promise.all([
      User.findById(userId)
        .select("name email image phonecode phone role packageId trialEndsAt aiTokens createdAt +password")
        .populate("packageId", "_id name slug isTrial")
        .lean(),
      Account.find({ userId }).select("provider").lean(),
    ]);

    if (!user) return apiError("User not found.", 404);

    const providers = (accounts || []).map((a) => a.provider?.toLowerCase()).filter(Boolean);
    const hasPassword = !!user.password;
    delete user.password;

    const pkg = user.packageId;
    const packageInfo = pkg
      ? { id: pkg._id.toString(), name: pkg.name, slug: pkg.slug, isTrial: pkg.isTrial }
      : null;

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image,
        phonecode: user.phonecode ?? null,
        phone: user.phone ?? null,
        createdAt: user.createdAt,
        providers,
        hasPassword,
        package: packageInfo,
        trialEndsAt: user.trialEndsAt ?? null,
        role: user.role ?? "user",
        aiTokens: user.aiTokens ?? 50,
      },
    });
  } catch (error) {
    console.error("[GET /api/user/me]", error);
    return apiError("Failed to fetch user.", 500);
  }
}

// PATCH /api/user/me — update name, image, phone
export async function PATCH(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    let body;
    try {
      body = await request.json();
    } catch {
      return apiError("Invalid request body.");
    }

    await connectDB();

    const updateData = {};
    if (body.name?.trim()) updateData.name = body.name.trim();
    if (body.image !== undefined) updateData.image = body.image;
    if (body.phonecode !== undefined) updateData.phonecode = body.phonecode?.trim() || null;
    if (body.phone !== undefined) updateData.phone = body.phone?.trim() || null;

    if (Object.keys(updateData).length === 0) {
      return apiError("No valid fields to update.");
    }

    const updated = await User.findByIdAndUpdate(userId, { $set: updateData }, {
      new: true,
      runValidators: true,
    }).select("name email image phonecode phone").lean();

    return NextResponse.json({
      success: true,
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        image: updated.image,
        phonecode: updated.phonecode,
        phone: updated.phone,
      },
    });
  } catch (error) {
    console.error("[PATCH /api/user/me]", error);
    return apiError("Failed to update user.", 500);
  }
}
