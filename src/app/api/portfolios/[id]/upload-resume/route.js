import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { getAuthenticatedUserId, apiError, checkRateLimit } from "@/lib/api-helpers";
import { hasDiskSpace, withinDailyUploads } from "@/lib/upload-limits";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const MAX_RESUME_LABEL = "5MB";

// mime -> required extension. Mime alone is client-controlled and trivially
// spoofed, so the upload is only accepted when BOTH agree.
const ALLOWED_TYPES = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

function getExt(filename) {
  const i = String(filename || "").lastIndexOf(".");
  return i >= 0 ? filename.slice(i + 1).toLowerCase() : "";
}

// POST /api/portfolios/[id]/upload-resume
// Uploads a user-provided resume file (PDF/DOC/DOCX). Stores it under
// public/uploads/portfolios/{id}/ with a unique name and returns its URL.
// It does NOT mutate the portfolio document — the caller saves the returned
// URL onto resume.uploadUrl via the sections endpoint (same contract as
// upload-image).
//
// ponytail: public/uploads is read-only on Vercel's serverless filesystem —
// this route (and the pre-existing upload-image/upload-avatar/upload-logo
// routes) needs a real blob store (Vercel Blob / S3) before this ships to prod.
export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    if (!checkRateLimit(`upload-resume:${userId}`) || !withinDailyUploads(userId)) {
      return apiError("Too many uploads. Please slow down.", 429);
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || typeof file === "string") {
      return apiError("No file provided.");
    }

    const ext = getExt(file.name);
    const requiredExt = ALLOWED_TYPES[file.type];
    if (!requiredExt || requiredExt !== ext) {
      return apiError("Invalid file type. Use PDF, DOC, or DOCX.");
    }
    if (file.size > MAX_RESUME_BYTES) {
      return apiError(`File too large. Maximum size is ${MAX_RESUME_LABEL}.`);
    }

    await connectDB();
    const portfolio = await Portfolio.findById(id).select("userId").lean();
    if (!portfolio) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    if (!(await hasDiskSpace())) return apiError("Uploads are paused right now. Please try again later.", 503);

    const dir = path.join(process.cwd(), "public", "uploads", "portfolios", id);
    await fs.mkdir(dir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = `resume-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const filepath = path.join(dir, filename);
    await fs.writeFile(filepath, buffer);

    const url = `/uploads/portfolios/${id}/${filename}`;
    return NextResponse.json({ success: true, url });
  } catch (error) {
    console.error("[POST /api/portfolios/[id]/upload-resume]", error);
    return apiError("Upload failed.", 500);
  }
}
