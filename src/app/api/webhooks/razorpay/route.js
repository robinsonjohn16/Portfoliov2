import { NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Invoice } from "@/models/invoice.model";
import { PLAN_PRICES, PLAN_ID, planLabel, periodEndDate, generateInvoiceNumber } from "@/lib/razorpay";
import { sendPaymentConfirmationEmail } from "@/lib/emails";

export const dynamic = "force-dynamic";

// Razorpay sends X-Razorpay-Signature: HMAC-SHA256(rawBody, webhookSecret)
function verifySignature(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    // Fail closed: without the secret any caller could forge a paid-plan event.
    console.error("[webhook/razorpay] RAZORPAY_WEBHOOK_SECRET not set — rejecting event");
    return false;
  }
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  // Parse as hex so a malformed header can't throw inside timingSafeEqual;
  // a length mismatch is itself a failed comparison.
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signature, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function buildAndSaveInvoice({ userId, payment, period, subscriptionId = null }) {
  const user   = await User.findById(userId).select("name email").lean();
  const amount = PLAN_PRICES[period] ?? 0;

  const paymentId = payment?.id ?? payment?.entity?.id ?? null;
  const orderId   = payment?.order_id ?? payment?.entity?.order_id ?? null;

  // Deduplicate: don't create two invoices for the same payment
  if (paymentId) {
    const exists = await Invoice.exists({ razorpayPaymentId: paymentId });
    if (exists) return null;
  }

  return Invoice.create({
    userId,
    invoiceNumber:          generateInvoiceNumber(),
    razorpayPaymentId:      paymentId,
    razorpayOrderId:        orderId,
    razorpaySubscriptionId: subscriptionId,
    amount,
    currency:    "INR",
    planId:      PLAN_ID,
    period,
    status:      "paid",
    paidAt:      new Date(),
    description: planLabel(period),
    userName:    user?.name  ?? "",
    userEmail:   user?.email ?? "",
  });
}

export async function POST(req) {
  let rawBody;
  try {
    rawBody = await req.text();
  } catch {
    return NextResponse.json({ error: "Cannot read body" }, { status: 400 });
  }

  const signature = req.headers.get("x-razorpay-signature") ?? "";

  try {
    if (!verifySignature(rawBody, signature)) {
      console.warn("[webhook/razorpay] Signature mismatch");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Signature verification failed" }, { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    await connectDB();
    await handleEvent(event);
  } catch (err) {
    console.error("[webhook/razorpay] Handler error:", err);
    // Always return 200 so Razorpay doesn't retry endlessly
  }

  return NextResponse.json({ received: true });
}

async function handleEvent(event) {
  const paymentEntity      = event?.payload?.payment?.entity      ?? {};
  const subscriptionEntity = event?.payload?.subscription?.entity ?? {};

  switch (event.event) {

    // ── One-time order payment captured ────────────────────────────────────────
    case "payment.captured": {
      const notes  = paymentEntity.notes ?? {};
      const userId = notes.userId;
      const period = notes.period;

      if (!userId || !period) {
        console.log("[webhook/razorpay] payment.captured: missing notes fields");
        break;
      }

      const periodEnd = periodEndDate(period);

      await User.findByIdAndUpdate(userId, {
        "subscription.status":           "active",
        "subscription.planId":           PLAN_ID,
        "subscription.period":           period,
        "subscription.currentPeriodEnd": periodEnd,
        trialEndsAt: periodEnd,
      });

      const invoice = await buildAndSaveInvoice({ userId, payment: paymentEntity, period });
      if (invoice) {
        await sendPaymentConfirmationEmail(invoice).catch((e) =>
          console.warn("[webhook/razorpay] Email failed:", e.message)
        );
      }
      console.log(`[webhook/razorpay] payment.captured processed for user ${userId}`);
      break;
    }

    // ── Subscription first activation ──────────────────────────────────────────
    case "subscription.activated": {
      const sub    = subscriptionEntity;
      const notes  = sub.notes ?? {};
      const userId = notes.userId;
      const period = notes.period;

      if (!userId || !period) {
        console.log("[webhook/razorpay] subscription.activated: missing notes fields");
        break;
      }

      const currentPeriodEnd = sub.current_end
        ? new Date(sub.current_end * 1000)
        : null;

      await User.findByIdAndUpdate(userId, {
        "subscription.razorpaySubscriptionId": sub.id,
        "subscription.status":                 "active",
        "subscription.planId":                 PLAN_ID,
        "subscription.period":                 period,
        "subscription.currentPeriodEnd":       currentPeriodEnd,
        "subscription.cancelAtPeriodEnd":      false,
        trialEndsAt: currentPeriodEnd,
      });

      console.log(`[webhook/razorpay] subscription.activated for user ${userId}`);
      break;
    }

    // ── Recurring charge (renewal) ─────────────────────────────────────────────
    case "subscription.charged": {
      const sub     = subscriptionEntity;
      const payment = paymentEntity;
      const notes   = sub.notes ?? {};
      const userId  = notes.userId;
      const period  = notes.period;

      if (!userId || !period) {
        console.log("[webhook/razorpay] subscription.charged: missing notes fields");
        break;
      }

      const currentPeriodEnd = sub.current_end
        ? new Date(sub.current_end * 1000)
        : null;

      await User.findByIdAndUpdate(userId, {
        "subscription.status":           "active",
        "subscription.currentPeriodEnd": currentPeriodEnd,
        "subscription.cancelAtPeriodEnd": false,
        trialEndsAt: currentPeriodEnd,
      });

      const invoice = await buildAndSaveInvoice({
        userId, payment, period, subscriptionId: sub.id,
      });
      if (invoice) {
        await sendPaymentConfirmationEmail(invoice).catch((e) =>
          console.warn("[webhook/razorpay] Email failed:", e.message)
        );
      }
      console.log(`[webhook/razorpay] subscription.charged for user ${userId}`);
      break;
    }

    // ── User cancelled (or cancelled via API) ──────────────────────────────────
    case "subscription.cancelled": {
      const notes  = subscriptionEntity.notes ?? {};
      const userId = notes.userId;
      if (!userId) break;

      await User.findByIdAndUpdate(userId, {
        "subscription.status":            "cancelled",
        "subscription.cancelAtPeriodEnd": true,
      });
      console.log(`[webhook/razorpay] subscription.cancelled for user ${userId}`);
      break;
    }

    // ── Subscription payment failed too many times ─────────────────────────────
    case "subscription.halted": {
      const notes  = subscriptionEntity.notes ?? {};
      const userId = notes.userId;
      if (!userId) break;

      await User.findByIdAndUpdate(userId, { "subscription.status": "halted" });
      console.log(`[webhook/razorpay] subscription.halted for user ${userId}`);
      break;
    }

    // ── Payment refunded ───────────────────────────────────────────────────────
    case "payment.failed": {
      console.log("[webhook/razorpay] payment.failed:", paymentEntity.id);
      break;
    }

    case "refund.created":
    case "refund.processed": {
      const paymentId = event?.payload?.refund?.entity?.payment_id ?? null;
      if (paymentId) {
        await Invoice.findOneAndUpdate(
          { razorpayPaymentId: paymentId },
          { status: "refunded" }
        );
      }
      break;
    }

    default:
      console.log("[webhook/razorpay] Unhandled event:", event.event);
  }
}
