import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Domain } from "@/models/domain.model";
import { getRedis, ANALYTICS_QUEUE_KEY } from "@/lib/redis";
import {
  createVisitorKey,
  isAnalyticsEvent,
  isBotUserAgent,
  sanitizeAnalyticsLabel,
} from "@/lib/analytics-events";

export const dynamic = "force-dynamic";

const WINDOW_MS = 10_000;
const MAX_EVENTS = 20;
const limits = new Map();

function allow(key) {
  const now = Date.now();
  const current = limits.get(key);
  if (!current || now - current.startedAt > WINDOW_MS) {
    limits.set(key, { startedAt: now, count: 1 });
    return true;
  }
  if (current.count >= MAX_EVENTS) return false;
  current.count += 1;
  return true;
}

function requestIp(request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    ""
  );
}

/** Template conversion collector. Page views stay in proxy.js. */
export async function POST(request) {
  try {
    const userAgent = request.headers.get("user-agent") || "";
    if (isBotUserAgent(userAgent)) return new NextResponse(null, { status: 204 });

    const body = await request.json().catch(() => null);
    const event = String(body?.event || "");
    const portfolioId = String(body?.portfolioId || "");
    if (!portfolioId || event === "page_view" || !isAnalyticsEvent(event)) {
      return NextResponse.json({ error: "Invalid analytics event." }, { status: 400 });
    }

    const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
    await connectDB();
    const domain = await Domain.findOne({
      portfolioId,
      $or: [{ domain: host }, { slug: host.split(".")[0] }],
    })
      .select("_id")
      .lean();
    if (!domain) return NextResponse.json({ error: "Invalid portfolio host." }, { status: 403 });

    const visitorKey = await createVisitorKey(requestIp(request), userAgent);
    if (!allow(`${portfolioId}:${visitorKey}`)) {
      return NextResponse.json({ error: "Too many events." }, { status: 429 });
    }

    const redis = getRedis();
    if (!redis) return new NextResponse(null, { status: 204 });

    await redis.rpush(
      ANALYTICS_QUEUE_KEY,
      JSON.stringify({
        event,
        portfolioId,
        host,
        path: sanitizeAnalyticsLabel(body?.path || "/", 240) || "/",
        label: sanitizeAnalyticsLabel(body?.label),
        visitorKey,
        userAgent: userAgent.slice(0, 256),
        cf_country: (request.headers.get("cf-ipcountry") || "").slice(0, 4),
        ts: Date.now(),
      })
    );

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[POST /api/analytics/collect]", error);
    return new NextResponse(null, { status: 204 });
  }
}
