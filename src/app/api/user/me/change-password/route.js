import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { checkRateLimit } from "@/lib/api-helpers";

async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return token?.id || null;
}

/**
 * POST /api/user/me/change-password
 * Body: { currentPassword, newPassword }
 * Only for users who have a password (email/password sign-up).
 */
export async function POST(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const { currentPassword, newPassword } = body;
    if (!currentPassword || typeof currentPassword !== "string") {
      return NextResponse.json({ error: "Current password is required." }, { status: 400 });
    }
    if (!newPassword || typeof newPassword !== "string") {
      return NextResponse.json({ error: "New password is required." }, { status: 400 });
    }
    if (newPassword.length < 8) {
      return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
    }

    if (!checkRateLimit(`change-password:${userId}`, 10, 15 * 60 * 1000)) {
      return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    }

    await connectDB();

    const user = await User.findById(userId).select("+password").lean();
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    if (!user.password) {
      return NextResponse.json(
        { error: "You sign in with a social account. Set a password from your account provider or use sign-in with email." },
        { status: 400 }
      );
    }

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await User.updateOne({ _id: userId }, { $set: { password: hashed } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[POST /api/user/me/change-password]", error);
    return NextResponse.json({ error: "Failed to change password." }, { status: 500 });
  }
}
