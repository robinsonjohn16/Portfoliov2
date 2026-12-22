import Razorpay from "razorpay";

export {
  PLAN_ID,
  PLAN_NAME,
  PERIODS,
  PERIOD_MONTHS,
  PERIOD_LABELS,
  PLAN_PRICES,
  PLAN_FEATURES,
  PERIOD_PERKS,
  planLabel,
  formatAmount,
  perMonthPrice,
  periodSavingsPercent,
  periodEndDate,
} from "./plans";

let _client = null;

export function getRazorpay() {
  if (!_client) {
    const key_id = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    if (!key_id || !key_secret) {
      throw new Error("Razorpay is not configured");
    }
    _client = new Razorpay({ key_id, key_secret });
  }
  return _client;
}

const ENDED_SUBSCRIPTION = new Set(["cancelled", "completed", "expired"]);

/**
 * Cancel a recurring subscription. Throws when Razorpay did not cancel it, so
 * callers never tell a user they are cancelled while they are still charged.
 * A subscription that has already ended counts as success.
 */
export async function cancelRazorpaySubscription(subscriptionId, { atCycleEnd = false } = {}) {
  const rzp = getRazorpay();
  try {
    await rzp.subscriptions.cancel(subscriptionId, atCycleEnd);
  } catch (err) {
    const sub = await rzp.subscriptions.fetch(subscriptionId).catch(() => null);
    if (!sub || !ENDED_SUBSCRIPTION.has(sub.status)) throw err;
  }
}

// Razorpay Plan IDs — one per period, created in the Razorpay dashboard under
// Products → Subscriptions → Plans (billing cycle = the period's length),
// then paste the IDs into .env matching the prices in src/lib/plans.js
export const RAZORPAY_PLAN_IDS = {
  "1m":  process.env.RAZORPAY_PLAN_1M,
  "3m":  process.env.RAZORPAY_PLAN_3M,
  "6m":  process.env.RAZORPAY_PLAN_6M,
  "12m": process.env.RAZORPAY_PLAN_12M,
};

/** Generate a unique invoice number: INV-YYYYMM-XXXXXX */
export function generateInvoiceNumber() {
  const now = new Date();
  const ym  = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `INV-${ym}-${rand}`;
}
