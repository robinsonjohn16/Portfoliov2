import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { getRazorpay } from "@/lib/razorpay";

// GET — current subscription details
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.user.id)
      .select("subscription trialEndsAt packageId payment")
      .populate("packageId", "name slug isTrial")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      subscription: user.subscription ?? null,
      trialEndsAt:  user.trialEndsAt  ?? null,
      package:      user.packageId    ?? null,
      payment:      user.payment      ?? null,
    });
  } catch (err) {
    console.error("[billing/subscription GET]", err);
    return NextResponse.json({ error: "Failed to fetch subscription" }, { status: 500 });
  }
}

// DELETE — cancel active subscription (access continues until period end)
export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.user.id)
      .select("subscription payment")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const subId = user.subscription?.razorpaySubscriptionId;

    if (subId) {
      // Cancel recurring Razorpay subscription at period end (cancel_at_cycle_end=1)
      try {
        const rzp = getRazorpay();
        await rzp.subscriptions.cancel(subId, true); // true = cancel_at_cycle_end
      } catch (rzpErr) {
        console.error("[billing/subscription DELETE] Razorpay cancel failed:", rzpErr?.message);
        // Don't block — still mark cancelled locally
      }

      await User.findByIdAndUpdate(session.user.id, {
        "subscription.status":            "cancelled",
        "subscription.cancelAtPeriodEnd": true,
      });
    } else {
      // One-time payment plan — just mark as cancelled locally
      await User.findByIdAndUpdate(session.user.id, {
        "subscription.status":            "cancelled",
        "subscription.cancelAtPeriodEnd": true,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Subscription cancelled. Your access continues until the current period ends.",
    });
  } catch (err) {
    console.error("[billing/subscription DELETE]", err);
    return NextResponse.json({ error: "Failed to cancel subscription" }, { status: 500 });
  }
}
