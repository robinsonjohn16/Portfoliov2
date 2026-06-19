/**
 * Redis cache for portfolio page data.
 *
 * Key shape:  pf:full:v1:{identifier}
 * Value:      { domainDoc, portfolio, templateDoc }   (Upstash serialises to JSON)
 * TTL:        1 hour (matches the page's revalidate = 3600)
 *
 * Cache-aside pattern:
 *   READ  → try Redis → on miss, hit DB → populate Redis (fire-and-forget)
 *   WRITE → invalidate Redis keys for all known identifiers of that portfolio
 */

import { getRedis } from "./redis";

const TTL = 3600;
const PREFIX = "pf:full:v1:";

function key(identifier) {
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
      const hit = await redis.get(key(id));
      if (hit) return hit; // Upstash returns the parsed object directly
    } catch {
      return null; // Redis unavailable — fall through to DB
    }
  }
  return null;
}

/**
 * Persist full page data to Redis.
 * Stored under both domainDoc.domain and domainDoc.slug so either lookup hits cache.
 * Called fire-and-forget — never awaited on the hot path.
 */
export async function setCachedPageData(domainDoc, portfolio, templateDoc) {
  const redis = getRedis();
  if (!redis) return;

  const payload = { domainDoc, portfolio, templateDoc };
  const pipeline = redis.pipeline();

  if (domainDoc?.domain) {
    pipeline.set(key(domainDoc.domain), payload, { ex: TTL });
  }
  if (domainDoc?.slug && domainDoc.slug !== domainDoc.domain) {
    pipeline.set(key(domainDoc.slug), payload, { ex: TTL });
  }

  pipeline.exec().catch(() => {});
}

/**
 * Delete all cached entries for a portfolio.
 * Pass every domain/slug identifier you know about (current + any that were just changed).
 * Called fire-and-forget after writes.
 *
 * @param {string[]} identifiers - domain strings and slugs to evict
 */
export function invalidatePortfolioCache(identifiers) {
  const redis = getRedis();
  if (!redis || !identifiers.length) return;

  const keys = identifiers.filter(Boolean).map(key);
  if (!keys.length) return;
  redis.del(...keys).catch(() => {});
}
