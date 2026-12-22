/**
 * Analytics worker: consumes Redis queue, writes raw events + aggregated daily stats to MongoDB.
 * Run: node --env-file=.env.local scripts/analytics-worker.mjs
 * Or: npm run worker:analytics (add script to package.json)
 *
 * Requires: MONGODB_URI, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
 */

import { Redis } from "@upstash/redis";
import mongoose from "mongoose";
import connectDB from "../src/lib/db.js";
import { Domain } from "../src/models/domain.model.js";
import { AnalyticsEvent } from "../src/models/analytics-event.model.js";
import { AnalyticsDaily } from "../src/models/analytics-daily.model.js";

const ANALYTICS_QUEUE_KEY = "analytics:events";
const BATCH_SIZE = 50;
const POLL_MS = 1500;
const EVENTS = new Set([
  "page_view",
  "contact_click",
  "resume_download",
  "project_click",
  "service_click",
  "form_submit",
]);

function getRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function detectDevice(userAgent) {
  if (!userAgent) return "desktop";
  const ua = userAgent.toLowerCase();
  if (/mobile|iphone|ipod|android(?!.*tablet)|windows phone|blackberry|opera mini|silk/.test(ua)) return "mobile";
  if (/tablet|ipad|android|kindle|playbook|silk/.test(ua)) return "tablet";
  return "desktop";
}

