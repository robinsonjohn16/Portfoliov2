import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";

// ─── Auth ────────────────────────────────────────────────────────────────────

/**
 * Sessions last 30 days, so every use is checked against the account: a disabled
 * or deleted account, or a password changed since sign-in, ends the session now.
 * Returns the account ({ role }) or null.
 */
export async function getSessionUser(token) {
  if (!token?.id) return null;
  await connectDB();
  const user = await User.findById(token.id).select("role isActive passwordChangedAt").lean();
  if (!user || user.isActive === false) return null;
  if (user.passwordChangedAt && (token.authAt ?? 0) < user.passwordChangedAt.getTime()) return null;
  return user;
}

export async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return (await getSessionUser(token)) ? token.id : null;
}

export async function requireAdmin(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.id) return { ok: false, status: 401, error: "Unauthorized." };
  // The role comes from the DB, never the token: a demoted admin loses access now.
  const user = await getSessionUser(token);
  if (user?.role !== "admin") return { ok: false, status: 403, error: "Admin only." };
  return { ok: true, userId: token.id };
}

// ─── Response helpers ─────────────────────────────────────────────────────────

export function apiError(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

// ─── Rate limiter (in-process, per user key) ──────────────────────────────────
// Sufficient for single-instance deploys. For multi-instance, swap store for Redis.

const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const RATE_LIMIT_MAX = 30;           // requests per window

const RATE_LIMIT_PRUNE_SIZE = 5_000;  // sweep expired keys past this size

const _rateLimitStore = new Map();
let _nextPrune = 0;

export function checkRateLimit(key, max = RATE_LIMIT_MAX, windowMs = RATE_LIMIT_WINDOW_MS) {
  const now = Date.now();
  const entry = _rateLimitStore.get(key);
  if (!entry || now > entry.resetAt) {
    // At most one sweep a second, or a flood of new keys makes every request scan them all.
    if (_rateLimitStore.size >= RATE_LIMIT_PRUNE_SIZE && now >= _nextPrune) {
      _nextPrune = now + 1000;
      for (const [k, e] of _rateLimitStore) if (now > e.resetAt) _rateLimitStore.delete(k);
    }
    _rateLimitStore.set(key, { resetAt: now + windowMs, count: 1 });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count++;
  return true;
}

/** One IPv6 customer holds a whole /64, so count that block as one client. */
function ipv6Block(ip) {
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) return mapped[1];
  const [head, tail] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const zeros = tail === undefined ? [] : Array(Math.max(0, 8 - left.length - right.length)).fill("0");
  return `${[...left, ...zeros, ...right].slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

/** Client address for rate-limit keys. */
export function getRateLimitIp(headers) {
  const ip = getClientIp(headers);
  return ip.includes(":") ? ipv6Block(ip) : ip;
}

/** One mailbox and nothing else: no lists, groups, quotes or "Name <address>". */
export function isPlainEmail(value) {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@,;:<>()[\]\\"]+@[^\s@,;:<>()[\]\\"]+\.[^\s@,;:<>()[\]\\"]+$/.test(value)
  );
}

/**
 * Client IP. nginx always overwrites x-real-ip (after
 * resolving Cloudflare); the other headers can be sent by a client that reaches
 * the server directly, so they are only fallbacks.
 * Accepts a Headers object or NextAuth's plain header map.
 */
export function getClientIp(headers) {
  const get = (name) =>
    (typeof headers?.get === "function" ? headers.get(name) : headers?.[name]) || "";
  return (
    get("x-real-ip").trim() ||
    get("cf-connecting-ip").trim() ||
    get("x-forwarded-for").split(",")[0].trim() ||
    "unknown"
  );
}
