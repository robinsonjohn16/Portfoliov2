import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getRazorpay, RAZORPAY_PLAN_IDS } from "@/lib/razorpay";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: "Razorpay not configured" }, { status: 503 });
    }

    const { planId, billing = "monthly" } = await req.json();

    const planIds = RAZORPAY_PLAN_IDS[planId];
    if (!planIds) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const razorpayPlanId = planIds[billing];
    if (!razorpayPlanId) {
      // Plan IDs not configured — caller should fall back to create-order
      return NextResponse.json(
        { error: "Subscription plan not configured. Falling back to one-time payment.", fallback: true },
        { status: 422 }
      );
    }

    const rzp = getRazorpay();

    // total_count: how many billing cycles before subscription expires
    // Use a large number to simulate "until cancelled"
    const totalCount = billing === "yearly" ? 12 : 120;

    const subscription = await rzp.subscriptions.create({
      plan_id:         razorpayPlanId,
      total_count:     totalCount,
      quantity:        1,
      customer_notify: 1,
      notes: {
        userId:  session.user.id,
        planId,
        billing,
        email:   session.user.email,
      },
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      planId,
      billing,
    });
  } catch (err) {
    console.error("[razorpay/create-subscription]", err);
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 });
  }
}
