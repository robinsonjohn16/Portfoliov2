import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { getAuthenticatedUserId, apiError, checkRateLimit } from "@/lib/api-helpers";
import { renderResumeHtml } from "@/lib/resume/render";
import { ensureResumeDoc } from "@/lib/resume/seed";

// PDF render is slow (headless Chromium boot + layout) — default 10s would time out.
export const runtime = "nodejs";
export const maxDuration = 60;

// ponytail: public/uploads is read-only on Vercel's serverless filesystem —
// this route (and the pre-existing image-upload routes) needs a real blob
// store (Vercel Blob / S3) before this ships to prod.

// checkRateLimit() has one fixed limit (30/min per key) — there's no per-key
// override. A PDF render boots a full browser, so it needs to be stricter
// than a plain upload. ponytail: burn N calls against the same key per
// request instead of building a second limiter; effective limit becomes
// 30/RESUME_PDF_RATE_COST per minute. Upgrade path: give checkRateLimit a
// (key, max) signature if another route ever needs a third limit tier.
const RESUME_PDF_RATE_COST = 3;

function resumePdfRateLimited(userId) {
  for (let i = 0; i < RESUME_PDF_RATE_COST; i++) {
    if (!checkRateLimit(`resume-pdf:${userId}`)) return true;
  }
  return false;
}

const LOCAL_CHROME_CANDIDATES = {
  win32: [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ],
  darwin: [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
  ],
  linux: [
    "/usr/bin/google-chrome-stable",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
  ],
};

async function findLocalChrome() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) return process.env.PUPPETEER_EXECUTABLE_PATH;
  const candidates = LOCAL_CHROME_CANDIDATES[process.platform] || [];
  for (const candidate of candidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // try next candidate
    }
  }
  return null;
}

// Vercel's function bundle can't ship full puppeteer's ~280MB Chromium (over
// the 250MB limit), so serverless uses puppeteer-core + @sparticuz/chromium.
// That binary isn't runnable in local dev, so dev falls back to a
// locally-installed Chrome/Edge.
async function launchBrowser() {
  const puppeteer = (await import("puppeteer-core")).default;
  const isServerless = Boolean(process.env.VERCEL);

  if (isServerless) {
    const chromium = (await import("@sparticuz/chromium")).default;
    return puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: chromium.headless,
    });
  }

  const localPath = await findLocalChrome();
  if (!localPath) {
    throw new Error(
      "No local Chrome/Edge found for PDF rendering. Install Google Chrome, or set PUPPETEER_EXECUTABLE_PATH to your browser's executable."
    );
  }
  return puppeteer.launch({ executablePath: localPath, headless: true });
}

// POST /api/portfolios/[id]/resume/pdf
// Server-renders the generated resume (render.js output) to a real PDF via
// headless Chromium, saves it under public/uploads/portfolios/{id}/, and
// records resume.pdfUrl/pdfAt on the portfolio.
export async function POST(request, { params }) {
  let browser = null;
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    if (resumePdfRateLimited(userId)) {
      return apiError("Too many PDF renders. Please slow down.", 429);
    }

    await connectDB();
    const portfolio = await Portfolio.findById(id);
    if (!portfolio) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    const plainPortfolio = portfolio.toObject();
    const doc = ensureResumeDoc(plainPortfolio);
    const html = renderResumeHtml(doc, plainPortfolio, { forPrint: true });

    try {
      browser = await launchBrowser();
    } catch (launchError) {
      console.error("[POST /api/portfolios/[id]/resume/pdf] browser launch failed", launchError);
      return apiError(launchError.message || "Could not start the PDF renderer.", 500);
    }

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const format = String(doc?.page?.size || "a4").toLowerCase() === "letter" ? "Letter" : "A4";
    const pdfBuffer = await page.pdf({
      format,
      printBackground: true,
      preferCSSPageSize: true,
    });

    const dir = path.join(process.cwd(), "public", "uploads", "portfolios", id);
    await fs.mkdir(dir, { recursive: true });
    const filepath = path.join(dir, "resume-generated.pdf");
    await fs.writeFile(filepath, pdfBuffer);

    const url = `/uploads/portfolios/${id}/resume-generated.pdf`;
    portfolio.resume.pdfUrl = url;
    portfolio.resume.pdfAt = new Date();
    await portfolio.save();

    return NextResponse.json({ success: true, url });
  } catch (error) {
    console.error("[POST /api/portfolios/[id]/resume/pdf]", error);
    return apiError("Failed to generate PDF.", 500);
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        console.error("[POST /api/portfolios/[id]/resume/pdf] browser close failed", closeError);
      }
    }
  }
}
