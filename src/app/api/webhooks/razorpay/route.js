import { NextResponse } from "next/server";
import crypto from "crypto";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Invoice } from "@/models/invoice.model";
import { getRazorpay, PLAN_PRICES, periodEndDate } from "@/lib/razorpay";
import { grantPaidAccess, createPaidInvoice, retryQueuedCancellations } from "@/lib/payment-fulfilment";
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

/** Notes set by our create-order / create-subscription routes, or null. */
function readPlanNotes(notes) {
  const userId = notes?.userId;
  const period = notes?.period;
  if (!mongoose.isValidObjectId(userId) || !PLAN_PRICES[period]) return null;
  return { userId, period };
}

/** Grant access, then record the invoice and email it once per payment. */
async function fulfilPayment({ userId, period, periodEnd, payment, subscription = null }) {
  const paidAt = payment.created_at ? new Date(payment.created_at * 1000) : new Date();
  const subscriptionId = subscription?.id ?? null;
  const user = await grantPaidAccess({
    userId,
    period,
    periodEnd: periodEnd ?? periodEndDate(period, paidAt),
    startedAt: subscription?.created_at ?? Math.floor(paidAt.getTime() / 1000),
    paymentId: payment.id,
    orderId:   payment.order_id ?? null,
    subscriptionId,
    paidAt,
  });
  const invoice = await createPaidInvoice({
    userId,
    user,
    period,
    paymentId: payment.id,
    orderId:   payment.order_id ?? null,
    subscriptionId,
    amount:    payment.amount,
    currency:  payment.currency,
    paidAt,
  });
  if (invoice) {
    await sendPaymentConfirmationEmail(invoice).catch((e) =>
      console.warn("[webhook/razorpay] Email failed:", e.message)
    );
  }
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
    // After the event, so an old subscription goes only once its replacement is
    // paid. Failures stay queued rather than failing the webhook: Razorpay
    // disables an endpoint that keeps returning errors.
    await retryQueuedCancellations();
  } catch (err) {
    console.error("[webhook/razorpay] Handler error:", err);
    // Ask Razorpay to retry (it gives up after 24h) — a 200 here would lose a
    // paid upgrade for good. Every handler below is safe to run twice.
    return NextResponse.json({ error: "Handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function handleEvent(event) {
  const paymentEntity      = event?.payload?.payment?.entity      ?? {};
  const subscriptionEntity = event?.payload?.subscription?.entity ?? {};

  switch (event.event) {

    // ── One-time order payment captured ────────────────────────────────────────
    case "payment.captured": {
      // Payment notes can be set by the browser at checkout, so a 1-month order
      // could claim 12 months. The order's own notes are written by our server.
      if (!paymentEntity.id || !paymentEntity.order_id) break;
      let order;
      try {
        order = await getRazorpay().orders.fetch(paymentEntity.order_id);
      } catch (err) {
        if (err?.statusCode === 400) {
          console.log("[webhook/razorpay] payment.captured: unknown order");
          break;
        }
        throw err;
      }
      // Subscription charges have an order without our notes; those are
      // handled by subscription.charged.
      const plan = readPlanNotes(order?.notes);
      if (!plan) {
        console.log("[webhook/razorpay] payment.captured: missing notes fields");
        break;
      }
      const { userId, period } = plan;

      // Already fulfilled — a redelivered event must not touch a newer plan.
      if (!(await Invoice.exists({ razorpayPaymentId: paymentEntity.id }))) {
        await fulfilPayment({ userId, period, payment: paymentEntity });
      }
      console.log(`[webhook/razorpay] payment.captured processed for user ${userId}`);
      break;
    }

    // ── Subscription first activation ──────────────────────────────────────────
    case "subscription.activated": {
      const sub  = subscriptionEntity;
      const plan = readPlanNotes(sub.notes);

      if (!plan) {
        console.log("[webhook/razorpay] subscription.activated: missing notes fields");
        break;
      }
      const { userId, period } = plan;

      // A redelivered activation must not undo a cancellation made since.
      if (
        await User.exists({
          _id: userId,
          "subscription.razorpaySubscriptionId": sub.id,
          "subscription.status": "cancelled",
        })
      ) break;

      await grantPaidAccess({
        userId,
        period,
        periodEnd: sub.current_end ? new Date(sub.current_end * 1000) : null,
        startedAt: sub.created_at ?? 0,
        subscriptionId: sub.id,
      });

      console.log(`[webhook/razorpay] subscription.activated for user ${userId}`);
      break;
    }

    // ── Recurring charge (renewal) ─────────────────────────────────────────────
    case "subscription.charged": {
      const sub  = subscriptionEntity;
      const plan = readPlanNotes(sub.notes);

      if (!plan || !paymentEntity.id) {
        console.log("[webhook/razorpay] subscription.charged: missing notes fields");
        break;
      }
      const { userId, period } = plan;

      if (!(await Invoice.exists({ razorpayPaymentId: paymentEntity.id }))) {
        await fulfilPayment({
          userId,
          period,
          periodEnd: sub.current_end ? new Date(sub.current_end * 1000) : null,
          payment: paymentEntity,
          subscription: sub,
        });
      }
      console.log(`[webhook/razorpay] subscription.charged for user ${userId}`);
      break;
    }

    // ── User cancelled (or cancelled via API) ──────────────────────────────────
    case "subscription.cancelled": {
      const notes  = subscriptionEntity.notes ?? {};
      const userId = notes.userId;
      if (!mongoose.isValidObjectId(userId)) break;

      await User.updateOne({ _id: userId }, { $pull: { subscriptionsToCancel: subscriptionEntity.id } });

      // Only the user's current subscription — an old one ending must not
      // cancel the plan they have since moved to.
      await User.findOneAndUpdate(
        { _id: userId, "subscription.razorpaySubscriptionId": subscriptionEntity.id },
        {
          "subscription.status":            "cancelled",
          "subscription.cancelAtPeriodEnd": true,
        }
      );
      console.log(`[webhook/razorpay] subscription.cancelled for user ${userId}`);
      break;
    }

    // ── Subscription payment failed too many times ─────────────────────────────
    case "subscription.halted": {
      const notes  = subscriptionEntity.notes ?? {};
      const userId = notes.userId;
      if (!mongoose.isValidObjectId(userId)) break;

      await User.findOneAndUpdate(
        { _id: userId, "subscription.razorpaySubscriptionId": subscriptionEntity.id },
        { "subscription.status": "halted" }
      );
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
