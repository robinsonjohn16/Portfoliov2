const RESERVED_SLUGS = new Set([
  "api", "admin", "dashboard", "auth", "login", "logout", "signup",
  "register", "settings", "profile", "account", "billing", "pricing",
  "templates", "blog", "docs", "help", "support", "about", "contact",
  "home", "index", "portfolio", "app", "www", "mail", "email",
  "static", "assets", "public", "private", "null", "undefined",
]);

const MAX_SLUG_LENGTH = 63; // DNS label limit

/**
 * Normalize and validate a portfolio slug.
 * Returns the normalised slug, or null if invalid/reserved.
 */
export function normalizeSlug(raw) {
  if (!raw || typeof raw !== "string") return null;
  const slug = raw.trim().toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9-]/g, "");
  if (!slug || slug.length > MAX_SLUG_LENGTH) return null;
  if (slug.startsWith("-") || slug.endsWith("-")) return null;
  if (RESERVED_SLUGS.has(slug)) return null;
  return slug;
}
