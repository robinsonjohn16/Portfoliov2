/**
 * PortfolioJsonLd — server component that injects schema.org JSON-LD into <head>.
 * Place inside the portfolio page layout AFTER TemplateComponent.
 *
 * Usage:
 *   import PortfolioJsonLd from "@/components/seo/PortfolioJsonLd";
 *   <PortfolioJsonLd portfolio={data} pageUrl={pageUrl} logoUrl={logoUrl} />
 */

import { buildJsonLd } from "@/lib/portfolio-schema-org";

export default function PortfolioJsonLd({ portfolio, pageUrl, logoUrl }) {
  const jsonLd = buildJsonLd(portfolio, pageUrl, logoUrl);
  if (!jsonLd) return null;

  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: jsonLd }}
    />
  );
}
