import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { ContactSubmission } from "@/models/contact-submission.model";
import { User } from "@/models/user.model";
import { Package } from "@/models/package.model";
import { getAuthenticatedUserId, apiError, checkRateLimit, getClientIp, getRateLimitIp } from "@/lib/api-helpers";
import { hasDiskSpace } from "@/lib/upload-limits";
import { sendMail } from "@/lib/mailer";
import { escapeHtml } from "@/lib/email-templates";

const FREE_STORAGE_LIMIT = 50 * 1024 * 1024; // 50 MB in bytes

// The stored extension comes from here, never from the visitor's filename —
// "x.html" sent as text/plain would otherwise be hosted on our domain as a page.
const EXT_BY_MIME = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "text/plain": "txt",
  "application/zip": "zip",
};

const MAX_FILE_SIZE_PER_FILE = 10 * 1024 * 1024; // 10 MB per single file
const MAX_FILES_PER_MESSAGE = 10;
const MAX_TEXT_PER_FIELD = 10_000;

// GET /api/portfolios/[id]/contact-form/submissions — owner inbox
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    await connectDB();
    const portfolio = await Portfolio.findById(id).select("userId").lean();
    if (!portfolio) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit = 20;
    const skip = (page - 1) * limit;

    const [submissions, total, usageAgg] = await Promise.all([
      ContactSubmission.find({ portfolioId: id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ContactSubmission.countDocuments({ portfolioId: id }),
      ContactSubmission.aggregate([
        { $match: { portfolioId: portfolio._id } },
        { $group: { _id: null, total: { $sum: "$totalFileSizeBytes" } } },
      ]),
    ]);

    const usedBytes = usageAgg[0]?.total ?? 0;

    return NextResponse.json({
      submissions,
      total,
      page,
      pages: Math.ceil(total / limit),
      storage: {
        usedBytes,
        limitBytes: FREE_STORAGE_LIMIT,
        usedMB: +(usedBytes / 1024 / 1024).toFixed(2),
        limitMB: 50,
      },
    });
  } catch (err) {
    console.error("[GET submissions]", err);
    return apiError("Failed to load submissions.", 500);
  }
}

