const RESERVED_SLUGS = new Set([
  "api", "admin", "dashboard", "auth", "login", "logout", "signup",
  "register", "settings", "profile", "account", "billing", "pricing",
  "templates", "blog", "docs", "help", "support", "about", "contact",
  "home", "index", "portfolio", "app", "www", "mail", "email",
  "static", "assets", "public", "private", "null", "undefined",
  // Names that mail and network software looks up by itself
  "mta-sts", "autodiscover", "autoconfig", "wpad", "smtp", "imap", "pop", "pop3",
  "webmail", "mx", "ns1", "ns2", "ftp", "vpn", "localhost",
  // Names a visitor would take for ours
  "secure", "security", "sso", "oauth", "accounts", "signin", "sign-in", "verify",
  "verification", "password", "reset", "pay", "payment", "payments", "checkout",
  "invoice", "invoices", "refund", "razorpay", "webhook", "webhooks", "status",
  "cdn", "official", "portfolify", "administrator", "root", "postmaster",
  "hostmaster", "webmaster", "abuse", "legal", "privacy", "terms",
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
  if (slug.startsWith("xn--")) return null; // shows as lookalike letters in a browser
  if (RESERVED_SLUGS.has(slug)) return null;
  return slug;
}
