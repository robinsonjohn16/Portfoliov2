/**
 * Who can reach what. Every API route is found in the source and tried for real, so a new route is covered the day it is written:
 *  - without signing in, every route refuses, except the short PUBLIC list
 *  - admin routes refuse an ordinary customer
 *  - another customer, using this customer's real ids, is refused and changes nothing
 */
import mongoose from "mongoose";
import { beforeAll, describe, expect, it } from "vitest";
import { note } from "../support/note.mjs";
import { findRoutes } from "../support/routes.mjs";
import { DAY, NO_ID, connect, makeSite, makeUser, signedIn, tag, visitor } from "../support/world.mjs";
import { User } from "../../src/models/user.model.js";
import { Domain } from "../../src/models/domain.model.js";
import { Invoice } from "../../src/models/invoice.model.js";
import { ContactSubmission } from "../../src/models/contact-submission.model.js";
import { PortfolioDeleteToken } from "../../src/models/portfolio-delete-token.model.js";
import { createHash } from "node:crypto";

/** Meant to work without signing in. The value is what an empty request gets. */
const PUBLIC = {
  "POST /api/auth/signup": 400,
  "POST /api/auth/login": 400,
  "POST /api/auth/verify-email": 400,
  "POST /api/auth/resend-verification": 400,
  "POST /api/webhooks/razorpay": 400, // carries its own signature, see payments.test.js
  "POST /api/parse-resume": 400,
  "POST /api/support/enquiry": 400,
  "POST /api/analytics/collect": 400,
  "GET /api/templates": 200,
  "GET /api/pricing": 200,
  "GET /api/stats/creators": 200,
  "POST /api/portfolios/[id]/contact-form/submissions": 404,
};
/** All but NextAuth's own route, which every test that signs in goes through. */
const routes = findRoutes().filter((r) => r.url !== "/api/auth/[...nextauth]");
const isAdmin = (r) => r.url.startsWith("/api/admin/");
/** Fails with one plain line per fault, so the route is the first thing a person reads. */
const noFaults = (rows) => {
  const faults = rows.filter(Boolean);
  if (faults.length) throw new Error(faults.join("\n"));
};

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const upload = (type = "image/png", bytes = PNG, name = "a.png") => () => {
  const form = new FormData();
  form.set("file", new Blob([bytes], { type }), name);
  return form;
};

/** Requests that name a record: whose id goes in the address, and a body the app accepts from the owner. */
const NAMED = {
  "GET /api/portfolios/[id]": {},
  "PATCH /api/portfolios/[id]": { body: { title: "Changed" } },
  "GET /api/portfolios/[id]/sections/[section]": {},
  "PATCH /api/portfolios/[id]/sections/[section]": { body: { summary: "Changed" } },
  "GET /api/portfolios/[id]/contact-form": {},
  "PUT /api/portfolios/[id]/contact-form": { body: { isEnabled: true, fields: [{ id: "name", type: "text", label: "Changed" }] } },
  "GET /api/portfolios/[id]/contact-form/submissions": {},
  "PATCH /api/portfolios/[id]/contact-form/submissions/[submissionId]": { body: { isRead: true } },
  "DELETE /api/portfolios/[id]/contact-form/submissions/[submissionId]": {},
  "POST /api/portfolios/[id]/upload-avatar": { body: upload() },
  "POST /api/portfolios/[id]/upload-image": { body: upload() },
  "POST /api/portfolios/[id]/upload-logo": { body: upload() },
  "POST /api/portfolios/[id]/upload-resume": { body: upload("application/pdf", Buffer.from("%PDF-1.4\n%%EOF"), "cv.pdf") },
  "POST /api/portfolios/[id]/request-delete": { body: {} },
  "GET /api/billing/invoices/[id]/download": { id: "invoice" },
  "PATCH /api/domains/[id]": { id: "custom", body: { redirectTo: "" } },
  // The id travels in the body instead of the address.
  "POST /api/domains": { body: (w) => ({ domain: `new-${w.tag}.example.com`, portfolioId: w.portfolio }) },
  "POST /api/portfolios/confirm-delete": { body: (w) => ({ token: w.deleteToken }), last: true },
  "DELETE /api/domains/[id]": { id: "custom", last: true },
  "DELETE /api/portfolios/[id]": { last: true },
};

