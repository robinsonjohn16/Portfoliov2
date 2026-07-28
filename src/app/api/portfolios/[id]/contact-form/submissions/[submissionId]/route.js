import { NextResponse } from "next/server";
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

    await ContactSubmission.findOneAndDelete({ _id: submissionId, portfolioId: id });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE submission]", err);
    return apiError("Failed to delete submission.", 500);
  }
}
