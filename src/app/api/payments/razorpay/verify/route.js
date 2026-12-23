import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import crypto from "crypto";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import { Invoice } from "@/models/invoice.model";
import { User } from "@/models/user.model";
import { getRazorpay, PLAN_PRICES, PLAN_ID, periodEndDate } from "@/lib/razorpay";
import { grantPaidAccess, createPaidInvoice, cancelReplacedSubscriptions } from "@/lib/payment-fulfilment";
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

    // Resolve period and payment time from Razorpay (the notes are set
    // server-side at creation time) — never trust the values the browser sends.
    let entity;
    let payment;
    try {
      const rzp = getRazorpay();
      [entity, payment] = await Promise.all([
        razorpay_subscription_id
          ? rzp.subscriptions.fetch(razorpay_subscription_id)
          : rzp.orders.fetch(razorpay_order_id),
        rzp.payments.fetch(razorpay_payment_id),
      ]);
    } catch (fetchErr) {
      console.error(
        "[razorpay/verify] Could not fetch payment:",
        fetchErr?.error?.description ?? fetchErr?.message
      );
      return NextResponse.json(
        { error: "We received your payment but could not confirm it yet. Your plan will activate shortly." },
        { status: 502 }
      );
    }

    const notes = entity?.notes ?? {};
    if (String(notes.userId ?? "") !== String(session.user.id)) {
      return NextResponse.json({ error: "Payment does not belong to this user" }, { status: 403 });
    }
    const period = notes.period;
    if (!PLAN_PRICES[period]) {
      return NextResponse.json({ error: "Invalid period" }, { status: 400 });
    }

    await connectDB();

    // Already fulfilled (webhook got here first, or this request is a replay).
    // Granting again would let one payment be re-sent to renew forever.
    if (await Invoice.exists({ razorpayPaymentId: razorpay_payment_id })) {
      return NextResponse.json({ success: true, plan: PLAN_ID, period });
    }

    if (payment.status === "failed" || payment.status === "refunded") {
      return NextResponse.json({ error: "This payment was not completed" }, { status: 400 });
    }

    // Only money that was taken, or is held on the card, counts.
    if (!["captured", "authorized"].includes(payment.status)) {
      return NextResponse.json(
        { error: "We received your payment but could not confirm it yet. Your plan will activate shortly." },
        { status: 502 }
      );
    }

    // Not captured yet: don't swap out a running subscription for it. The webhook
    // finishes the change once the money is captured.
    if (payment.status !== "captured") {
      const current = await User.findById(session.user.id).select("subscription").lean();
      const currentId = current?.subscription?.razorpaySubscriptionId;
      if (currentId && currentId !== razorpay_subscription_id) {
        return NextResponse.json(
          { error: "We received your payment but could not confirm it yet. Your plan will activate shortly." },
          { status: 502 }
        );
      }
    }

    const paidAt = payment.created_at ? new Date(payment.created_at * 1000) : new Date();
    const periodEnd =
      razorpay_subscription_id && entity.current_end
        ? new Date(entity.current_end * 1000)
        : periodEndDate(period, paidAt);

    const updatedUser = await grantPaidAccess({
      userId:         session.user.id,
      period,
      periodEnd,
      startedAt:      razorpay_subscription_id ? entity.created_at : payment.created_at,
      paymentId:      razorpay_payment_id,
      orderId:        razorpay_order_id ?? null,
      subscriptionId: razorpay_subscription_id ?? null,
      paidAt,
    });

    const invoice = await createPaidInvoice({
      userId:         session.user.id,
      user:           updatedUser ?? session.user,
      period,
      paymentId:      razorpay_payment_id,
      orderId:        razorpay_order_id ?? null,
      subscriptionId: razorpay_subscription_id ?? null,
      amount:         payment.amount,
      currency:       payment.currency,
      paidAt,
    });
    if (invoice) {
      sendPaymentConfirmationEmail(invoice).catch((e) =>
        console.warn("[razorpay/verify] Email failed:", e.message)
      );
    }

    // A failure stays queued on the user and must not fail this purchase.
    await cancelReplacedSubscriptions(session.user.id).catch((e) =>
      console.error("[razorpay/verify] Cancelling the old subscription failed:", e.message)
    );

    return NextResponse.json({ success: true, plan: PLAN_ID, period });
  } catch (err) {
    console.error("[razorpay/verify]", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
