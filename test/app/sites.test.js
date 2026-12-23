/** Which address shows which site, and what a visitor may see there. */
import { beforeAll, describe, expect, it } from "vitest";
import { HOST, appEnv } from "../support/env.mjs";
import { DAY, connect, mailTo, makeSite, makeUser, signedIn, tag, until, visitor } from "../support/world.mjs";
import { Template } from "../../src/models/template.model.js";
import { Portfolio } from "../../src/models/portfolio.model.js";
import { Domain } from "../../src/models/domain.model.js";
import { User } from "../../src/models/user.model.js";

const open = (host, path = "/", by = visitor()) => by.request("GET", path, undefined, { host });

/** Says which address went wrong, and never prints the page itself. */
function shows(res, text, where, yes = true) {
  if (res.text.includes(text) === yes) return;
  const title = res.text.match(/<title>([^<]*)/)?.[1] ?? "none";
  throw new Error(`${where} should ${yes ? "" : "not "}show "${text}". It answered ${res.status}, page title: ${title}`);
}

describe("sites", () => {
  let templateId;
  const site = (user, slug, fields) => makeSite(user, slug, { templateId, ...fields });
  beforeAll(async () => {
    await connect();
    templateId = (await Template.findOneAndUpdate({ machineName: "elegance" }, { $setOnInsert: { name: "Elegance" } }, { upsert: true, returnDocument: "after" }))._id;
  });

  it("each subdomain opens its own site, on every path", async () => {
    const [a, b] = [`ann-${tag()}`, `bob-${tag()}`];
    const user = await makeUser("two");
    const one = await site(user, a);
    const two = await site(user, b);
    for (const [host, mine, other] of [[one.host, a, b], [two.host, b, a], [one.host.toUpperCase(), a, b]]) {
      for (const path of ["/", "/projects", "/dashboard", "/api/user/me"]) {
        const res = await open(host, path);
        expect(res.status, host + path).toBe(200);
        shows(res, `Person ${mine}`, host + path);
        shows(res, `Person ${other}`, host + path, false);
      }
    }
  });

  // KNOWN FAULT: a customer's own domain does not open yet. Once it is fixed this goes red: then expect 200 and the person's name.
  it("a customer's own domain does not open yet (known fault)", async () => {
    const user = await makeUser("custom");
    const slug = `own-${tag()}`;
    const { portfolio } = await site(user, slug);
    await Domain.create({ domain: `${slug}.example.com`, slug, portfolioId: portfolio._id, userId: user._id, type: "custom", verified: true });
    const res = await open(`${slug}.example.com`);
    expect(res.status).toBe(404);
    shows(res, `Person ${slug}`, "the own domain", false);
  });

  it("unknown, unpublished and deleted sites are not found, and their names do not leak", async () => {
    const user = await makeUser("hidden");
    const draft = await site(user, `draft-${tag()}`, { status: "draft" });
    const gone = await site(user, `gone-${tag()}`, { deletedAt: new Date() });
    for (const host of [`nobody-${tag()}.${HOST}`, `nobody-${tag()}.example.com`, draft.host, gone.host]) {
      const res = await open(host);
      expect(res.status, host).toBe(404);
      shows(res, "Person ", host, false);
    }
  });

  it("only the owner can preview an unpublished site", async () => {
    const [owner, other] = [await makeUser("previewer"), await makeUser("nosy")];
    const slug = `preview-${tag()}`;
    await site(owner, slug, { status: "draft" });
    const path = `/portfolio/${slug}?__preview=1`;
    shows(await open(HOST, path, await signedIn(owner)), `Person ${slug}`, "the owner's preview");
    for (const by of [visitor(), await signedIn(other)]) shows(await open(HOST, path, by), `Person ${slug}`, "a stranger's preview", false);
  });

  it("a site goes offline when the trial ends, and says so", async () => {
    const user = await makeUser("late", { trialEndsAt: new Date(Date.now() - DAY) });
    const { host } = await site(user, `late-${tag()}`, { projects: [{ title: "Hidden work" }] });
    const res = await open(host);
    shows(res, "Subscription needed", "an expired site");
    shows(res, "Hidden work", "an expired site", false);
  });

  it("the page does not carry private data to visitors", async () => {
    const user = await makeUser("private");
    const { host } = await site(user, `private-${tag()}`, { resume: { mode: "none", uploadUrl: "/uploads/secret-cv.pdf" } });
    const res = await open(host);
    shows(res, "Person private", host);
    for (const secret of [String(user._id), user.email, "secret-cv.pdf"]) shows(res, secret, host, false);
  });

  it("the main site sends /portfolio links to the subdomain, and the dashboard needs a sign-in", async () => {
    expect((await open(HOST, "/portfolio/jane")).location).toBe(`http://jane.${HOST}/`);
    for (const path of ["/dashboard", "/dashboard/billing", "/dashboard/admin"]) {
      const res = await open(HOST, path);
      expect(res.status, path).toBe(307);
      expect(res.location, path).toContain("/login?callbackUrl=");
    }
    expect((await open(HOST, "/dashboard", await signedIn(await makeUser("member")))).status).toBe(200);
  });

  it("nobody can take an address that is in use, reserved or ours", async () => {
    const [holder, taker] = [await makeUser("holder"), await makeUser("taker")];
    const taken = `taken-${tag()}`;
    await site(holder, taken);
    const mine = await site(taker, `mine-${tag()}`);
    const browser = await signedIn(taker);
    const rename = (slug) => browser.request("PATCH", `/api/portfolios/${mine.portfolio._id}`, { slug });
    expect((await rename(taken)).status).toBe(409);
    expect((await rename("admin")).status).toBe(400);
    for (const domain of [`${taken}.${HOST.split(":")[0]}`, "portfolify.test", "x.portfolify.test"])
      expect((await browser.request("POST", "/api/domains", { domain, portfolioId: String(mine.portfolio._id) })).status, domain).toBe(400);
    const fresh = `fresh-${tag()}`;
    expect((await rename(fresh)).status).toBe(200);
    shows(await open(`${fresh}.${HOST}`), "Person mine", "the renamed site");
    expect((await open(mine.host)).status).toBe(404);
  });

  it("the daily job warns before a trial ends, then takes the site offline once", async () => {
    const soon = await makeUser("soon", { trialEndsAt: new Date(Date.now() + DAY) });
    const ended = await makeUser("ended", { trialEndsAt: new Date(Date.now() - DAY) });
    const { portfolio } = await site(ended, `ended-${tag()}`);
    const run = () => visitor().request("GET", "/api/cron/trial-emails", undefined, { headers: { authorization: `Bearer ${appEnv.CRON_SECRET}` } });
    for (const _ of [1, 2]) expect((await run()).json).toMatchObject({ ok: true, errors: [] });
    for (const user of [soon, ended]) expect(await mailTo(user.email), user.email).toHaveLength(1);
    expect((await Portfolio.findById(portfolio._id).lean()).status).toBe("archived");
  });

  it("a message sent from a site reaches its owner's inbox, and only a switched-on form accepts it", async () => {
    const user = await makeUser("contact");
    const fields = [{ id: "name", type: "text", label: "Name", required: true }];
    const on = await site(user, `form-${tag()}`, { contactForm: { isEnabled: true, fields } });
    const off = await site(user, `formoff-${tag()}`, { contactForm: { isEnabled: false, fields } });
    const post = (s, name) => {
      const form = new FormData();
      form.set("name", name);
      return visitor().request("POST", `/api/portfolios/${s.portfolio._id}/contact-form/submissions`, form, { host: s.host });
    };
    expect((await post(on, "<b>Zoe</b>")).status).toBe(200);
    expect((await post(on, " ")).status).toBe(400);
    expect((await post(off, "Zoe")).status).toBe(403);
    const inbox = await (await signedIn(user)).request("GET", `/api/portfolios/${on.portfolio._id}/contact-form/submissions`);
    expect(inbox.json).toMatchObject({ total: 1, submissions: [{ data: { name: "<b>Zoe</b>" } }] });
    const [mail] = await until("the owner is emailed", async () => { const m = await mailTo(user.email); return m.length && m; });
    expect(mail.text).toContain("&lt;b&gt;Zoe");
  });
});

