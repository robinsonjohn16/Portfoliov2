export const ANALYTICS_EVENTS = Object.freeze([
  "page_view",
  "contact_click",
  "resume_download",
  "project_click",
  "service_click",
  "form_submit",
]);

const EVENT_SET = new Set(ANALYTICS_EVENTS);
const BOT_PATTERN =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegrambot|headless|lighthouse/i;

export function isAnalyticsEvent(value) {
  return EVENT_SET.has(String(value || ""));
}

export function isBotUserAgent(userAgent) {
  return BOT_PATTERN.test(String(userAgent || ""));
}

export function sanitizeAnalyticsLabel(value, max = 120) {
  return String(value || "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

export async function createVisitorKey(ip, userAgent) {
  const pepper =
    process.env.ANALYTICS_HASH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "portfolio-analytics";
  const bytes = new TextEncoder().encode(
    `${pepper}|${String(ip || "")}|${String(userAgent || "")}`
  );
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
