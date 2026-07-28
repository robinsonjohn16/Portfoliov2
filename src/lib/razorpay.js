import Razorpay from "razorpay";

export { PLAN_PRICES, PLAN_NAMES, planLabel, formatAmount } from "./plans";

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

// Razorpay Plan IDs — create these in the Razorpay dashboard under
// Products → Subscriptions → Plans, then paste the IDs into .env
export const RAZORPAY_PLAN_IDS = {
  starter: {
    monthly: process.env.RAZORPAY_PLAN_STARTER_MONTHLY,
    yearly:  process.env.RAZORPAY_PLAN_STARTER_YEARLY,
  },
  pro: {
    monthly: process.env.RAZORPAY_PLAN_PRO_MONTHLY,
    yearly:  process.env.RAZORPAY_PLAN_PRO_YEARLY,
  },
  business: {
    monthly: process.env.RAZORPAY_PLAN_BUSINESS_MONTHLY,
    yearly:  process.env.RAZORPAY_PLAN_BUSINESS_YEARLY,
  },
};

/** Generate a unique invoice number: INV-YYYYMM-XXXXXX */
export function generateInvoiceNumber() {
  const now = new Date();
  const ym  = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `INV-${ym}-${rand}`;
}
