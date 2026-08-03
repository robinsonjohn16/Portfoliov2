/**
 * Creates the 4 Razorpay subscription plans (1/3/6/12 months) via API,
 * from the same src/lib/plans.js prices the app checks out against.
 * Run with:  node --env-file=.env.local scripts/create-razorpay-plans.mjs
 *
 * Skips any period whose RAZORPAY_PLAN_<X> env var is already set, so it's
 * safe to re-run after partially filling in .env.local.
 */
import Razorpay from "razorpay";
import { PERIODS, PERIOD_MONTHS, PERIOD_LABELS, PLAN_PRICES, PLAN_NAME } from "../src/lib/plans.js";

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.error("❌  RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET not set — check .env.local");
  process.exit(1);
}

const ENV_VAR = { "1m": "RAZORPAY_PLAN_1M", "3m": "RAZORPAY_PLAN_3M", "6m": "RAZORPAY_PLAN_6M", "12m": "RAZORPAY_PLAN_12M" };

const rzp = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const results = {};

for (const period of PERIODS) {
  const envVar = ENV_VAR[period];
  if (process.env[envVar]) {
    console.log(`⏭️   ${envVar} already set (${process.env[envVar]}) — skipping`);
    results[period] = process.env[envVar];
    continue;
  }

  const plan = await rzp.plans.create({
    period: "monthly",
    interval: PERIOD_MONTHS[period],
    item: {
      name: `${PLAN_NAME} — ${PERIOD_LABELS[period]}`,
      amount: PLAN_PRICES[period],
      currency: "INR",
    },
  });

  results[period] = plan.id;
  console.log(`✅  ${PERIOD_LABELS[period]}: ${plan.id}  (₹${PLAN_PRICES[period] / 100} every ${PERIOD_MONTHS[period]}mo)`);
}

console.log("\nPaste into .env.local:\n");
for (const period of PERIODS) {
  console.log(`${ENV_VAR[period]}=${results[period]}`);
}