// POST /api/portfolios/[id]/contact-form/submissions — public submit
export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const ip = getClientIp(request.headers);
    if (!checkRateLimit(`contact-form:${id}:${getRateLimitIp(request.headers)}`, 10)) {
      return apiError("Too many submissions. Please try again in a minute.", 429);
    }

    await connectDB();

    const portfolio = await Portfolio.findById(id)
      .select("userId contactForm deletedAt")
      .populate({ path: "userId", select: "email packageId" })
      .lean();

    if (!portfolio || portfolio.deletedAt) return apiError("Portfolio not found.", 404);

    const form = portfolio.contactForm;
    if (!form?.isEnabled) return apiError("Contact form is not enabled.", 403);
    if (!form.fields?.length) return apiError("No fields configured.", 400);

    // Check storage limit: only apply to free plan users
    const user = portfolio.userId;
    const pkg = user?.packageId
      ? await Package.findById(user.packageId).select("slug").lean()
      : null;
    const isPaid = pkg?.slug === "paid";

    if (!isPaid) {
      const usageAgg = await ContactSubmission.aggregate([
        { $match: { portfolioId: portfolio._id } },
        { $group: { _id: null, total: { $sum: "$totalFileSizeBytes" } } },
      ]);
      const usedBytes = usageAgg[0]?.total ?? 0;
      if (usedBytes >= FREE_STORAGE_LIMIT) {
        return NextResponse.json(
          {
            error: "storage_limit_reached",
            message:
              "This portfolio has reached its free storage limit. The owner must upgrade to a paid plan to receive new submissions.",
          },
          { status: 402 }
        );
      }
    }

    const formData = await request.formData();

    // Check the whole message first, write files after: a refused message must
    // leave nothing on disk.
    const data = {};
    const files = [];
    const pending = []; // { file, filename }
    let totalFileSizeBytes = 0;

    for (const field of form.fields) {
      const raw = formData.get(field.id);

      if (field.type === "file") {
        const fileList = formData.getAll(field.id);
        const uploaded = [];
        const attached = fileList.filter((f) => f && typeof f !== "string").length;
        if (files.length + attached > MAX_FILES_PER_MESSAGE) {
          return apiError(`Too many files. Max ${MAX_FILES_PER_MESSAGE} per message.`);
        }
        if (attached && !(await hasDiskSpace())) {
          return apiError("Files can't be received right now. Please try again later.", 503);
        }

        for (const file of fileList) {
          if (!file || typeof file === "string") continue;
          if (!Object.hasOwn(EXT_BY_MIME, file.type)) {
            return apiError(`File type not allowed: ${file.type}`);
          }
          if (file.size > MAX_FILE_SIZE_PER_FILE) {
            return apiError(`File too large. Max 10 MB per file.`);
          }

          // Storage check mid-upload for free plan
          if (!isPaid && totalFileSizeBytes + file.size + (await getCurrentUsage(portfolio._id)) > FREE_STORAGE_LIMIT) {
            return NextResponse.json(
              {
                error: "storage_limit_reached",
                message: "Storage limit reached. Owner must upgrade to continue receiving file attachments.",
              },
              { status: 402 }
            );
          }

          // field.id is free text saved by the owner — "../" must not reach the path
          const safeFieldId = String(field.id).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 60) || "file";
          const filename = `${safeFieldId}-${crypto.randomUUID()}.${EXT_BY_MIME[file.type]}`;
          pending.push({ file, filename });

          const url = `/uploads/contact-submissions/${id}/${filename}`;
          files.push({
            fieldId: field.id,
            fieldLabel: field.label,
            filename,
            originalName: file.name,
            mimeType: file.type,
            size: file.size,
            url,
          });
          totalFileSizeBytes += file.size;
          uploaded.push(url);
        }
        data[field.id] = uploaded;
        continue;
      }

      if (field.required && (!raw || raw.toString().trim() === "")) {
        return apiError(`"${field.label}" is required.`);
      }
      if (raw !== null && raw !== undefined) {
        if (raw.toString().length > MAX_TEXT_PER_FIELD) {
          return apiError(`"${field.label}" is too long.`);
        }
        data[field.id] = raw.toString().trim();
      }
    }

    const dir = path.join(process.cwd(), "public", "uploads", "contact-submissions", id);
    let submission;
    try {
      if (pending.length) await fs.mkdir(dir, { recursive: true });
      for (const { file, filename } of pending) {
        await fs.writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
      }
      submission = await ContactSubmission.create({
        portfolioId: id,
        data,
        files,
        totalFileSizeBytes,
        submitterIp: ip === "unknown" ? "" : ip,
      });
    } catch (err) {
      await Promise.all(pending.map(({ filename }) => fs.rm(path.join(dir, filename), { force: true })));
      throw err;
    }

    // Email notification — fire and forget, don't block response
    if (user?.email) {
      sendContactNotificationEmail(user.email, form.fields, data, id).catch((e) =>
        console.error("[contact-form email]", e)
      );
    }

    return NextResponse.json({ success: true, id: submission._id });
  } catch (err) {
    console.error("[POST submissions]", err);
    return apiError("Failed to submit form.", 500);
  }
}

async function getCurrentUsage(portfolioId) {
  const agg = await ContactSubmission.aggregate([
    { $match: { portfolioId } },
    { $group: { _id: null, total: { $sum: "$totalFileSizeBytes" } } },
  ]);
  return agg[0]?.total ?? 0;
}

async function sendContactNotificationEmail(toEmail, fields, data, portfolioId) {
  const rows = fields
    .filter((f) => f.type !== "file" && data[f.id] !== undefined)
    .map((f) => `<tr><td style="padding:6px 12px;font-weight:600;color:#374151;">${escapeHtml(f.label)}</td><td style="padding:6px 12px;color:#111827;">${escapeHtml(data[f.id])}</td></tr>`)
    .join("");

  await sendMail({
    to: toEmail,
    subject: "New Contact Form Submission",
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#111827;">New Contact Form Submission</h2>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
          ${rows}
        </table>
        <p style="margin-top:16px;color:#6b7280;font-size:13px;">View all submissions in your dashboard.</p>
      </div>
    `,
  });
}