/** A customer with one of everything that can be asked for by id. */
async function customer(name) {
  const t = tag();
  const user = await makeUser(name);
  const { portfolio } = await makeSite(user, `${name}-${t}`, { contactForm: { isEnabled: true, fields: [{ id: "name", type: "text", label: "Name" }] } });
  const custom = await Domain.create({ domain: `${name}-${t}.example.com`, slug: `${name}-${t}`, portfolioId: portfolio._id, userId: user._id, type: "custom" });
  const invoice = await Invoice.create({ userId: user._id, invoiceNumber: `INV-${t}`, amount: 14900, planId: "pro", period: "1m", paidAt: new Date(), userName: name });
  const message = await ContactSubmission.create({ portfolioId: portfolio._id, data: { name: `private-${t}` } });
  const deleteToken = createHash("sha256").update(t).digest("hex");
  await PortfolioDeleteToken.create({ userId: user._id, portfolioId: portfolio._id, tokenHash: createHash("sha256").update(deleteToken).digest("hex"), expiresAt: new Date(Date.now() + DAY) });
  return { tag: t, user, deleteToken, portfolio: String(portfolio._id), custom: String(custom._id), invoice: String(invoice._id), message: String(message._id), browser: await signedIn(user) };
}

function send(by, key, w) {
  const [method, url] = key.split(" ");
  const { id = "portfolio", body } = NAMED[key];
  const path = url.replace("[id]", w[id]).replace("[section]", "about").replace("[submissionId]", w.message);
  return by.request(method, path, typeof body === "function" ? body(w) : body);
}

/** Every record in the database that belongs to or mentions this customer. */
async function records(w) {
  const out = {};
  for (const { name } of await mongoose.connection.db.listCollections().toArray()) {
    for (const row of await mongoose.connection.db.collection(name).find().toArray()) {
      const text = JSON.stringify(row);
      if (text.includes(String(w.user._id)) || text.includes(w.portfolio)) out[`${name} ${row._id}`] = text;
    }
  }
  return out;
}

