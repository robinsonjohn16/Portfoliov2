import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { TempUser } from "@/models/temp-user.model";

export async function POST(request) {
  try {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    const userId = token?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const anonId = typeof body?.anonId === "string" ? body.anonId.trim() : "";
    if (!anonId) {
      return NextResponse.json({ ok: true, merged: false });
    }

    await connectDB();
    const temp = await TempUser.findOne({ anonId });
    if (!temp?.builderPayload) {
      return NextResponse.json({ ok: true, merged: false });
    }

    await User.updateOne(
      { _id: userId },
      { $set: { pendingBuilderImport: temp.builderPayload } }
    );
    await TempUser.deleteOne({ _id: temp._id });

    return NextResponse.json({ ok: true, merged: true });
  } catch (e) {
    console.error("[claim-temp-anon]", e);
    return NextResponse.json({ error: "Failed to merge draft." }, { status: 500 });
  }
}