describe("signing up and in", () => {
  beforeAll(connect);
  it("needs the emailed code, and too many wrong codes end it", async () => {
    const email = `new-${tag()}@example.test`;
    const v = visitor();
    const password = "Correct-horse-1";
    expect((await v.request("POST", "/api/auth/signup", { email, password: "short" })).status).toBe(400);
    expect((await v.request("POST", "/api/auth/signup", { email, password, role: "admin" })).json).toMatchObject({ status: "pending_verification" });
    expect(await User.findOne({ email }).lean()).toMatchObject({ role: "user", emailVerified: null });
    expect(await v.signIn(email, password)).toBe(false);

    const [mail] = await until("the code arrives", async () => { const m = await mailTo(email); return m.length && m; });
    const code = mail.text.replace(/<style[\s\S]*?<\/style>/g, "").replace(/#[0-9a-f]{6}/gi, "").match(/\b\d{6}\b/)[0];
    const wrong = code === "111111" ? "222222" : "111111";
    expect((await v.request("POST", "/api/auth/verify-email", { email, code: wrong })).status).toBe(400);
    expect((await v.request("POST", "/api/auth/verify-email", { email, code })).status).toBe(200);
    expect(await v.signIn(email, "Wrong-password-1")).toBe(false);
    expect(await v.signIn(email, password)).toBe(true);
    expect((await v.request("GET", "/api/user/me")).json.user).toMatchObject({ email, role: "user", hasPassword: true });
    expect((await v.request("GET", "/api/user/me")).text).not.toContain("$2");

    const other = `guess-${tag()}@example.test`;
    await v.request("POST", "/api/auth/signup", { email: other, password });
    const [m2] = await until("the second code arrives", async () => { const m = await mailTo(other); return m.length && m; });
    const right = m2.text.replace(/#[0-9a-f]{6}/gi, "").match(/\b\d{6}\b/)[0];
    // All at once, so a race cannot win extra guesses.
    await Promise.all(Array.from({ length: 8 }, (_, i) => v.request("POST", "/api/auth/verify-email", { email: other, code: right === `90000${i}` ? "800000" : `90000${i}` })));
    expect((await v.request("POST", "/api/auth/verify-email", { email: other, code: right })).status).not.toBe(200);
  });

  it("a disabled account cannot sign in", async () => {
    const user = await makeUser("off", { isActive: false });
    expect(await visitor().signIn(user.email)).toBe(false);
  });
});
