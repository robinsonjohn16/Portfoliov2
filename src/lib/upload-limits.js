import fs from "node:fs/promises";
import path from "node:path";
import { checkRateLimit } from "@/lib/api-helpers";

const MIN_FREE_BYTES = 2 * 1024 * 1024 * 1024;
const UPLOADS_PER_DAY = 500;

/**
 * Uploads share the server's disk with everything else. Stop well before it is full,
 * because a full disk breaks every site and not only uploads.
 */
export async function hasDiskSpace() {
  try {
    const { bavail, bsize } = await fs.statfs(path.join(process.cwd(), "public"));
    return bavail * bsize > MIN_FREE_BYTES;
  } catch {
    return true;
  }
}

/** Every stored upload gets a new name, so a loop would otherwise never stop writing. */
export function withinDailyUploads(userId) {
  return checkRateLimit(`uploads-day:${userId}`, UPLOADS_PER_DAY, 24 * 60 * 60 * 1000);
}
