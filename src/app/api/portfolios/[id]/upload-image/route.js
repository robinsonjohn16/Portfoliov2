import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { getAuthenticatedUserId, apiError, checkRateLimit } from "@/lib/api-helpers";
import { hasDiskSpace, withinDailyUploads } from "@/lib/upload-limits";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL } from "@/lib/image-upload-limits";
import { processUploadedImage } from "@/lib/image-process";
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];
const EXT_MAP = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

// Allowed `kind` values keep filenames tidy and prevent path traversal.
const ALLOWED_KINDS = new Set([
  "education-logo",
  "experience-logo",
  "certification-logo",
  "project-thumbnail",
  "project-gallery",
  "testimonial-avatar",
  "about-image",
  "og-image",
  "image",
]);

function sanitizeKind(raw) {
  const value = String(raw || "image").trim().toLowerCase();
  return ALLOWED_KINDS.has(value) ? value : "image";
}

// POST /api/portfolios/[id]/upload-image
// Generic per-entry image uploader (logos, thumbnails, avatars).
// Stores the file under public/uploads/portfolios/{id}/ with a unique name and
// returns its URL. It does NOT mutate the portfolio document — the caller saves
// the returned URL onto the relevant section entry when the form is submitted.
export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    if (!checkRateLimit(`upload-image:${userId}`) || !withinDailyUploads(userId)) {
      return apiError("Too many uploads. Please slow down.", 429);
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || typeof file === "string") {
      return apiError("No file provided.");
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return apiError("Invalid file type. Use JPEG, PNG, WebP, GIF, or SVG.");
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return apiError(`File too large. Maximum size is ${MAX_UPLOAD_LABEL}.`);
    }

    const kind = sanitizeKind(formData.get("kind"));

    await connectDB();
    const portfolio = await Portfolio.findById(id).select("userId").lean();
    if (!portfolio) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    if (!(await hasDiskSpace())) return apiError("Uploads are paused right now. Please try again later.", 503);

    const dir = path.join(process.cwd(), "public", "uploads", "portfolios", id);
    await fs.mkdir(dir, { recursive: true });

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const processed = await processUploadedImage(rawBuffer, file.type);
    const ext = processed.ext || EXT_MAP[file.type] || "webp";
    const filename = `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const filepath = path.join(dir, filename);
    await fs.writeFile(filepath, processed.buffer);

    const url = `/uploads/portfolios/${id}/${filename}`;
    return NextResponse.json({ success: true, url });
  } catch (error) {
    console.error("[POST /api/portfolios/[id]/upload-image]", error);
    return apiError("Upload failed.", 500);
  }
}
