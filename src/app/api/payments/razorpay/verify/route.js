import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import crypto from "crypto";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Package } from "@/models/package.model";
import { Invoice } from "@/models/invoice.model";
import { getRazorpay, PLAN_PRICES, PLAN_ID, planLabel, periodEndDate, generateInvoiceNumber } from "@/lib/razorpay";
import { sendPaymentConfirmationEmail } from "@/lib/emails";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: "Razorpay not configured" }, { status: 503 });
    }

    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      razorpay_subscription_id,
    } = body;

    if (!razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Missing payment details" }, { status: 400 });
    }

    // Verify HMAC signature.
    // One-time order:  HMAC(order_id|payment_id)
    // Subscription:    HMAC(payment_id|subscription_id)
    const signaturePayload = razorpay_subscription_id
      ? `${razorpay_payment_id}|${razorpay_subscription_id}`
      : `${razorpay_order_id}|${razorpay_payment_id}`;

    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(signaturePayload)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    // Resolve period from the Razorpay entity's notes (set server-side
    // at creation time) — never trust the values the browser sends.
    let period = null;
    try {
      const rzp = getRazorpay();
      const notes = razorpay_subscription_id
        ? (await rzp.subscriptions.fetch(razorpay_subscription_id))?.notes
        : (await rzp.orders.fetch(razorpay_order_id))?.notes;

      if (notes?.userId && String(notes.userId) !== String(session.user.id)) {
        return NextResponse.json({ error: "Payment does not belong to this user" }, { status: 403 });
      }
      period = notes?.period ?? null;
    } catch (fetchErr) {
      console.warn("[razorpay/verify] Could not fetch entity notes:", fetchErr?.message);
    }
    // Fallback for resilience only — period must still exist in PLAN_PRICES
    period = period ?? body.period ?? null;

    if (!PLAN_PRICES[period]) {
      return NextResponse.json({ error: "Invalid period" }, { status: 400 });
    }

    await connectDB();

    const pkg = await Package.findOne({ slug: "paid" }).lean();
    const periodEnd = periodEndDate(period);

    // Update user subscription
    const update = {
      packageId:    pkg?._id ?? null,
      trialEndsAt:  periodEnd,
      "payment.razorpayOrderId":   razorpay_order_id ?? null,
      "payment.razorpayPaymentId": razorpay_payment_id,
      "payment.planId":            PLAN_ID,
      "payment.period":            period,
      "payment.paidAt":            new Date(),
      "subscription.status":             "active",
      "subscription.planId":             PLAN_ID,
      "subscription.period":             period,
      "subscription.currentPeriodEnd":   periodEnd,
      "subscription.cancelAtPeriodEnd":  false,
      "trialEmails.expiringSentAt":       null,
      "trialEmails.expiredSentAt":        null,
    };
    if (razorpay_subscription_id) {
      update["subscription.razorpaySubscriptionId"] = razorpay_subscription_id;
    }

    const updatedUser = await User.findByIdAndUpdate(session.user.id, update, { new: true })
      .select("name email")
      .lean();

    // Deduplicate: don't create two invoices for the same payment
    const exists = await Invoice.exists({ razorpayPaymentId: razorpay_payment_id });
    if (!exists) {
      const amount = PLAN_PRICES[period] ?? 0;
      const invoice = await Invoice.create({
        userId:                 session.user.id,
        invoiceNumber:          generateInvoiceNumber(),
        razorpayPaymentId:      razorpay_payment_id,
        razorpayOrderId:        razorpay_order_id ?? null,
        razorpaySubscriptionId: razorpay_subscription_id ?? null,
        amount,
        currency:          "INR",
        planId:            PLAN_ID,
        period,
        status:            "paid",
        paidAt:            new Date(),
        description:       planLabel(period),
        userName:          updatedUser?.name  ?? session.user.name  ?? "",
        userEmail:         updatedUser?.email ?? session.user.email ?? "",
      });

      sendPaymentConfirmationEmail(invoice).catch((e) =>
        console.warn("[razorpay/verify] Email failed:", e.message)
      );
    }

    return NextResponse.json({ success: true, plan: PLAN_ID, period });
  } catch (err) {
    console.error("[razorpay/verify]", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