describe("access to every API route", () => {
  let owner, stranger;
  beforeAll(async () => {
    await connect();
    [owner, stranger] = [await customer("owner"), await customer("stranger")];
  });

  it("every route is covered, and no list here names a route that is gone", () => {
    note(`${routes.length} routes tried: ${Object.keys(PUBLIC).length} public, ${routes.filter(isAdmin).length} admin, ${Object.keys(NAMED).length} with another customer's id`);
    expect(routes.length).toBeGreaterThanOrEqual(65);
    const keys = new Set(routes.map((r) => r.key));
    noFaults([
      ...routes.filter((r) => r.url.includes("[") && !isAdmin(r) && !(r.key in PUBLIC) && !(r.key in NAMED)).map((r) => `${r.key} takes an id: add it to NAMED in test/app/access.test.js, so it is tried with another customer's id`),
      ...[...Object.keys(PUBLIC), ...Object.keys(NAMED)].filter((k) => !keys.has(k)).map((k) => `${k} no longer exists: remove it from test/app/access.test.js`),
    ]);
  });

  it("refuses everyone who is not signed in", async () => {
    const answers = await Promise.all(routes.map(async (r) => {
      const path = r.url.replace(/\[\w+\]/g, NO_ID);
      const body = r.key.endsWith("/confirm-delete") ? { token: "x".repeat(64) } : {};
      const { status } = await visitor().request(r.method, path, r.method === "GET" ? undefined : body);
      const expected = PUBLIC[r.key] ?? 401;
      return status !== expected && `${r.key} answered ${status} to a visitor, expected ${expected}`;
    }));
    noFaults(answers);
  });

  it("refuses a customer on every admin route", async () => {
    const admin = routes.filter(isAdmin);
    expect(admin.length).toBeGreaterThanOrEqual(15);
    const answers = await Promise.all(admin.map(async (r) => {
      const { status } = await stranger.browser.request(r.method, r.url.replace(/\[\w+\]/g, String(owner.user._id)), r.method === "GET" ? undefined : {});
      return status !== 403 && `${r.key} answered ${status} to an ordinary customer, expected 403`;
    }));
    noFaults(answers);
    expect(await User.findById(owner.user._id).lean()).toMatchObject({ role: "user", aiTokens: 50 });
  });

  it("lets an admin in, and locks them out the moment they are demoted or disabled", async () => {
    for (const change of [{ role: "user" }, { isActive: false }]) {
      const user = await makeUser("admin", { role: "admin" });
      const browser = await signedIn(user);
      expect((await browser.request("GET", "/api/admin/users")).status).toBe(200);
      await User.updateOne({ _id: user._id }, { $set: change });
      expect((await browser.request("GET", "/api/admin/users")).status, JSON.stringify(change)).toBe(403);
    }
  });

  it("another customer gets nothing and changes nothing", async () => {
    const before = await records(owner);
    expect(Object.keys(before).length).toBeGreaterThanOrEqual(7);
    const bad = [];
    for (const key of Object.keys(NAMED)) {
      const { status, text } = await send(stranger.browser, key, owner);
      if (status !== 403 && status !== 404) bad.push(`${key} answered ${status} to another customer, expected 403 or 404: ${text.slice(0, 150)}`);
      if (text.includes(owner.tag)) bad.push(`${key} shows another customer's data`);
    }
    const after = await records(owner);
    for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) {
      if (before[k] !== after[k]) bad.push(`${k} was ${!before[k] ? "added" : !after[k] ? "deleted" : "changed"} by another customer`);
    }
    noFaults(bad);
  });

  it("another customer's id in the body or the query changes nothing and shows nothing", async () => {
    const thief = await customer("thief");
    const ids = { userId: String(owner.user._id), id: String(owner.user._id), portfolioId: owner.portfolio };
    const before = await records(owner);
    const bad = [];
    // Deleting their own account comes last: it ends the thief's login.
    const signedInRoutes = routes.filter((r) => !isAdmin(r) && !(r.key in PUBLIC) && !r.url.includes("[")).sort((a, b) => a.url.includes("delete-account") - b.url.includes("delete-account"));
    expect(signedInRoutes.length).toBeGreaterThanOrEqual(10);
    for (const r of signedInRoutes) {
      const { text } = await thief.browser.request(r.method, `${r.url}?${new URLSearchParams(ids)}`, r.method === "GET" ? undefined : ids);
      if (text.includes(owner.tag)) bad.push(`${r.key} shows another customer's data`);
    }
    const after = await records(owner);
    for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) if (before[k] !== after[k]) bad.push(`${k} was changed through an id in the body or query`);
    noFaults(bad);
  });

  // Proves the tests above mean something: the very same requests work for the owner.
  it("the owner can do all of it", async () => {
    const bad = [];
    const keys = Object.keys(NAMED);
    for (const key of keys) {
      const who = NAMED[key].last ? await customer("owner2") : owner;
      const { status, text } = await send(who.browser, key, who);
      if (status >= 300) bad.push(`${key} answered ${status} to the owner: ${text.slice(0, 200)}`);
    }
    noFaults(bad);
  });

  it("a customer cannot make themselves admin, paid or verified through their own profile", async () => {
    const extra = { name: "Still me", role: "admin", packageId: NO_ID, aiTokens: 9999, trialEndsAt: "2099-01-01", subscription: { status: "active" }, payment: { paidAt: "2026-01-01" }, emailVerified: "2020-01-01T00:00:00.000Z" };
    const pick = async () => User.findById(stranger.user._id).select("role packageId aiTokens trialEndsAt subscription payment emailVerified").lean();
    const before = await pick();
    expect((await stranger.browser.request("PATCH", "/api/user/me", extra)).status).toBe(200);
    await stranger.browser.request("PATCH", `/api/portfolios/${stranger.portfolio}`, { title: "Mine", userId: String(owner.user._id) });
    expect(await pick()).toEqual(before);
    expect((await stranger.browser.request("GET", `/api/portfolios/${stranger.portfolio}`)).status).toBe(200);
  });

  it("the daily job needs its secret", async () => {
    const v = visitor();
    expect((await v.request("GET", "/api/cron/trial-emails", undefined, { headers: { authorization: "Bearer wrong" } })).status).toBe(401);
    expect((await v.request("GET", "/api/cron/trial-emails?secret=")).status).toBe(401);
  });
});
