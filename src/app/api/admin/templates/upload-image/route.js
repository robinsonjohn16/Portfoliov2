import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import path from "path";
import fs from "fs/promises";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const EXT_MAP = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

async function requireAdmin(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.id) return { ok: false, status: 401, error: "Unauthorized." };
  if (token.role !== "admin") return { ok: false, status: 403, error: "Admin only." };
  return { ok: true };
}

function toSafeName(value = "") {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * POST /api/admin/templates/upload-image
 * Admin-only image upload for template preview images.
 */
export async function POST(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const formData = await request.formData();
    const file = formData.get("file") ?? formData.get("image");
    const machineName = toSafeName(formData.get("machineName") || "template");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid image type. Use JPEG, PNG, WebP, or GIF." },
        { status: 400 }
      );
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "Image too large. Maximum size is 5MB." }, { status: 400 });
    }

    const ext = EXT_MAP[file.type] || "png";
    const stamp = Date.now();
    const filename = `${machineName || "template"}-${stamp}.${ext}`;
    const dir = path.join(process.cwd(), "public", "uploads", "templates");
    const filePath = path.join(dir, filename);
    await fs.mkdir(dir, { recursive: true });
    const bytes = await file.arrayBuffer();
    await fs.writeFile(filePath, Buffer.from(bytes));

    const url = `/uploads/templates/${filename}`;
    return NextResponse.json({ success: true, url });
  } catch (error) {
    console.error("[POST /api/admin/templates/upload-image]", error);
    return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
  }
}
