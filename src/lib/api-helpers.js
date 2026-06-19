import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function getAuthenticatedUserId(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  return token?.id || null;
}

export async function requireAdmin(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.id) return { ok: false, status: 401, error: "Unauthorized." };
  if (token.role !== "admin") return { ok: false, status: 403, error: "Admin only." };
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

const _rateLimitStore = new Map();

export function checkRateLimit(key) {
  const now = Date.now();
  const entry = _rateLimitStore.get(key);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    _rateLimitStore.set(key, { windowStart: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) return false;
  entry.count++;
  return true;
}
