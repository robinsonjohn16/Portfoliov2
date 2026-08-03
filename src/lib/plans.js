/**
 * Client-safe plan constants shared by the pricing UI and the
 * server-side Razorpay layer. Do NOT import server-only modules here.
 *
 * One product, sold in four commitment lengths. No separate tiers —
 * every period unlocks the same toolkit; longer commitments just cost
 * less per month and unlock extra support perks.
 */

export const PLAN_ID = "pro";
export const PLAN_NAME = "Portfolify Pro";

export const PERIODS = ["1m", "3m", "6m", "12m"];

export const PERIOD_MONTHS = { "1m": 1, "3m": 3, "6m": 6, "12m": 12 };
export const PERIOD_LABELS = { "1m": "1 month", "3m": "3 months", "6m": "6 months", "12m": "12 months" };

// Flat price for the whole period, in paise (INR). 100 paise = ₹1.
// Not per-month — this is the full amount charged at checkout.
export const PLAN_PRICES = {
  "1m":  14900,  // ₹149
  "3m":  34900,  // ₹349
  "6m":  59900,  // ₹599
  "12m": 99900,  // ₹999
};

// Same on every period — the plan itself never changes.
// One portfolio per account (switch templates on it any time — access to the full catalog).
export const PLAN_FEATURES = [
  "1 portfolio site",
  "Switch between all templates anytime",
  "Unlimited AI generations",
  "Custom domain support",
  "Full analytics dashboard",
  "Case study pages",
  "Password-protected pages",
  "No Portfolify badge",
  "SSL & mobile-ready hosting",
];

// Extra perks unlocked by committing to a longer period.
export const PERIOD_PERKS = {
  "1m":  ["Email support"],
  "3m":  ["Email support", "Priority support"],
  "6m":  ["Priority support", "Premium support (live chat)"],
  "12m": ["Premium support (dedicated)", "Early access to new templates", "Free onboarding call"],
};

export function planLabel(period) {
  return `${PLAN_NAME} — ${PERIOD_LABELS[period] ?? period}`;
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

/** Effective per-month price in paise for a period (fractional — for display only) */
export function perMonthPrice(period) {
  const price = PLAN_PRICES[period];
  const months = PERIOD_MONTHS[period];
  if (!price || !months) return 0;
  return price / months;
}

/** % saved vs paying the 1-month price every month for this period */
export function periodSavingsPercent(period) {
  const price = PLAN_PRICES[period];
  const months = PERIOD_MONTHS[period];
  const base = PLAN_PRICES["1m"] * months;
  if (!price || !base) return 0;
  return Math.round((1 - price / base) * 100);
}

/** Add a period's month count to a date (defaults to now) */
export function periodEndDate(period, from = new Date()) {
  const months = PERIOD_MONTHS[period] ?? 1;
  const d = new Date(from);
  d.setMonth(d.getMonth() + months);
  return d;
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

/**
 * True when an account can use templates right now — active paid plan OR
 * an active trial. False (expired trial, no plan) means every template
 * — free or not, there's only one tier — stops rendering and shows the
 * "Subscription needed" gate instead.
 */
export function hasActiveAccess({ package: pkg, subscription, payment, trialEndsAt } = {}) {
  if (hasBoughtPlan({ package: pkg, subscription, payment })) return true;

  if (trialEndsAt) {
    const ends = new Date(trialEndsAt).getTime();
    return Number.isFinite(ends) && ends > Date.now();
  }

  // No package, no trial date on record — legacy account, grandfathered in.
  return !pkg;
}
