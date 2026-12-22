import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Account } from "@/models/account.model";
import { Portfolio } from "@/models/portfolio.model";
import { AnalyticsEvent } from "@/models/analytics-event.model";
import { AnalyticsDaily } from "@/models/analytics-daily.model";
import { softDeletePortfolio } from "@/lib/portfolio-soft-delete";
import { cancelRazorpaySubscription } from "@/lib/razorpay";
import { cancelReplacedSubscriptions } from "@/lib/payment-fulfilment";

async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return token?.id || null;
}

/**
 * DELETE /api/user/me/delete-account
 * Soft-deletes portfolios (kept for admin restore), then removes the user account.
 */
export async function DELETE(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();

    // Stop recurring billing first: once the user is gone nobody can cancel it.
    const user = await User.findById(userId).select("subscription").lean();
    const subscriptionId = user?.subscription?.razorpaySubscriptionId;
    if (user) {
      try {
        const failed = await cancelReplacedSubscriptions(userId);
        if (failed.length) throw new Error(`still active: ${failed.join(", ")}`);
        if (subscriptionId) await cancelRazorpaySubscription(subscriptionId);
      } catch (err) {
        console.error(
          "[delete-account] Razorpay cancel failed:",
          err?.error?.description ?? err?.message
        );
        return NextResponse.json(
          { error: "Could not cancel your subscription, so your account was not deleted. Please try again or contact support." },
          { status: 502 }
        );
      }
    }

    const portfolios = await Portfolio.find({ userId }).lean();
    const portfolioIds = portfolios.map((p) => p._id);

    for (const p of portfolios.filter((item) => !item.deletedAt)) {
      await softDeletePortfolio(p, { deletedBy: userId });
    }

    if (portfolioIds.length > 0) {
      await AnalyticsEvent.deleteMany({ portfolioId: { $in: portfolioIds } });
      await AnalyticsDaily.deleteMany({ portfolioId: { $in: portfolioIds } });
    }

    await Account.deleteMany({ userId });
    await User.deleteOne({ _id: userId });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/user/me/delete-account]", error);
    return NextResponse.json({ error: "Failed to delete account." }, { status: 500 });
  }
}
