/**
 * Portfolio brand logo → favicon + Open Graph image.
 * User upload (profile.logo) or platform default.
 */

export const DEFAULT_PORTFOLIO_BRAND_LOGO = "/brand/portfolify-logo.svg";

/** Cache-bust uploads so favicon refreshes after re-upload (same path on disk). */
function withCacheBust(url, portfolio) {
  if (!url?.startsWith("/uploads/")) return url;
  const ts = portfolio?.updatedAt ? new Date(portfolio.updatedAt).getTime() : Date.now();
  return `${url.split("?")[0]}?v=${ts}`;
}

export function hasUploadedPortfolioLogo(portfolio) {
  return Boolean(portfolio?.profile?.logo?.trim());
}

export function resolvePortfolioLogo(portfolio) {
  return portfolio?.profile?.logo?.trim() || DEFAULT_PORTFOLIO_BRAND_LOGO;
}

export function getPortfolioBrandAssets(portfolio) {
  const logoUrl = resolvePortfolioLogo(portfolio);
  const faviconUrl = withCacheBust(logoUrl, portfolio);
  const customOg = portfolio?.seo?.ogImage?.trim();
  const ogImageUrl = customOg
    ? withCacheBust(customOg, portfolio)
    : faviconUrl;
  return {
    logoUrl,
    faviconUrl,
    ogImageUrl,
  };
}
