import { NextResponse } from "next/server";
import { encode, getToken } from "next-auth/jwt";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { checkRateLimit, getAuthenticatedUserId } from "@/lib/api-helpers";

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
    const now = Date.now();
    await User.updateOne(
      { _id: userId },
      { $set: { password: hashed, passwordChangedAt: new Date(now) } }
    );

    // Every other session ends here; this browser gets a fresh one and stays signed in.
    const secret = process.env.NEXTAUTH_SECRET;
    const secure = Boolean(process.env.NEXTAUTH_URL?.startsWith("https://"));
    const token = await getToken({ req: request, secret });
    const maxAge = 30 * 24 * 60 * 60;
    const response = NextResponse.json({ success: true });
    response.cookies.set(
      `${secure ? "__Secure-" : ""}next-auth.session-token`,
      await encode({ token: { ...token, authAt: now }, secret, maxAge }),
      { httpOnly: true, sameSite: "lax", path: "/", secure, maxAge }
    );
    return response;
  } catch (error) {
    console.error("[POST /api/user/me/change-password]", error);
    return NextResponse.json({ error: "Failed to change password." }, { status: 500 });
  }
}