function detectBrowser(userAgent) {
  if (!userAgent) return "Other";
  if (/edg\//i.test(userAgent))     return "Edge";
  if (/opr\/|opera/i.test(userAgent)) return "Opera";
  if (/chrome\/(?!.*chromium)/i.test(userAgent) && !/edg\//i.test(userAgent)) return "Chrome";
  if (/firefox\//i.test(userAgent)) return "Firefox";
  if (/safari\//i.test(userAgent) && !/chrome/i.test(userAgent)) return "Safari";
  return "Other";
}

function normalizeReferrer(referrer) {
  if (!referrer || !referrer.trim()) return "direct";
  try {
    const u = new URL(referrer);
    return u.hostname || "direct";
  } catch {
    return "direct";
  }
}

function dateStr(ts) {
  const d = new Date(ts);
  return d.toISOString().slice(0, 10);
}

/** Portfolio root path (/portfolio/slug or /portfolio/slug/) → store as "/" in events and daily. */
function normalizePath(path) {
  const p = (path || "/").trim();
  if (/^\/portfolio\/[^/]+\/?$/.test(p)) return "/";
  return p || "/";
}

function encodeMapKey(value) {
  return `b64_${Buffer.from(String(value || ""), "utf8").toString("base64url")}`;
}

async function resolvePortfolioId(host, DomainModel) {
  const hostWithoutPort = host.split(":")[0].toLowerCase();
  let doc = await DomainModel.findOne({ domain: hostWithoutPort }).lean();
  if (!doc) doc = await DomainModel.findOne({ domain: host }).lean();
  if (!doc) {
    // Try subdomain: host might be "slug.root.com"
    doc = await DomainModel.findOne({ slug: hostWithoutPort.split(".")[0], type: "subdomain" }).lean();
  }
  return doc?.portfolioId?.toString() || null;
}

async function processBatch(redis, events) {
  if (events.length === 0) return;
  await connectDB();

  const byPortfolioDate = {};
  const rawDocs = [];
  const hostCache = {};

  for (const raw of events) {
    let payload;
    try {
      payload = typeof raw === "string" ? JSON.parse(raw) : raw;
    } catch {
      continue;
    }
    const {
      host,
      path,
      referrer,
      userAgent,
      visitorKey,
      portfolioId: suppliedPortfolioId,
      cf_country,
      ts,
    } = payload;
    const event = EVENTS.has(payload.event) ? payload.event : "page_view";

    if (suppliedPortfolioId) {
      hostCache[host] = suppliedPortfolioId;
    } else if (!hostCache.hasOwnProperty(host)) {
      hostCache[host] = await resolvePortfolioId(host, Domain);
    }
    const portfolioId = hostCache[host];
    if (!portfolioId) continue;

    const now = ts ? new Date(ts) : new Date();
    const date = dateStr(now);
    const hour = String(now.getUTCHours());
    const pathNorm = normalizePath(path || "/");
    const refNorm = normalizeReferrer(referrer);
    const vk = String(visitorKey || "").slice(0, 64);
    const device = detectDevice(userAgent);
    const browser = detectBrowser(userAgent);
    // Becomes part of a Mongo field path, so only a plain code is allowed.
    const cc = String(cf_country || "").toUpperCase();
    const country = /^[A-Z0-9]{2}$/.test(cc) ? cc : "XX";

    rawDocs.push({
      portfolioId: new mongoose.Types.ObjectId(portfolioId),
      path: pathNorm,
      event,
      host: host || "",
      country,
      device,
      visitorKey: vk,
      createdAt: now,
      updatedAt: now,
    });

    const key = `${portfolioId}:${date}`;
    if (!byPortfolioDate[key]) {
      byPortfolioDate[key] = {
        portfolioId, date, views: 0,
        pageCounts: {}, referrerCounts: {},
        deviceCounts: { desktop: 0, mobile: 0, tablet: 0 },
        countryCounts: {}, hourCounts: {}, browserCounts: {},
        eventCounts: {},
        visitorKeys: new Set(),
      };
    }
    const agg = byPortfolioDate[key];
    if (event === "page_view") {
      agg.views += 1;
      agg.pageCounts[pathNorm] = (agg.pageCounts[pathNorm] || 0) + 1;
      agg.referrerCounts[refNorm] = (agg.referrerCounts[refNorm] || 0) + 1;
      agg.deviceCounts[device] = (agg.deviceCounts[device] || 0) + 1;
      agg.countryCounts[country] = (agg.countryCounts[country] || 0) + 1;
      agg.hourCounts[hour] = (agg.hourCounts[hour] || 0) + 1;
      agg.browserCounts[browser] = (agg.browserCounts[browser] || 0) + 1;
      if (vk) agg.visitorKeys.add(vk);
    } else {
      agg.eventCounts[event] = (agg.eventCounts[event] || 0) + 1;
    }
  }

  if (rawDocs.length > 0) {
    await AnalyticsEvent.insertMany(rawDocs);
  }

  for (const agg of Object.values(byPortfolioDate)) {
    const {
      portfolioId,
      date,
      views,
      pageCounts,
      referrerCounts,
      deviceCounts,
      countryCounts,
      hourCounts,
      browserCounts,
      eventCounts,
      visitorKeys,
    } = agg;
    try {
      const inc = { views };
      for (const [path, count] of Object.entries(pageCounts)) {
        inc["pageCounts." + encodeMapKey(path)] = count;
      }
      for (const [ref, count] of Object.entries(referrerCounts)) {
        inc["referrerCounts." + encodeMapKey(ref)] = count;
      }
      for (const [device, count] of Object.entries(deviceCounts)) {
        if (count > 0) inc[`deviceCounts.${device}`] = count;
      }
      for (const [cc, count] of Object.entries(countryCounts)) {
        if (cc && count > 0) inc[`countryCounts.${cc}`] = count;
      }
      for (const [hr, count] of Object.entries(hourCounts)) {
        if (count > 0) inc[`hourCounts.${hr}`] = count;
      }
      for (const [br, count] of Object.entries(browserCounts)) {
        if (br && count > 0) inc[`browserCounts.${br}`] = count;
      }
      for (const [event, count] of Object.entries(eventCounts)) {
        if (count > 0) inc[`eventCounts.${event}`] = count;
      }

      // A short-lived Redis set makes daily uniques O(batch), not O(all events today).
      const uniqueKey = `analytics:unique:${portfolioId}:${date}`;
      if (visitorKeys.size) {
        await redis.sadd(uniqueKey, ...visitorKeys);
        await redis.expire(uniqueKey, 172800);
      }
      const uniqueVisitors = await redis.scard(uniqueKey);
      await AnalyticsDaily.findOneAndUpdate(
        { portfolioId: new mongoose.Types.ObjectId(portfolioId), date },
        { $inc: inc, $set: { uniqueVisitors } },
        { upsert: true }
      );
    } catch (err) {
      // Raw events are already saved: rethrowing would requeue the batch and
      // count every event in it again.
      console.error(`Daily stats failed for ${portfolioId} ${date}:`, err.message);
    }
  }
}

async function run() {
  const redis = getRedis();
  if (!redis) {
    console.error("Missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN");
    process.exit(1);
  }
  if (!process.env.MONGODB_URI) {
    console.error("Missing MONGODB_URI");
    process.exit(1);
  }

  console.log("Analytics worker started. Consuming queue:", ANALYTICS_QUEUE_KEY);

  while (true) {
    const batch = [];
    try {
      for (let i = 0; i < BATCH_SIZE; i++) {
        const item = await redis.lpop(ANALYTICS_QUEUE_KEY);
        if (item == null) break;
        batch.push(item);
      }
      if (batch.length > 0) {
        await processBatch(redis, batch);
        console.log("Processed", batch.length, "events");
      }
    } catch (err) {
      console.error("Worker error:", err.message);
      // The queue is popped before processing; put the batch back on failure.
      if (batch.length) {
        await redis.lpush(ANALYTICS_QUEUE_KEY, ...batch.reverse()).catch(() => {});
      }
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}

run();
