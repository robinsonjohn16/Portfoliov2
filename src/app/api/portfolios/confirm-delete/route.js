import { NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { PortfolioDeleteToken } from "@/models/portfolio-delete-token.model";
import { softDeletePortfolio } from "@/lib/portfolio-soft-delete";
import { getAuthenticatedUserId, apiError } from "@/lib/api-helpers";

/**
 * POST /api/portfolios/confirm-delete
 * Body: { token } — soft-deletes the portfolio after email link confirmation.
 * Domains are released so the user can publish a new portfolio.
 */
export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return apiError("Invalid body.", 400);
    }

    const rawToken = String(body.token || "").trim();
    if (!rawToken || rawToken.length < 32) {
      return apiError("Invalid or missing confirmation token.", 400);
    }

    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Sign in to confirm portfolio deletion.", 401);
    }

    await connectDB();

    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const record = await PortfolioDeleteToken.findOne({ tokenHash });

    if (!record) {
      return apiError("This link is invalid or has already been used.", 400);
    }

    if (record.expiresAt && record.expiresAt.getTime() < Date.now()) {
      await PortfolioDeleteToken.deleteOne({ _id: record._id });
      return apiError("This link has expired. Request a new delete confirmation.", 400);
    }

    if (record.userId.toString() !== userId) {
      return apiError("Sign in with the account that owns this portfolio.", 403);
    }

    const portfolioId = record.portfolioId.toString();
    const portfolio = await Portfolio.findById(portfolioId);

    if (!portfolio || portfolio.deletedAt) {
      await PortfolioDeleteToken.deleteMany({ portfolioId: record.portfolioId });
      return NextResponse.json({
        success: true,
        alreadyDeleted: true,
        message: "Portfolio was already deleted.",
      });
    }

    if (portfolio.userId.toString() !== userId) {
      return apiError("Forbidden.", 403);
    }

    await softDeletePortfolio(portfolio, { deletedBy: userId });
    await PortfolioDeleteToken.deleteMany({ portfolioId: record.portfolioId });

    return NextResponse.json({
      success: true,
      message: "Portfolio deleted. You can create a new one anytime.",
      redirectTo: "/builder?deleted=1",
    });
  } catch (error) {
    console.error("[POST /api/portfolios/confirm-delete]", error);
    return apiError(
      process.env.NODE_ENV === "development"
        ? error.message
        : "Failed to delete portfolio.",
      500
    );
  }
}
