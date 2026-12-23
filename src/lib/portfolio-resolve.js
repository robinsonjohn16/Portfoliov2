import connectDB from "@/lib/db";
import { Domain } from "@/models/domain.model";
import { Portfolio } from "@/models/portfolio.model";
import { Template } from "@/models/template.model";
import { getCachedPageData, setCachedPageData } from "@/lib/portfolio-cache";
import { resolveTemplateDoc } from "@/lib/template-resolve";
import { extractSubdomain } from "@/proxy";

/**
 * Resolve {domainDoc, portfolio, templateDoc} for a request, exactly as the
 * public portfolio page does: Domain lookup by host/subdomain → Portfolio.
 * Extracted so every consumer (the portfolio page, the public resume route)
 * shares one resolution path instead of drifting copies.
 *
 * Not memoized here — src/app/portfolio/[slug]/page.jsx wraps this with
 * React's `cache()` for its own per-request dedup; one-shot callers (route
 * handlers) can call it directly.
 * @param {string} slug - subdomain slug, or full host for custom domains
 * @param {string} host - raw request host header
 */
export async function resolvePortfolioPageData(slug, host) {
  const identifiers = [];
  if (host) {
    identifiers.push(host);
    if (host.includes(":")) identifiers.push(host.split(":")[0]);
  }
  identifiers.push(slug);
  if (slug.includes(".") || slug.includes(":")) {
    const domainPart = slug.split(":")[0];
    identifiers.push(domainPart);
    if (domainPart !== slug) identifiers.push(slug);
  }

  const cached = await getCachedPageData(identifiers);
  if (cached) return cached;

  await connectDB();

  const candidates = identifiers.flatMap((id) => {
    if (id === slug) return [{ slug: id, type: "subdomain" }];
    // A custom domain is served only once its owner has proved it is theirs.
    return [{ domain: id, $or: [{ type: "subdomain" }, { verified: true }] }];
  });

  const domainDoc = await Domain.findOne({ $or: candidates }).lean();
  if (!domainDoc) return { domainDoc: null, portfolio: null, templateDoc: null };

  const portfolio = await Portfolio.findById(domainDoc.portfolioId).lean();
  if (!portfolio || portfolio.deletedAt) return { domainDoc, portfolio: null, templateDoc: null };

  const templateDoc = await resolveTemplateDoc(portfolio, Template);

  setCachedPageData(domainDoc, portfolio, templateDoc);

  return { domainDoc, portfolio, templateDoc };
}

/** Same slug proxy.js computes for the /portfolio/[slug] rewrite: subdomain, or full host for custom domains. */
export function slugForHost(host) {
  return extractSubdomain(host) || host;
}
