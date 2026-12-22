/** Money. A stand-in plays Razorpay; signatures, prices and access are the app's own. */
import { createHmac } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { FAKES, appEnv } from "../support/env.mjs";
import { DAY, connect, mailTo, makeUser, signedIn, tag, until, visitor } from "../support/world.mjs";
import { User } from "../../src/models/user.model.js";
import { Invoice } from "@/models/invoice.model";
import { createPaidInvoice } from "@/lib/payment-fulfilment";

const now = () => Math.floor(Date.now() / 1000);
const hmac = (text, secret) => createHmac("sha256", secret).update(text).digest("hex");
const razorpay = {
  put: (entity) => fetch(`${FAKES}/razorpay`, { method: "POST", body: JSON.stringify(entity) }).then((r) => r.json()),
  get: (id) => fetch(`${FAKES}/razorpay?id=${id}`).then((r) => r.json()),
};
const load = (user) => User.findById(user._id).populate("packageId").lean();
const invoices = (user) => Invoice.find({ userId: user._id }).lean();
/** Days from now until access ends, rounded. */
const daysLeft = (u) => Math.round((u.trialEndsAt - Date.now()) / DAY);

function webhook(event, payload, { secret = appEnv.RAZORPAY_WEBHOOK_SECRET, signature } = {}) {
  const body = JSON.stringify({ event, payload: Object.fromEntries(Object.entries(payload).map(([k, entity]) => [k, { entity }])) });
  return visitor().request("POST", "/api/webhooks/razorpay", body, { headers: { "x-razorpay-signature": signature ?? hmac(body, secret) } });
}

/** An order made by our server, and Razorpay's record of the payment for it. */
async function order(user, period, amount, { paid = "captured", at = now(), notes } = {}) {
  const t = tag();
  const o = await razorpay.put({ id: `order_${t}`, amount, notes: { userId: String(user._id), period } });
  const p = await razorpay.put({ id: `pay_${t}`, order_id: o.id, amount, currency: "INR", status: paid, created_at: at, notes });
  return { o, p };
}
async function subscription(user, period, days, at = now()) {
  const t = tag();
  const s = await razorpay.put({ id: `sub_${t}`, status: "active", created_at: at, current_end: now() + days * 86400, notes: { userId: String(user._id), period } });
  const p = await razorpay.put({ id: `pay_${t}`, order_id: `order_x${t}`, amount: 14900, currency: "INR", status: "captured", created_at: at });
  return { s, p };
}
const verify = (browser, { o, s, p }, signature, claim = {}) =>
  browser.request("POST", "/api/payments/razorpay/verify", {
    ...claim,
    razorpay_payment_id: p.id,
    ...(s ? { razorpay_subscription_id: s.id } : { razorpay_order_id: o.id }),
    razorpay_signature: signature ?? hmac(s ? `${p.id}|${s.id}` : `${o.id}|${p.id}`, appEnv.RAZORPAY_KEY_SECRET),
  });

