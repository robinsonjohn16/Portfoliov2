import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import path from "path";
import fs from "fs/promises";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { flushPortfolioCacheForPortfolio } from "@/lib/portfolio-cache";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL } from "@/lib/image-upload-limits";
import { processUploadedImage } from "@/lib/image-process";
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
];
const EXT_MAP = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return token?.id || null;
}

// POST /api/portfolios/[id]/upload-logo
// Saves logo to profile.logo — used for nav, favicon, and Open Graph preview.
export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") ?? formData.get("logo");
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Use JPEG, PNG, WebP, GIF, SVG, or ICO." },
        { status: 400 }
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: `File too large. Maximum size is ${MAX_UPLOAD_LABEL}.` }, { status: 400 });
    }

    await connectDB();
    const portfolio = await Portfolio.findById(id);
    if (!portfolio) {
      return NextResponse.json({ error: "Portfolio not found." }, { status: 404 });
    }
    if (portfolio.userId.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const dir = path.join(process.cwd(), "public", "uploads", "portfolios", id);
    await fs.mkdir(dir, { recursive: true });

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const processed = await processUploadedImage(rawBuffer, file.type);
    const ext = processed.ext || EXT_MAP[file.type] || "webp";
    const filename = `logo.${ext}`;
    const filepath = path.join(dir, filename);
    await fs.writeFile(filepath, processed.buffer);

    const logoUrl = `/uploads/portfolios/${id}/${filename}`;
    portfolio.profile = {
      ...(portfolio.profile || {}),
      logo: logoUrl,
    };

    await portfolio.save();

    await flushPortfolioCacheForPortfolio(id);

    const portfolioObj = portfolio.toObject();
    return NextResponse.json({
      success: true,
      url: logoUrl,
      portfolio: {
        ...portfolioObj,
        id: portfolioObj._id.toString(),
      },
    });
  } catch (error) {
    console.error("[POST /api/portfolios/[id]/upload-logo]", error);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
