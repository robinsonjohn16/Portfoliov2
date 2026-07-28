/**
 * PortfolioMeta — injects all possible SEO meta tags + JSON-LD for a portfolio.
 *
 * Usage: returned from generateMetadata() in portfolio/[slug]/page.jsx.
 *
 * This module also exports the raw resolver so the edit panel can preview
 * the auto-filled values without re-fetching.
 */

import { resolvePortfolioSeo } from "@/lib/seo-autofill";
import { getPortfolioBrandAssets } from "@/lib/portfolio-brand-assets";

/**
 * Build the full Next.js `Metadata` object for a portfolio page.
 *
 * @param {object} portfolio  lean portfolio document
 * @param {string} pageUrl    canonical URL (https://slug.domain.com)
 * @param {string} protocol
 * @param {string} effectiveHost
 */
export function buildPortfolioMetadata(portfolio, pageUrl, protocol, effectiveHost) {
  const { faviconUrl, ogImageUrl } = getPortfolioBrandAssets(portfolio);
  const seo = resolvePortfolioSeo(portfolio, { baseUrl: pageUrl, faviconUrl, ogImageUrl });

  const ogImageAbs = ogImageUrl?.startsWith("/")
    ? `${protocol}://${effectiveHost}${ogImageUrl}`
    : ogImageUrl;

  return {
    metadataBase: new URL(`${protocol}://${effectiveHost}`),

    title: seo.title,
    description: seo.description,
    keywords: seo.keywords || undefined,

    icons: {
      icon: faviconUrl,
      apple: faviconUrl,
    },

    // ── Open Graph ───────────────────────────────────────────────
    openGraph: {
      type: "profile",
      url: pageUrl,
      title: seo.ogTitle,
      description: seo.ogDescription,
      siteName: seo.title,
      ...(ogImageAbs
        ? {
            images: [
              {
                url: ogImageAbs,
                width: 1200,
                height: 630,
                alt: seo.title,
              },
            ],
          }
        : {}),
      ...(portfolio.profile?.name
        ? { firstName: portfolio.profile.name.split(" ")[0] || undefined }
        : {}),
    },

    // ── Twitter / X ──────────────────────────────────────────────
    twitter: {
      card: ogImageAbs ? "summary_large_image" : "summary",
      title: seo.ogTitle,
      description: seo.ogDescription,
      ...(ogImageAbs ? { images: [ogImageAbs] } : {}),
      ...(seo.twitterSite ? { site: seo.twitterSite, creator: seo.twitterSite } : {}),
    },

    // ── Robots ───────────────────────────────────────────────────
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
    },

    // ── Canonical ────────────────────────────────────────────────
    alternates: { canonical: pageUrl },
  };
}
