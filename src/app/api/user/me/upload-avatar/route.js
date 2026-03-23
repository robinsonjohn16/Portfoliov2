import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import path from "path";
import fs from "fs/promises";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const EXT_MAP = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return token?.id || null;
}

// POST /api/user/me/upload-avatar — upload profile image, stored in public/uploads/users/{userId}/
export async function POST(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") ?? formData.get("avatar");
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const { name, type, size } = file;
    if (!ALLOWED_TYPES.includes(type)) {
      return NextResponse.json(
        { error: "Invalid file type. Use JPEG, PNG, WebP, or GIF." },
        { status: 400 }
      );
    }
    if (size > MAX_SIZE) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 5MB." },
        { status: 400 }
      );
    }

    const ext = EXT_MAP[type] || "jpg";
    const dir = path.join(process.cwd(), "public", "uploads", "users", userId);
    await fs.mkdir(dir, { recursive: true });

    const filename = `avatar.${ext}`;
    const filepath = path.join(dir, filename);
    const bytes = await file.arrayBuffer();
    await fs.writeFile(filepath, Buffer.from(bytes));

    const url = `/uploads/users/${userId}/${filename}`;

    await connectDB();
    await User.findByIdAndUpdate(userId, { $set: { image: url } });

    return NextResponse.json({ success: true, url });
  } catch (error) {
    console.error("[POST /api/user/me/upload-avatar]", error);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
