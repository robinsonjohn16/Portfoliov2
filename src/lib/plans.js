/**
 * Client-safe plan constants shared by the pricing UI and the
 * server-side Razorpay layer. Do NOT import server-only modules here.
 */

// Prices in paise (INR). 100 paise = ₹1
export const PLAN_PRICES = {
  starter:  { monthly: 66400,   yearly: 597600  }, // ₹664/mo  | ₹5,976/yr
  pro:      { monthly: 132800,  yearly: 1195200 }, // ₹1,328/mo | ₹11,952/yr
  business: { monthly: 241600,  yearly: 2006400 }, // ₹2,416/mo | ₹20,064/yr
};

export const PLAN_NAMES = { starter: "Starter", pro: "Pro", business: "Business" };

export function planLabel(planId, billing) {
  const name = PLAN_NAMES[planId] ?? planId;
  const period = billing === "yearly" ? "Annual" : "Monthly";
  return `Portfolify ${name} (${period})`;
}

/** Format paise amount to a human-readable string e.g. ₹664 */
export function formatAmount(paise, currency = "INR", { decimals = 2 } = {}) {
  const amount = paise / 100;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
  } catch {
    return `₹${amount.toFixed(decimals)}`;
  }
}

/** Effective per-month price in paise when billed yearly */
export function yearlyPerMonth(planId) {
  const yearly = PLAN_PRICES[planId]?.yearly ?? 0;
  return Math.round(yearly / 12);
}

/**
 * True when the user has purchased a paid plan (not free / trial).
 * Used to show Billing vs Plans & pricing on the shared account page.
 */
export function hasBoughtPlan({ package: pkg, subscription, payment } = {}) {
  if (pkg?.isTrial === true) return false;

  const status = subscription?.status;
  if (
    (status === "active" || (status === "cancelled" && subscription?.cancelAtPeriodEnd)) &&
    subscription?.planId
  ) {
    return true;
  }

  if (payment?.paidAt && payment?.planId) return true;

  // Paid package assigned (non-trial)
  if (pkg && pkg.isTrial === false) return true;

  return false;
}

/** Nav/profile shortcut when only package summary is loaded. */
export function hasBoughtPlanFromPackage(pkg) {
  return Boolean(pkg && pkg.isTrial === false);
}

/** Percent saved by choosing yearly over 12× monthly */
export function yearlySavingsPercent(planId) {
  const p = PLAN_PRICES[planId];
  if (!p?.monthly) return 0;
  return Math.round((1 - p.yearly / (p.monthly * 12)) * 100);
}
