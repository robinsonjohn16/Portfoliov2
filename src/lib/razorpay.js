import Razorpay from "razorpay";

let _client = null;

export function getRazorpay() {
  if (!_client) {
    _client = new Razorpay({
      key_id:     process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return _client;
}

// Prices in paise (INR). 100 paise = ₹1
export const PLAN_PRICES = {
  starter:  { monthly: 66400,   yearly: 597600  }, // ₹664/mo  | ₹5,976/yr
  pro:      { monthly: 132800,  yearly: 1195200 }, // ₹1,328/mo | ₹11,952/yr
  business: { monthly: 241600,  yearly: 2006400 }, // ₹2,416/mo | ₹20,064/yr
};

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

const PLAN_NAMES = { starter: "Starter", pro: "Pro", business: "Business" };

export function planLabel(planId, billing) {
  const name = PLAN_NAMES[planId] ?? planId;
  const period = billing === "yearly" ? "Annual" : "Monthly";
  return `Portfolify ${name} (${period})`;
}

/** Format paise amount to a human-readable string e.g. ₹664.00 */
export function formatAmount(paise, currency = "INR") {
  const amount = paise / 100;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `₹${amount.toFixed(2)}`;
  }
}

/** Generate a unique invoice number: INV-YYYYMM-XXXXXX */
export function generateInvoiceNumber() {
  const now = new Date();
  const ym  = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `INV-${ym}-${rand}`;
}