describe("payments", () => {
  beforeAll(connect);

  it("checkout asks for the agreed price, whatever the browser sends", async () => {
    const browser = await signedIn(await makeUser("buyer"));
    const res = await browser.request("POST", "/api/payments/razorpay/create-order", { period: "12m", amount: 1 });
    expect(res.json).toMatchObject({ amount: 99900, currency: "INR", period: "12m" });
    expect(await razorpay.get(res.json.orderId)).toMatchObject({ amount: 99900, notes: { period: "12m" } });
    const sub = await browser.request("POST", "/api/payments/razorpay/create-subscription", { period: "3m" });
    expect(await razorpay.get(sub.json.subscriptionId)).toMatchObject({ plan_id: "plan_test_3m" });
    for (const url of ["create-order", "create-subscription"])
      for (const period of ["2m", "constructor", "toString"])
        expect((await browser.request("POST", `/api/payments/razorpay/${url}`, { period })).status, `${url} ${period}`).toBe(400);
  });

  it("refuses payment messages that Razorpay did not sign", async () => {
    const user = await makeUser("forger");
    const { p } = await order(user, "12m", 99900);
    for (const options of [{ secret: "guess" }, { signature: "" }, { signature: "zz" }, { signature: "00".repeat(32) }])
      expect((await webhook("payment.captured", { payment: p }, options)).status, JSON.stringify(options)).toBe(400);
    expect((await load(user)).packageId.slug).toBe("trial");
    expect(await invoices(user)).toHaveLength(0);
  });

  it("a real payment gives the paid plan, one invoice and one email, however often it is repeated", async () => {
    const user = await makeUser("payer");
    const { p } = await order(user, "3m", 34900);
    // Razorpay may deliver the same message several times at once.
    const answers = await Promise.all([1, 2, 3, 4].map(() => webhook("payment.captured", { payment: p })));
    expect(answers.map((r) => r.status)).toEqual([200, 200, 200, 200]);
    const after = await load(user);
    expect(after.packageId.slug).toBe("paid");
    expect(after.subscription).toMatchObject({ status: "active", period: "3m" });
    expect(daysLeft(after)).toBeGreaterThanOrEqual(89);
    expect(daysLeft(after)).toBeLessThanOrEqual(92);
    expect(await invoices(user)).toMatchObject([{ amount: 34900, period: "3m", status: "paid" }]);
    await until("the receipt arrives", async () => (await mailTo(user.email)).length);
    expect((await verify(await signedIn(user), { o: { id: p.order_id }, p })).status).toBe(200);
    expect(await invoices(user)).toHaveLength(1);
    expect((await load(user)).trialEndsAt).toEqual(after.trialEndsAt);
    expect(await mailTo(user.email)).toHaveLength(1);
  });

  it("the database itself refuses a second invoice when two messages race", async () => {
    const user = await makeUser("racer");
    const paymentId = `pay_${tag()}`;
    const made = await Promise.all(Array.from({ length: 10 }, () => createPaidInvoice({ userId: user._id, user, period: "1m", paymentId, amount: 14900 })));
    expect(made.filter(Boolean)).toHaveLength(1);
    expect(await invoices(user)).toHaveLength(1);
  });

  it("the plan comes from our order, not from what the browser wrote on the payment", async () => {
    const user = await makeUser("cheat");
    const { p } = await order(user, "1m", 14900, { notes: { userId: String(user._id), period: "12m" } });
    expect((await webhook("payment.captured", { payment: p })).status).toBe(200);
    const after = await load(user);
    expect(after.subscription.period).toBe("1m");
    expect(daysLeft(after)).toBeLessThanOrEqual(31);
  });

  it("returning from checkout gives the plan that was ordered, whatever the browser claims, and only once", async () => {
    const user = await makeUser("returner");
    const paid = await order(user, "1m", 14900, { notes: { period: "12m" } });
    const browser = await signedIn(user);
    const claim = { period: "12m", amount: 99900, planId: "other" };
    expect((await verify(browser, paid, undefined, claim)).json).toMatchObject({ success: true, period: "1m" });
    const after = await load(user);
    expect(after.packageId.slug).toBe("paid");
    expect(after.subscription.period).toBe("1m");
    expect(daysLeft(after)).toBeLessThanOrEqual(31);
    expect(daysLeft(after)).toBeGreaterThanOrEqual(28);
    expect((await webhook("payment.captured", { payment: paid.p })).status).toBe(200);
    expect((await verify(browser, paid, undefined, claim)).status).toBe(200);
    expect((await load(user)).trialEndsAt).toEqual(after.trialEndsAt);
    expect(await invoices(user)).toMatchObject([{ amount: 14900, period: "1m", status: "paid" }]);
  });

  it("an old one-time payment arriving late does not shorten a newer, longer plan", async () => {
    const user = await makeUser("longer");
    await webhook("payment.captured", { payment: (await order(user, "12m", 99900)).p });
    const { trialEndsAt } = await load(user);
    expect((await webhook("payment.captured", { payment: (await order(user, "1m", 14900, { at: now() - 40 * 86400 })).p })).status).toBe(200);
    expect((await load(user)).trialEndsAt.getTime()).toBeGreaterThanOrEqual(trialEndsAt.getTime());
  });

  it("checkout refuses a wrong signature, someone else's payment and a failed payment", async () => {
    const [buyer, thief] = [await makeUser("buyer"), await makeUser("thief")];
    const paid = await order(buyer, "12m", 99900);
    const browser = await signedIn(thief);
    expect((await verify(browser, paid, "00".repeat(32))).status).toBe(400);
    expect((await verify(browser, paid)).status).toBe(403);
    expect((await verify(browser, await order(thief, "1m", 14900, { paid: "failed" }))).status).toBe(400);
    for (const user of [buyer, thief]) {
      expect((await load(user)).packageId.slug).toBe("trial");
      expect(await invoices(user)).toHaveLength(0);
    }
  });

  it("a renewal extends access, and an old message arriving late never shortens it", async () => {
    const user = await makeUser("renewer");
    const first = await subscription(user, "1m", 30, now() - 40 * 86400);
    expect((await webhook("subscription.charged", { subscription: first.s, payment: first.p })).status).toBe(200);
    expect(daysLeft(await load(user))).toBe(30);
    const renewal = { s: { ...first.s, current_end: now() + 60 * 86400 }, p: { ...first.p, id: `pay_${tag()}` } };
    expect((await webhook("subscription.charged", { subscription: renewal.s, payment: renewal.p })).status).toBe(200);
    expect(daysLeft(await load(user))).toBe(60);
    expect((await webhook("subscription.activated", { subscription: first.s })).status).toBe(200);
    expect(daysLeft(await load(user))).toBe(60);
    expect(await invoices(user)).toHaveLength(2);
  });

  it("changing plan stops the old subscription, so nobody pays twice", async () => {
    const user = await makeUser("switcher");
    const old = await subscription(user, "1m", 30, now() - 1000);
    await webhook("subscription.charged", { subscription: old.s, payment: old.p });
    const next = await subscription(user, "12m", 365);
    expect((await verify(await signedIn(user), next)).status).toBe(200);
    expect((await razorpay.get(old.s.id)).status).toBe("cancelled");
    expect((await razorpay.get(next.s.id)).status).toBe("active");
    expect(await load(user)).toMatchObject({ subscription: { razorpaySubscriptionId: next.s.id, period: "12m", status: "active" } });
    // Razorpay then confirms the old one ended. The new plan must survive that.
    await webhook("subscription.cancelled", { subscription: old.s });
    expect((await load(user)).subscription.status).toBe("active");
  });

  it("cancelling is only confirmed once Razorpay stopped charging, and keeps the paid time", async () => {
    const user = await makeUser("leaver");
    const { s, p } = await subscription(user, "1m", 30);
    await webhook("subscription.charged", { subscription: s, payment: p });
    const browser = await signedIn(user);
    await razorpay.put({ ...s, broken: true });
    expect((await browser.request("DELETE", "/api/billing/subscription")).status).toBe(502);
    expect((await browser.request("DELETE", "/api/user/me/delete-account")).status).toBe(502);
    expect((await load(user)).subscription.status).toBe("active");
    await razorpay.put(s);
    expect((await browser.request("DELETE", "/api/billing/subscription")).status).toBe(200);
    expect((await razorpay.get(s.id)).status).toBe("cancelled");
    const after = await load(user);
    expect(after.subscription).toMatchObject({ status: "cancelled", cancelAtPeriodEnd: true });
    expect(daysLeft(after)).toBe(30);
  });

  it("a refund is written on the invoice", async () => {
    const user = await makeUser("refund");
    const { p } = await order(user, "1m", 14900);
    await webhook("payment.captured", { payment: p });
    expect((await webhook("refund.processed", { refund: { id: `rfnd_${tag()}`, payment_id: p.id } })).status).toBe(200);
    expect(await invoices(user)).toMatchObject([{ status: "refunded" }]);
  });
});
