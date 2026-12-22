/**
 * Redis cache for portfolio page data.
 *
 * Key shape:  pf:full:v1:{identifier}
 * Value:      { domainDoc, portfolio, templateDoc }   (Upstash serialises to JSON)
 * TTL:        1 hour (matches the page's revalidate = 3600)
 *
 * Cache-aside pattern:
 *   READ  → try Redis → on miss, hit DB → populate Redis (fire-and-forget)
 *   WRITE → flushPortfolioCacheForPortfolio() after any portfolio mutation
 */

import { revalidatePath } from "next/cache";
import { getRedis } from "./redis";
import connectDB from "./db";
import { Domain } from "@/models/domain.model";

const TTL = 3600;
const PREFIX = "pf:full:v1:";

function cacheKey(identifier) {
  return `${PREFIX}${identifier.toLowerCase()}`;
}

/**
 * Try to load full page data from Redis.
 * Tries each identifier in order; returns the first cache hit or null on miss.
 * @param {string[]} identifiers - host, host-without-port, slug, etc.
 * @returns {Promise<{domainDoc, portfolio, templateDoc}|null>}
 */
export async function getCachedPageData(identifiers) {
  const redis = getRedis();
  if (!redis) return null;

  for (const id of identifiers) {
    if (!id) continue;
    try {
      const hit = await redis.get(cacheKey(id));
      if (hit) return hit;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Persist full page data to Redis.
 * Stored under domainDoc.domain, plus the slug for subdomain records. A custom
 * domain keeps the slug it was created with, which may belong to someone else now.
 */
export async function setCachedPageData(domainDoc, portfolio, templateDoc) {
  const redis = getRedis();
  if (!redis) return;

  const payload = { domainDoc, portfolio, templateDoc };
  const pipeline = redis.pipeline();

  if (domainDoc?.domain) {
    pipeline.set(cacheKey(domainDoc.domain), payload, { ex: TTL });
  }
  if (domainDoc?.type === "subdomain" && domainDoc.slug && domainDoc.slug !== domainDoc.domain) {
    pipeline.set(cacheKey(domainDoc.slug), payload, { ex: TTL });
  }

  pipeline.exec().catch(() => {});
}

/**
 * Delete Redis keys by identifier (domain host, slug, etc.).
 */
export function invalidatePortfolioCache(identifiers) {
  const redis = getRedis();
  if (!redis || !identifiers.length) return;

  const keys = [...new Set(identifiers.filter(Boolean).map(cacheKey))];
  if (!keys.length) return;
  redis.del(...keys).catch(() => {});
}

/**
 * Flush all caches for a portfolio after any data change.
 * - Redis: current domains/slugs + any stale keys (e.g. old slug after rename)
 * - Next.js: revalidate rendered portfolio pages
 *
 * @param {string} portfolioId
 * @param {string[]} [extraIdentifiers] - stale keys to evict (old slug/domain)
 */
export async function flushPortfolioCacheForPortfolio(portfolioId, extraIdentifiers = []) {
  if (!portfolioId) return;

  await connectDB();
  const domains = await Domain.find({ portfolioId }).select("domain slug").lean();

  const identifiers = [
    ...extraIdentifiers,
    ...domains.flatMap((d) => [d.domain, d.slug]),
  ];

  invalidatePortfolioCache(identifiers);

  for (const d of domains) {
    if (d.slug) {
      try {
        revalidatePath(`/portfolio/${d.slug}`);
      } catch {
        // revalidatePath only works in server contexts; ignore if unavailable
      }
    }
  }
}
