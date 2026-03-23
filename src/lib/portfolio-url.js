/**
 * Portfolio URLs must always be subdomain-based: https://slug.domain.com
 * Never use /portfolio/slug path anywhere in user-facing links.
 */

const MAIN_DOMAIN = (
  process.env.NEXT_PUBLIC_MAIN_DOMAIN ||
  process.env.NEXT_PUBLIC_ROOT_DOMAIN ||
  "localhost:3000"
)
  .trim()
  .toLowerCase();

/**
 * Full portfolio URL for a given slug (subdomain only).
 * Safe to use in client components (uses window.location.protocol when available).
 * @param {string} slug - Portfolio slug
 * @returns {string | null} e.g. https://slug.foliocraft.com or http://slug.localhost:3000
 */
export function getPortfolioSubdomainUrl(slug) {
  if (!slug || typeof slug !== "string") return null;
  const root = MAIN_DOMAIN.split(":")[0];
  const portPart = MAIN_DOMAIN.includes(":") ? ":" + MAIN_DOMAIN.split(":")[1] : "";
  const protocol =
    typeof window !== "undefined" ? window.location.protocol : "https:";
  return `${protocol}//${slug}.${root}${portPart}`;
}

/**
 * Host part only for display (e.g. "slug.foliocraft.com" or "slug.localhost:3000").
 * @param {string} slug - Portfolio slug
 * @returns {string | null}
 */
export function getPortfolioSubdomainHost(slug) {
  if (!slug || typeof slug !== "string") return null;
  const root = MAIN_DOMAIN.split(":")[0];
  const portPart = MAIN_DOMAIN.includes(":") ? ":" + MAIN_DOMAIN.split(":")[1] : "";
  return `${slug}.${root}${portPart}`;
}
