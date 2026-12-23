import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getRazorpay, PLAN_PRICES, PLAN_ID } from "@/lib/razorpay";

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

    const amount = Object.hasOwn(PLAN_PRICES, period) ? PLAN_PRICES[period] : null;
    if (!amount) {
      return NextResponse.json({ error: "Invalid period" }, { status: 400 });
    }

    const amount = PLAN_PRICES[period];
    const razorpay = getRazorpay();

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      // Razorpay caps receipt at 40 chars: "rcpt_"(5) + ObjectId(24) + "_"(1)
      // + base36 timestamp(8) = 38. planId/period travel in notes instead.
      receipt: `rcpt_${session.user.id}_${Date.now().toString(36)}`.slice(0, 40),
      notes: {
        userId: session.user.id,
        planId: PLAN_ID,
        period,
        email: session.user.email,
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      planId: PLAN_ID,
      period,
    });
  } catch (err) {
    console.error("[razorpay/create-order]", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
