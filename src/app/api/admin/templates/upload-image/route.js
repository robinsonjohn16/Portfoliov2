import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import path from "path";
import fs from "fs/promises";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL } from "@/lib/image-upload-limits";
import { processUploadedImage } from "@/lib/image-process";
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
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: `Image too large. Maximum size is ${MAX_UPLOAD_LABEL}.` }, { status: 400 });
    }

    const stamp = Date.now();
    const dir = path.join(process.cwd(), "public", "uploads", "templates");
    await fs.mkdir(dir, { recursive: true });

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const processed = await processUploadedImage(rawBuffer, file.type);
    const ext = processed.ext || EXT_MAP[file.type] || "webp";
    const filename = `${machineName || "template"}-${stamp}.${ext}`;
    const filePath = path.join(dir, filename);
    await fs.writeFile(filePath, processed.buffer);

    const url = `/uploads/templates/${filename}`;
    return NextResponse.json({ success: true, url });
  } catch (error) {
    console.error("[POST /api/admin/templates/upload-image]", error);
    return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
  }
}
