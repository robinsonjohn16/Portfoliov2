import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Price map: planId → amount in paise (INR smallest unit)
const PLAN_PRICES = {
  starter:  { monthly: 66400,  yearly: 597600  }, // ₹664/mo  | ₹5976/yr  (~$8/$72)
  pro:      { monthly: 132800, yearly: 1195200  }, // ₹1328/mo | ₹11952/yr (~$16/$144)
  business: { monthly: 241600, yearly: 2006400  }, // ₹2416/mo | ₹20064/yr (~$29/$241)
};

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

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt:  `rcpt_${session.user.id}_${planId}_${Date.now()}`,
      notes: {
        userId:  session.user.id,
        planId,
        billing,
        email:   session.user.email,
      },
    });

    return NextResponse.json({
      orderId:  order.id,
      amount:   order.amount,
      currency: order.currency,
      planId,
      billing,
    });
  } catch (err) {
    console.error("[razorpay/create-order]", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
