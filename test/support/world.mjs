/** Made-up customers and helpers for driving the running app the way a browser does. */
import { randomBytes } from "node:crypto";
import http from "node:http";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { FAKES, HOST, MONGO } from "./env.mjs";
import { User } from "../../src/models/user.model.js";
import { Package } from "../../src/models/package.model.js";
import { Portfolio } from "../../src/models/portfolio.model.js";
import { Domain } from "../../src/models/domain.model.js";

export const PASSWORD = "Tt9!" + randomBytes(9).toString("base64url");
export const NO_ID = "0".repeat(24);
export const DAY = 24 * 60 * 60 * 1000;
export const ROOT = HOST.split(":")[0];
export const tag = () => randomBytes(4).toString("hex");

let hash;
let ips = 0;

export async function connect() {
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(MONGO, { serverSelectionTimeoutMS: 5000 }).catch((e) => {
    throw new Error(`No MongoDB on port 27017 (${e.message}). Start one first, see README.md`);
  });
  await fetch(`http://${HOST}/api/pricing`).catch(() => {
    throw new Error("The test app is not running. Run: npm run test:build && npm run test:start");
  });
  for (const [slug, isTrial] of [["trial", true], ["paid", false]]) {
    await Package.updateOne({ slug }, { $set: { name: slug, slug, isTrial } }, { upsert: true });
  }
}

/**
 * One visitor with their own cookies and address, so the app's rate limits stay on without slowing tests.
 * `host` picks the site they are looking at: the main site, or a customer's subdomain.
 */
export function visitor() {
  const ip = `10.${process.pid % 250}.${Math.floor(++ips / 250)}.${ips % 250}`;
  const cookies = new Map();

  async function request(method, path, body, { host = HOST, headers = {} } = {}) {
    const form = body instanceof FormData;
    const packed = form ? new Response(body) : null;
    const bytes = form ? Buffer.from(await packed.arrayBuffer()) : Buffer.from(body === undefined ? "" : typeof body === "string" ? body : JSON.stringify(body));
    return new Promise((resolve, reject) => {
      const req = http.request(
        {
          host: "localhost",
          port: HOST.split(":")[1],
          method,
          path,
          headers: {
            host,
            "x-real-ip": ip,
            "user-agent": "Mozilla/5.0 (test)",
            cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join("; "),
            ...(form ? { "content-type": packed.headers.get("content-type") } : body !== undefined ? { "content-type": "application/json" } : {}),
            ...(body !== undefined ? { "content-length": bytes.length } : {}),
            ...headers,
          },
        },
        async (res) => {
          const chunks = [];
          for await (const chunk of res) chunks.push(chunk);
          const text = Buffer.concat(chunks).toString("utf8");
          for (const line of res.headers["set-cookie"] ?? []) {
            const [, name, value] = line.match(/^([^=]+)=([^;]*)/);
            cookies.set(name, value);
          }
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode, text, json, location: res.headers.location ?? null });
        }
      );
      req.on("error", reject);
      req.end(bytes);
    });
  }

  async function signIn(email, password = PASSWORD) {
    const { json } = await request("GET", "/api/auth/csrf");
    const res = await request("POST", "/api/auth/callback/credentials", new URLSearchParams({ csrfToken: json.csrfToken, email, password, json: "true" }).toString(), {
      headers: { "content-type": "application/x-www-form-urlencoded" },
    });
    return [...cookies.keys()].some((k) => k.includes("session-token")) && res.status < 400;
  }

  return { request, signIn, cookies };
}

/** A customer straight in the database, on a trial that has 5 days left unless told otherwise. */
export async function makeUser(name, fields = {}) {
  await connect();
  hash ??= await bcrypt.hash(PASSWORD, 4);
  const trial = await Package.findOne({ slug: "trial" }).lean();
  return User.create({
    name,
    email: `${name}-${tag()}@example.test`,
    password: hash,
    emailVerified: new Date(),
    packageId: trial._id,
    trialEndsAt: new Date(Date.now() + 5 * DAY),
    ...fields,
  });
}

export async function makeSite(user, slug, fields = {}) {
  const portfolio = await Portfolio.create({ userId: user._id, title: slug, status: "published", profile: { name: `Person ${slug}` }, ...fields });
  const domain = await Domain.create({ domain: `${slug}.${ROOT}`, slug, portfolioId: portfolio._id, userId: user._id, type: "subdomain", isPrimary: true, verified: true });
  return { portfolio, domain, host: `${slug}.${HOST}` };
}

export async function signedIn(user) {
  const v = visitor();
  if (!(await v.signIn(user.email))) throw new Error(`${user.email} could not sign in`);
  return v;
}

/** Emails the app has sent to one address, oldest first. */
export const mailTo = (email) => fetch(`${FAKES}/mail?to=${encodeURIComponent(email)}`).then((r) => r.json());

export async function until(what, check, ms = 10_000) {
  for (const end = Date.now() + ms; ; await new Promise((ok) => setTimeout(ok, 100))) {
    const found = await check();
    if (found) return found;
    if (Date.now() > end) throw new Error(`Waited ${ms / 1000}s, but this never happened: ${what}`);
  }
}
