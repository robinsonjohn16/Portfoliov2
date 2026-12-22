import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return token?.id || null;
}

export async function requireAdmin(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.id) return { ok: false, status: 401, error: "Unauthorized." };
  // Sessions last 30 days, so read the role from the DB: a demoted or disabled
  // admin must lose access now, not when their token expires.
  await connectDB();
  const user = await User.findById(token.id).select("role isActive").lean();
  if (user?.role !== "admin" || user.isActive === false) return { ok: false, status: 403, error: "Admin only." };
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

export function checkRateLimit(key, max = RATE_LIMIT_MAX, windowMs = RATE_LIMIT_WINDOW_MS) {
  const now = Date.now();
  const entry = _rateLimitStore.get(key);
  if (!entry || now > entry.resetAt) {
    if (_rateLimitStore.size >= RATE_LIMIT_PRUNE_SIZE) {
      for (const [k, e] of _rateLimitStore) if (now > e.resetAt) _rateLimitStore.delete(k);
    }
    _rateLimitStore.set(key, { resetAt: now + windowMs, count: 1 });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count++;
  return true;
}

/**
 * Client IP for rate-limit keys. nginx always overwrites x-real-ip (after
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
