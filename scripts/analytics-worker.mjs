/**
 * Analytics worker: consumes Redis queue, writes raw events + aggregated daily stats to MongoDB.
 * Run: node --env-file=.env.local scripts/analytics-worker.mjs
 * Or: npm run worker:analytics (add script to package.json)
 *
 * Requires: MONGODB_URI, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
 */

import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import mongoose from "mongoose";
import connectDB from "../src/lib/db.js";
import { Domain } from "../src/models/domain.model.js";
import { AnalyticsEvent } from "../src/models/analytics-event.model.js";
import { AnalyticsDaily } from "../src/models/analytics-daily.model.js";

const ANALYTICS_QUEUE_KEY = "analytics:events";
const BATCH_SIZE = 50;
const POLL_MS = 1500;
const BOT_UA_PATTERN = /bot|crawler|spider|headless|curl|wget|python|java|go-http/i;

function getRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function visitorKey(ip, userAgent) {
  const str = [ip || "", userAgent || ""].join("|");
  return createHash("sha256").update(str).digest("hex").slice(0, 24);
}

function isLikelyBot(userAgent) {
  if (!userAgent) return true;
  return BOT_UA_PATTERN.test(userAgent);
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
    const { host, path, referrer, userAgent, ip, ts } = payload;
    if (isLikelyBot(userAgent)) continue;

    if (!hostCache.hasOwnProperty(host)) {
      hostCache[host] = await resolvePortfolioId(host, Domain);
    }
    const portfolioId = hostCache[host];
    if (!portfolioId) continue;

    const date = dateStr(ts || Date.now());
    const pathNorm = normalizePath(path || "/");
    const refNorm = normalizeReferrer(referrer);
    const vk = visitorKey(ip, userAgent);

    rawDocs.push({
      portfolioId: new mongoose.Types.ObjectId(portfolioId),
      path: pathNorm,
      event: "page_view",
      host: host || "",
      referrer: referrer?.slice(0, 256) || "",
      userAgent: userAgent?.slice(0, 256) || "",
      visitorKey: vk,
    });

    const key = `${portfolioId}:${date}`;
    if (!byPortfolioDate[key]) {
      byPortfolioDate[key] = { portfolioId, date, views: 0, pageCounts: {}, referrerCounts: {}, visitorKeys: new Set() };
    }
    const agg = byPortfolioDate[key];
    agg.views += 1;
    agg.pageCounts[pathNorm] = (agg.pageCounts[pathNorm] || 0) + 1;
    agg.referrerCounts[refNorm] = (agg.referrerCounts[refNorm] || 0) + 1;
    agg.visitorKeys.add(vk);
  }

  if (rawDocs.length > 0) {
    await AnalyticsEvent.insertMany(rawDocs);
  }

  for (const agg of Object.values(byPortfolioDate)) {
    const { portfolioId, date, views, pageCounts, referrerCounts } = agg;
    const inc = { views };
    for (const [path, count] of Object.entries(pageCounts)) {
      const key = path.replace(/\./g, "_");
      inc["pageCounts." + key] = count;
    }
    for (const [ref, count] of Object.entries(referrerCounts)) {
      const key = ref.replace(/\./g, "_");
      inc["referrerCounts." + key] = count;
    }
    const startOfDay = new Date(date + "T00:00:00.000Z");
    const endOfDay = new Date(startOfDay);
    endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);
    const uniqueKeys = await AnalyticsEvent.distinct("visitorKey", {
      portfolioId: new mongoose.Types.ObjectId(portfolioId),
      createdAt: { $gte: startOfDay, $lt: endOfDay },
    });
    const uniqueVisitors = uniqueKeys.length;
    await AnalyticsDaily.findOneAndUpdate(
      { portfolioId: new mongoose.Types.ObjectId(portfolioId), date },
      { $inc: inc, $set: { uniqueVisitors } },
      { upsert: true }
    );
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
    try {
      const batch = [];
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
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}

run();
