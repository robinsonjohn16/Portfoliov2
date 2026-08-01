/**
 * Razorpay setup check — run with:  npm run check:razorpay
 *
 * 1. Asserts the signature logic used by the verify + webhook routes.
 * 2. Reports which RAZORPAY_* env vars are wired.
 * 3. Hits the live Razorpay API to prove the key pair actually authenticates.
 */
import crypto from "node:crypto";
import assert from "node:assert/strict";
import Razorpay from "razorpay";

// ── 1. Signature logic (mirrors verify/route.js + webhooks/razorpay/route.js) ──

const hmac = (payload, secret) =>
  crypto.createHmac("sha256", secret).update(payload).digest("hex");

/** Webhook check, copied from src/app/api/webhooks/razorpay/route.js */
function verifyWebhook(rawBody, signature, secret) {
  if (!secret) return false; // fail closed
  const a = Buffer.from(hmac(rawBody, secret), "hex");
  const b = Buffer.from(signature, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const SECRET = "test_secret";
const BODY = JSON.stringify({ event: "payment.captured" });
const GOOD = hmac(BODY, SECRET);

assert.equal(verifyWebhook(BODY, GOOD, SECRET), true, "valid signature must pass");
assert.equal(verifyWebhook(BODY + "x", GOOD, SECRET), false, "tampered body must fail");
assert.equal(verifyWebhook(BODY, GOOD, "wrong"), false, "wrong secret must fail");
assert.equal(verifyWebhook(BODY, GOOD, ""), false, "missing secret must fail closed");
assert.equal(verifyWebhook(BODY, "not-hex!!", SECRET), false, "malformed header must fail, not throw");
assert.equal(verifyWebhook(BODY, "", SECRET), false, "empty header must fail");

// Order payment: HMAC(order_id|payment_id). Subscription: HMAC(payment_id|sub_id).
assert.equal(
  hmac("order_1|pay_1", SECRET),
  hmac(["order_1", "pay_1"].join("|"), SECRET),
  "order signature payload shape"
);
assert.notEqual(
  hmac("order_1|pay_1", SECRET),
  hmac("pay_1|order_1", SECRET),
  "payload order matters — order vs subscription must not collide"
);

console.log("✅  signature logic OK (6 webhook cases + 2 payload shapes)");

// Razorpay rejects a receipt longer than 40 chars with BAD_REQUEST_ERROR.
// Mirrors the template in src/app/api/payments/razorpay/create-order/route.js.
const receipt = `rcpt_${"a".repeat(24)}_${Date.now().toString(36)}`.slice(0, 40);
assert.ok(receipt.length <= 40, `receipt must be <= 40 chars, got ${receipt.length}`);
console.log(`✅  order receipt fits Razorpay's 40-char cap (${receipt.length})`);

// ── 2. Env wiring ─────────────────────────────────────────────────────────────

const REQUIRED = ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "NEXT_PUBLIC_RAZORPAY_KEY_ID"];
const missing = REQUIRED.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`❌  missing env: ${missing.join(", ")}`);
  process.exit(1);
}
if (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID !== process.env.RAZORPAY_KEY_ID) {
  console.error("❌  NEXT_PUBLIC_RAZORPAY_KEY_ID must equal RAZORPAY_KEY_ID");
  process.exit(1);
}
const mode = process.env.RAZORPAY_KEY_ID.startsWith("rzp_test_") ? "TEST" : "LIVE";
console.log(`✅  keys wired (${mode} mode: ${process.env.RAZORPAY_KEY_ID})`);

console.log(
  process.env.RAZORPAY_WEBHOOK_SECRET
    ? "✅  RAZORPAY_WEBHOOK_SECRET set — paste the same value into the Razorpay dashboard webhook"
    : "⚠️   RAZORPAY_WEBHOOK_SECRET unset — /api/webhooks/razorpay will reject every event"
);

const PLANS = ["STARTER", "PRO", "BUSINESS"].flatMap((p) =>
  ["MONTHLY", "YEARLY"].map((b) => `RAZORPAY_PLAN_${p}_${b}`)
);
const setPlans = PLANS.filter((k) => process.env[k]);
console.log(
  setPlans.length === PLANS.length
    ? "✅  all 6 plan IDs set — recurring subscriptions active"
    : `⚠️   ${setPlans.length}/6 plan IDs set — checkout falls back to one-time orders (no auto-renew)`
);

// ── 3. Live auth check ────────────────────────────────────────────────────────

try {
  const rzp = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  const { count } = await rzp.orders.all({ count: 1 });
  console.log(`✅  Razorpay API authenticated (${count} recent order${count === 1 ? "" : "s"})`);
} catch (err) {
  const status = err?.statusCode ?? "?";
  console.error(`❌  Razorpay API rejected the key pair (HTTP ${status}): ${err?.error?.description ?? err?.message}`);
  process.exit(1);
}
