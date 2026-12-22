import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Package } from "@/models/package.model";
import { Portfolio } from "@/models/portfolio.model";
import { getTrialExpiringDays } from "@/lib/trial";
import { retryQueuedCancellations } from "@/lib/payment-fulfilment";
import { sendTrialExpiringEmail, sendTrialExpiredEmail } from "@/lib/emails";
import { invalidatePortfolioCache } from "@/lib/portfolio-cache";
import { Domain } from "@/models/domain.model";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorize(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization") || "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7) : "";
  const query = request.nextUrl.searchParams.get("secret") || "";
  return bearer === secret || query === secret;
}

/**
 * GET/POST /api/cron/trial-emails
 * Daily job:
 * 1) Email trial users whose trial ends within TRIAL_EXPIRING_DAYS
 * 2) Email newly expired trial users + take their live portfolios offline (archived)
 * Also retries cancelling Razorpay subscriptions that a plan change replaced.
 */
async function runTrialCron(request) {
  if (!authorize(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  // Replaced Razorpay subscriptions whose cancellation failed earlier.
  await retryQueuedCancellations(100);

  const trialPkg = await Package.findOne({ slug: "trial" }).select("_id").lean();
  if (!trialPkg) {
    return NextResponse.json({ ok: true, skipped: true, reason: "No trial package" });
  }

  const now = new Date();
  const trialExpiringDays = await getTrialExpiringDays();
  const expiringUntil = new Date(now.getTime() + trialExpiringDays * 24 * 60 * 60 * 1000);

  const summary = {
    expiringEmailed: 0,
    expiredEmailed: 0,
    unpublished: 0,
    errors: [],
  };

  // ── Trial ending soon ────────────────────────────────────────────────────
  const expiringUsers = await User.find({
    packageId: trialPkg._id,
    trialEndsAt: { $gt: now, $lte: expiringUntil },
    "trialEmails.expiringSentAt": null,
    email: { $exists: true, $ne: "" },
    isActive: { $ne: false },
  })
    .select("email name trialEndsAt")
    .limit(200)
    .lean();

  for (const u of expiringUsers) {
    try {
      const daysLeft = Math.max(
        1,
        Math.ceil((new Date(u.trialEndsAt).getTime() - now.getTime()) / (24 * 60 * 60 * 1000)),
      );
      await sendTrialExpiringEmail({
        to: u.email,
        name: u.name,
        daysLeft,
        trialEndsAt: u.trialEndsAt,
      });
      await User.updateOne(
        { _id: u._id },
        { $set: { "trialEmails.expiringSentAt": now } },
      );
      summary.expiringEmailed += 1;
    } catch (err) {
      summary.errors.push({ userId: String(u._id), stage: "expiring", message: err?.message });
    }
  }

  // ── Trial expired ────────────────────────────────────────────────────────
  const expiredUsers = await User.find({
    packageId: trialPkg._id,
    trialEndsAt: { $lte: now },
    "trialEmails.expiredSentAt": null,
    email: { $exists: true, $ne: "" },
    isActive: { $ne: false },
  })
    .select("email name")
    .limit(200)
    .lean();

  for (const u of expiredUsers) {
    try {
      // They may have paid since the list was loaded.
      const stillExpired = await User.exists({
        _id: u._id,
        packageId: trialPkg._id,
        trialEndsAt: { $lte: now },
      });
      if (!stillExpired) continue;

      // Unpublish before emailing: expiredSentAt stops retries, so a failure in
      // between would otherwise leave the site live for good.
      const live = await Portfolio.find({
        userId: u._id,
        status: "published",
        deletedAt: null,
      })
        .select("_id")
        .lean();

      if (live.length) {
        const ids = live.map((p) => p._id);
        await Portfolio.updateMany(
          { _id: { $in: ids } },
          { $set: { status: "archived" } },
        );
        summary.unpublished += live.length;

        const domains = await Domain.find({
          portfolioId: { $in: ids },
          type: "subdomain",
        })
          .select("slug domain")
          .lean();
        try {
          invalidatePortfolioCache(
            domains.flatMap((d) => [d.slug, d.domain].filter(Boolean)),
          );
        } catch {
          /* ignore cache miss */
        }
      }

      await sendTrialExpiredEmail({ to: u.email, name: u.name });
      await User.updateOne(
        { _id: u._id },
        { $set: { "trialEmails.expiredSentAt": now } },
      );
      summary.expiredEmailed += 1;
    } catch (err) {
      summary.errors.push({ userId: String(u._id), stage: "expired", message: err?.message });
    }
  }

  return NextResponse.json({ ok: true, ...summary, at: now.toISOString() });
}

export async function GET(request) {
  return runTrialCron(request);
}

export async function POST(request) {
  return runTrialCron(request);
}
