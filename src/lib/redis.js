/**
 * Upstash Redis client for analytics queue.
 * Works in Edge (middleware) and Node (API, worker).
 * If env vars are missing, getRedis() returns null and analytics is no-op.
 */
import { Redis } from "@upstash/redis";

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

let client = null;

export function getRedis() {
  if (!REDIS_URL || !REDIS_TOKEN) return null;
  if (!client) client = new Redis({ url: REDIS_URL, token: REDIS_TOKEN });
  return client;
}

/** Redis list key for analytics events (worker consumes from this). */
export const ANALYTICS_QUEUE_KEY = "analytics:events";
