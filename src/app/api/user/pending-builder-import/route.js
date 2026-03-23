import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";

/**
 * GET — return server-stored builder draft (from TempUser merge on login) and clear it.
 */
export async function GET(request) {
  try {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    const userId = token?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(userId).select("pendingBuilderImport").lean();
    const payload = user?.pendingBuilderImport ?? null;

    if (payload) {
      await User.updateOne({ _id: userId }, { $unset: { pendingBuilderImport: "" } });
    }

    return NextResponse.json({ payload });
  } catch (e) {
    console.error("[pending-builder-import]", e);
    return NextResponse.json({ error: "Failed to load draft." }, { status: 500 });
  }
}
