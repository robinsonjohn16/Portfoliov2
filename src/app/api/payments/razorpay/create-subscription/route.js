import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getRazorpay, RAZORPAY_PLAN_IDS, PLAN_PRICES, PLAN_ID } from "@/lib/razorpay";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: "Razorpay not configured" }, { status: 503 });
    }

    const { period = "1m" } = await req.json();

    if (!Object.hasOwn(PLAN_PRICES, period)) {
      return NextResponse.json({ error: "Invalid period" }, { status: 400 });
    }

    const razorpayPlanId = RAZORPAY_PLAN_IDS[period];
    if (!razorpayPlanId) {
      // Plan ID not configured — caller should fall back to create-order.
      // 422 is used for nothing else, so any other status means "stop".
      return NextResponse.json(
        { error: "Subscription plan not configured. Falling back to one-time payment.", fallback: true },
        { status: 422 }
      );
    }

    const rzp = getRazorpay();

    // total_count: how many billing cycles before subscription expires.
    // The cycle length is the period itself (1/3/6/12mo) — a large count
    // just means "keep renewing until cancelled".
    const subscription = await rzp.subscriptions.create({
      plan_id:         razorpayPlanId,
      total_count:     120,
      quantity:        1,
      customer_notify: 1,
      notes: {
        userId: session.user.id,
        planId: PLAN_ID,
        period,
        email:  session.user.email,
      },
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      planId: PLAN_ID,
      period,
    });
  } catch (err) {
    console.error("[razorpay/create-subscription]", err);
    // Razorpay SDK errors carry the API's status code
    if (err?.statusCode) {
      return NextResponse.json({ error: "Razorpay could not create the subscription. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 });
  }
}
