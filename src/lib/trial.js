import { Package } from "@/models/package.model";
import { User } from "@/models/user.model";
import { TRIAL_DAYS } from "@/lib/config";
import { getTrialDays, getTrialExpiringDays } from "@/lib/sysconfig";

/** @deprecated Prefer getTrialExpiringDays() from sysconfig. Kept as sync fallback. */
export const TRIAL_EXPIRING_DAYS = 2;

/**
 * Whether a user may publish / keep a live portfolio.
 * Paid / active subscription → yes. Active trial → yes. Expired trial → no.
 * @param {number} [trialDays] — trial length for copy; defaults to env fallback
 */
export function evaluatePublishAccess(user, pkg = null, trialDays = TRIAL_DAYS) {
  if (!user) {
    return { ok: false, code: "UNAUTHORIZED", reason: "Sign in required." };
  }

  const subStatus = user.subscription?.status;
  if (subStatus === "active" || subStatus === "authenticated") {
    return { ok: true, code: "PAID", reason: null };
  }

  const resolved = pkg || user.packageId;
  const isTrial =
    resolved?.isTrial === true ||
    resolved?.slug === "trial" ||
    (!resolved && !!user.trialEndsAt);

  if (!isTrial && resolved && resolved.slug === "paid") {
    return { ok: true, code: "PAID", reason: null };
  }

  if (user.payment?.paidAt && !isTrial) {
    return { ok: true, code: "PAID", reason: null };
  }

  if (user.trialEndsAt) {
    const ends = new Date(user.trialEndsAt).getTime();
    if (Number.isFinite(ends) && ends > Date.now()) {
      const daysLeft = Math.ceil((ends - Date.now()) / (24 * 60 * 60 * 1000));
      return { ok: true, code: "TRIAL", reason: null, daysLeft, trialEndsAt: user.trialEndsAt };
    }
    const days = Number.isFinite(trialDays) && trialDays > 0 ? trialDays : TRIAL_DAYS;
    return {
      ok: false,
      code: "TRIAL_EXPIRED",
      reason: `Your ${days}-day free trial has ended. Upgrade to publish and keep your portfolio live.`,
      trialEndsAt: user.trialEndsAt,
    };
  }

  // Legacy accounts with no trial date — allow
  return { ok: true, code: "LEGACY", reason: null };
}

/** Load user + package and evaluate publish access. */
export async function getPublishAccessForUserId(userId) {
  const user = await User.findById(userId)
    .select("trialEndsAt packageId subscription payment trialEmails email name")
    .lean();
  if (!user) {
    return { ok: false, code: "UNAUTHORIZED", reason: "Sign in required.", user: null };
  }

  let pkg = null;
  if (user.packageId) {
    pkg = await Package.findById(user.packageId).select("slug isTrial name").lean();
  }

  const trialDays = await getTrialDays();
  return { ...evaluatePublishAccess(user, pkg, trialDays), user, package: pkg };
}

export { getTrialDays, getTrialExpiringDays };
