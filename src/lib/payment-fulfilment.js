import crypto from "crypto";
import { User } from "@/models/user.model";
import { Package } from "@/models/package.model";
import { Invoice } from "@/models/invoice.model";
import {
  PLAN_PRICES,
  PLAN_ID,
  planLabel,
  generateInvoiceNumber,
  getRazorpay,
  cancelRazorpaySubscription,
} from "@/lib/razorpay";

/** When Razorpay created a subscription (unix seconds); 0 when it has no such id. */
async function subscriptionCreatedAt(subscriptionId) {
  try {
    const sub = await getRazorpay().subscriptions.fetch(subscriptionId);
    return sub?.created_at ?? 0;
  } catch (err) {
    if (err?.statusCode === 400) return 0;
    throw err;
  }
}

/**
 * Give a user the paid plan until `periodEnd`. Shared by the checkout verify
 * route and the Razorpay webhook, which both run for the same payment.
 *
 * Safe to repeat: `periodEnd` must come from the payment or subscription (never
 * from "now"), and $max means a late or repeated call can't shorten access.
 *
 * A user has one current plan, and the newest purchase wins. Buying another plan
 * queues the previous subscription in `subscriptionsToCancel`, in the same write
 * that replaces it. A payment for an older subscription only extends access.
 *
 * `startedAt` (unix seconds): when the subscription was created, or the one-time
 * payment made.
 */
export async function grantPaidAccess({
  userId,
  period,
  periodEnd,
  startedAt,
  paymentId = null,
  orderId = null,
  subscriptionId = null,
  paidAt = null,
}) {
  const pkg = await Package.findOne({ slug: "paid" }).select("_id").lean();

  // Retried when another request changes the current subscription in between.
  for (let attempt = 0; attempt < 5; attempt++) {
    const before = await User.findById(userId)
      .select("subscription payment subscriptionsToCancel")
      .lean();
    if (!before) {
      console.error(`[payments] Payment ${paymentId} / subscription ${subscriptionId} for missing user ${userId}`);
      return null;
    }
    const currentId = before.subscription?.razorpaySubscriptionId ?? null;

    let superseded = false;
    if (subscriptionId && before.subscriptionsToCancel?.includes(subscriptionId)) {
      superseded = true;
    } else if (currentId && currentId !== subscriptionId) {
      superseded = (await subscriptionCreatedAt(currentId)) > startedAt;
    } else if (!currentId && before.subscription?.status === "active" && before.payment?.paidAt) {
      // Current plan is a one-time purchase.
      superseded = Math.floor(new Date(before.payment.paidAt).getTime() / 1000) > startedAt;
    }

    const update = {};
    if (superseded) {
      if (periodEnd) update.$max = { trialEndsAt: periodEnd };
      if (subscriptionId) update.$addToSet = { subscriptionsToCancel: subscriptionId };
      if (!periodEnd && !subscriptionId) return before;
    } else {
      update.$set = {
        "subscription.status":                 "active",
        "subscription.planId":                 PLAN_ID,
        "subscription.period":                 period,
        "subscription.cancelAtPeriodEnd":      false,
        // null for a one-time purchase: nothing renews any more
        "subscription.razorpaySubscriptionId": subscriptionId,
        "trialEmails.expiringSentAt":          null,
        "trialEmails.expiredSentAt":           null,
      };
      if (pkg) update.$set.packageId = pkg._id;
      if (paymentId) {
        update.$set["payment.razorpayOrderId"]   = orderId;
        update.$set["payment.razorpayPaymentId"] = paymentId;
        update.$set["payment.planId"]            = PLAN_ID;
        update.$set["payment.period"]            = period;
        update.$set["payment.paidAt"]            = paidAt ?? new Date();
      }
      if (periodEnd) {
        update.$max = { trialEndsAt: periodEnd, "subscription.currentPeriodEnd": periodEnd };
      }
      if (currentId && currentId !== subscriptionId) {
        update.$addToSet = { subscriptionsToCancel: currentId };
      }
    }

    const updated = await User.findOneAndUpdate(
      { _id: userId, "subscription.razorpaySubscriptionId": currentId },
      update,
      { new: true }
    )
      .select("name email")
      .lean();
    if (updated) return updated;
  }
  throw new Error(`Could not update the plan for user ${userId}`);
}

/**
 * Cancel subscriptions a newer purchase replaced. An id leaves the list only once
 * Razorpay confirms, so a failure stays queued and is retried by the next webhook
 * event, billing action or daily cron. Returns the ids that are still queued.
 */
export async function cancelReplacedSubscriptions(userId) {
  const user = await User.findById(userId).select("subscriptionsToCancel").lean();
  const failed = [];
  for (const id of user?.subscriptionsToCancel ?? []) {
    try {
      await cancelRazorpaySubscription(id);
      await User.updateOne({ _id: userId }, { $pull: { subscriptionsToCancel: id } });
    } catch (err) {
      failed.push(id);
      console.error(
        `[payments] Could not cancel replaced subscription ${id} for user ${userId}:`,
        err?.error?.description ?? err?.message
      );
    }
  }
  return failed;
}

/** Retry every queued cancellation. Never throws — ids that fail stay queued. */
export async function retryQueuedCancellations(limit = 20) {
  try {
    const users = await User.find({ "subscriptionsToCancel.0": { $exists: true } })
      .select("_id")
      .limit(limit)
      .lean();
    for (const u of users) await cancelReplacedSubscriptions(u._id);
  } catch (err) {
    console.error("[payments] Retrying queued cancellations failed:", err?.message);
  }
}

/** Same payment → same _id, so the database itself refuses a second invoice. */
function invoiceIdForPayment(paymentId) {
  return crypto.createHash("sha256").update(`invoice:${paymentId}`).digest("hex").slice(0, 24);
}

/** Create the invoice for a payment. Returns null when it already exists. */
export async function createPaidInvoice({
  userId,
  user,
  period,
  paymentId,
  orderId = null,
  subscriptionId = null,
  amount,
  currency = "INR",
  paidAt = null,
}) {
  if (await Invoice.exists({ razorpayPaymentId: paymentId })) return null;

  try {
    return await Invoice.create({
      _id:                    invoiceIdForPayment(paymentId),
      userId,
      invoiceNumber:          generateInvoiceNumber(),
      razorpayPaymentId:      paymentId,
      razorpayOrderId:        orderId,
      razorpaySubscriptionId: subscriptionId,
      amount:                 amount ?? PLAN_PRICES[period],
      currency,
      planId:                 PLAN_ID,
      period,
      status:                 "paid",
      paidAt:                 paidAt ?? new Date(),
      description:            planLabel(period),
      userName:               user?.name  ?? "",
      userEmail:              user?.email ?? "",
    });
  } catch (err) {
    // verify and the webhook raced — the other one created it.
    if (err?.code === 11000 && err?.keyPattern?._id) return null;
    throw err;
  }
}
