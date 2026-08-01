import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getRazorpay, PLAN_PRICES } from "@/lib/razorpay";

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

    const prices = PLAN_PRICES[planId];
    if (!prices) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const amount = billing === "yearly" ? prices.yearly : prices.monthly;
    const razorpay = getRazorpay();

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      // Razorpay caps receipt at 40 chars: "rcpt_"(5) + ObjectId(24) + "_"(1)
      // + base36 timestamp(8) = 38. planId/billing travel in notes instead.
      receipt: `rcpt_${session.user.id}_${Date.now().toString(36)}`.slice(0, 40),
      notes: {
        userId: session.user.id,
        planId,
        billing,
        email: session.user.email,
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      planId,
      billing,
    });
  } catch (err) {
    console.error("[razorpay/create-order]", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
