import { NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { User } from "@/models/user.model";
import { PortfolioDeleteToken } from "@/models/portfolio-delete-token.model";
import { getAuthenticatedUserId, apiError } from "@/lib/api-helpers";
import { sendPortfolioDeleteConfirmEmail } from "@/lib/emails";

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * POST /api/portfolios/[id]/request-delete
 * Emails the owner a one-time confirmation link. Deletion happens only after click.
 */
export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
      return apiError("Email is not configured. Contact support to delete your portfolio.", 503);
    }

    await connectDB();

    const [portfolio, user] = await Promise.all([
      Portfolio.findById(id).select("title userId slug deletedAt").lean(),
      User.findById(userId).select("email name").lean(),
    ]);

    if (!portfolio || portfolio.deletedAt) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);
    if (!user?.email) return apiError("No email on your account.", 400);

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    await PortfolioDeleteToken.deleteMany({ portfolioId: id, userId });
    await PortfolioDeleteToken.create({
      userId,
      portfolioId: id,
      tokenHash,
      expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
    });

    const base = (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "");
    const confirmUrl = `${base}/confirm-delete-portfolio?token=${rawToken}`;

    await sendPortfolioDeleteConfirmEmail({
      to: user.email,
      name: user.name,
      portfolioTitle: portfolio.title || portfolio.slug || "your portfolio",
      confirmUrl,
    });

    return NextResponse.json({
      success: true,
      message: `Check ${user.email} for a confirmation link. The link expires in 1 hour.`,
    });
  } catch (error) {
    console.error("[POST /api/portfolios/[id]/request-delete]", error);
    return apiError(
      process.env.NODE_ENV === "development"
        ? error.message
        : "Could not send delete confirmation email.",
      500
    );
  }
}
