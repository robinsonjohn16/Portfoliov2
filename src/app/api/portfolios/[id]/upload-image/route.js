import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { getAuthenticatedUserId, apiError, checkRateLimit } from "@/lib/api-helpers";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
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
  "testimonial-avatar",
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

    if (!checkRateLimit(`upload-image:${userId}`)) {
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
    if (file.size > MAX_SIZE) {
      return apiError("File too large. Maximum size is 5MB.");
    }

    const kind = sanitizeKind(formData.get("kind"));

    await connectDB();
    const portfolio = await Portfolio.findById(id).select("userId").lean();
    if (!portfolio) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    const ext = EXT_MAP[file.type] || "png";
    const dir = path.join(process.cwd(), "public", "uploads", "portfolios", id);
    await fs.mkdir(dir, { recursive: true });

    const filename = `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const filepath = path.join(dir, filename);
    const bytes = await file.arrayBuffer();
    await fs.writeFile(filepath, Buffer.from(bytes));

    const url = `/uploads/portfolios/${id}/${filename}`;
    return NextResponse.json({ success: true, url });
  } catch (error) {
    console.error("[POST /api/portfolios/[id]/upload-image]", error);
    return apiError("Upload failed.", 500);
  }
}
