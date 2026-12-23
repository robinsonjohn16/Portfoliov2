import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { ContactSubmission } from "@/models/contact-submission.model";
import { getAuthenticatedUserId, apiError } from "@/lib/api-helpers";

// PATCH /api/portfolios/[id]/contact-form/submissions/[submissionId]
// Body: { isRead: boolean }
export async function PATCH(request, { params }) {
  try {
    const { id, submissionId } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    await connectDB();
    const portfolio = await Portfolio.findById(id).select("userId").lean();
    if (!portfolio) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    const { isRead } = await request.json();
    await ContactSubmission.findOneAndUpdate(
      { _id: submissionId, portfolioId: id },
      { $set: { isRead: Boolean(isRead) } }
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[PATCH submission]", err);
    return apiError("Failed to update submission.", 500);
  }
}

// DELETE /api/portfolios/[id]/contact-form/submissions/[submissionId]
export async function DELETE(request, { params }) {
  try {
    const { id, submissionId } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    await connectDB();
    const portfolio = await Portfolio.findById(id).select("userId").lean();
    if (!portfolio) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    const removed = await ContactSubmission.findOneAndDelete({ _id: submissionId, portfolioId: id }).lean();
    // The attachments are reachable by link, so they must go with the message.
    const dir = path.join(process.cwd(), "public", "uploads", "contact-submissions", id);
    for (const file of removed?.files ?? []) {
      if (!file?.filename) continue;
      await fs.rm(path.join(dir, path.basename(file.filename)), { force: true }).catch((error) =>
        console.error("[DELETE submission] attachment not removed:", error?.message)
      );
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE submission]", err);
    return apiError("Failed to delete submission.", 500);
  }
}
