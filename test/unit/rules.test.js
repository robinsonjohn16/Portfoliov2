/** The rules that decide money, access and addresses, checked without a database. */
import { describe, expect, it } from "vitest";
import { PERIODS, PERIOD_LABELS, PLAN_PRICES, formatAmount, hasActiveAccess, hasBoughtPlan, periodEndDate, periodSavingsPercent } from "@/lib/plans";
import { evaluatePublishAccess } from "@/lib/trial";
import { normalizeSlug } from "@/lib/slug-helpers";
import { extractSubdomain } from "@/proxy";

const DAY = 24 * 60 * 60 * 1000;
const ago = (days) => new Date(Date.now() - days * DAY);
const ahead = (days) => new Date(Date.now() + days * DAY);
const trial = { slug: "trial", isTrial: true };
const paid = { slug: "paid", isTrial: false };

describe("prices", () => {
  it("are the agreed amounts. A price change must be made here too, on purpose", () => {
    expect(PLAN_PRICES).toEqual({ "1m": 14900, "3m": 34900, "6m": 59900, "12m": 99900 });
    expect(Object.keys(PLAN_PRICES)).toEqual(PERIODS);
  });
  it("show as rupees, and longer plans save more", () => {
    expect(formatAmount(14900)).toBe("₹149.00");
    expect(PERIODS.map(periodSavingsPercent)).toEqual([0, 22, 33, 44]);
  });
  it("buy the number of months on the label", () => {
    expect(PERIODS.map((p) => PERIOD_LABELS[p])).toEqual(["1 month", "3 months", "6 months", "12 months"]);
    const from = new Date("2026-01-15T10:00:00Z");
    expect(PERIODS.map((p) => periodEndDate(p, from).toISOString().slice(0, 10))).toEqual(["2026-02-15", "2026-04-15", "2026-07-15", "2027-01-15"]);
    expect(from.toISOString()).toBe("2026-01-15T10:00:00.000Z");
  });
});

describe("whether a customer's site is live", () => {
  it("follows the trial date", () => {
    expect(hasActiveAccess({ package: trial, trialEndsAt: ahead(1) })).toBe(true);
    expect(hasActiveAccess({ package: trial, trialEndsAt: ago(1) })).toBe(false);
    expect(evaluatePublishAccess({ trialEndsAt: ahead(1) }, trial).code).toBe("TRIAL");
    expect(evaluatePublishAccess({ trialEndsAt: ago(1) }, trial)).toMatchObject({ ok: false, code: "TRIAL_EXPIRED" });
    expect(evaluatePublishAccess(null).ok).toBe(false);
  });
  it("stays on for a paying customer", () => {
    const user = { subscription: { status: "active", planId: "pro", currentPeriodEnd: ahead(20) }, payment: { paidAt: ago(10), planId: "pro" }, trialEndsAt: ahead(20) };
    expect(hasActiveAccess({ package: paid, ...user })).toBe(true);
    expect(evaluatePublishAccess(user, paid).ok).toBe(true);
  });
  it("counts a plan that was really bought, and nothing less", () => {
    const active = { status: "active", planId: "pro", currentPeriodEnd: ahead(20) };
    const payment = { paidAt: ago(10), planId: "pro" };
    expect(hasBoughtPlan({ subscription: active })).toBe(true);
    expect(hasBoughtPlan({ subscription: { ...active, status: "cancelled", cancelAtPeriodEnd: true } })).toBe(true);
    expect(hasBoughtPlan({ payment })).toBe(true);
    expect(hasBoughtPlan({ package: paid })).toBe(true);
    for (const none of [
      undefined,
      {},
      { package: trial, subscription: active, payment },
      { package: { slug: "odd" } },
      { subscription: { status: "active" } },
      { subscription: { ...active, status: "cancelled" } },
      { subscription: { ...active, status: "created" } },
      { subscription: { cancelAtPeriodEnd: true, planId: "pro" } },
      { payment: { planId: "pro" } },
      { payment: { paidAt: ago(1) } },
    ]) expect(hasBoughtPlan(none), JSON.stringify(none)).toBe(false);
  });
  it("needs a plan or a running trial, except for accounts older than plans", () => {
    expect(hasActiveAccess({ package: trial })).toBe(false);
    expect(hasActiveAccess({ package: trial, trialEndsAt: "not a date" })).toBe(false);
    expect(hasActiveAccess({ trialEndsAt: ago(1) })).toBe(false);
    expect(hasActiveAccess()).toBe(true);
  });
});

describe("site addresses", () => {
  it("are cleaned up, and reserved or impossible names are refused", () => {
    expect(normalizeSlug("  Jane Doe ")).toBe("janedoe");
    expect(normalizeSlug("jane-doe_1!")).toBe("jane-doe1");
    for (const bad of ["", null, 5, "-jane", "jane-", "a".repeat(64), "admin", "API", "www", "dashboard", "!!!"]) expect(normalizeSlug(bad), String(bad)).toBeNull();
  });
  it("never hand out a name we need ourselves, and allow up to 63 letters", () => {
    const ours = "api admin dashboard auth login logout signup register settings profile account billing pricing templates blog docs help support about contact home index portfolio app www mail email static assets public private null undefined";
    for (const name of ours.split(" ")) expect(normalizeSlug(name), name).toBeNull();
    expect(normalizeSlug("a".repeat(63))).toBe("a".repeat(63));
  });
  it("are read from the host name, and look-alike hosts are not ours", () => {
    expect(extractSubdomain("jane.localhost:3000")).toBe("jane");
    for (const host of ["localhost:3000", "janelocalhost", "jane.example.com", "localhost.example.com"]) expect(extractSubdomain(host), host).toBeNull();
  });
});
