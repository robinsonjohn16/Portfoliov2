import { cache } from "react";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import connectDB from "@/lib/db";
import { Domain } from "@/models/domain.model";
import { Portfolio } from "@/models/portfolio.model";
import { Template } from "@/models/template.model";
import { getTemplateComponent, getEffectiveCustomization } from "@/lib/template-registry";
import { getCachedPageData, setCachedPageData } from "@/lib/portfolio-cache";
import { APP_CONFIG } from "@/lib/config";

export const revalidate = 3600;

const MAIN_DOMAIN = APP_CONFIG.mainDomain;

// Per-request React cache: deduplicates calls between generateMetadata and the page
// so the DB (or Redis) is only hit once per request regardless of how many times
// this function is called.
const resolvePortfolioPageData = cache(async (slug, host) => {
  // Build ordered identifier list used for both Redis lookup and the $or DB query
  const identifiers = [];
  if (host) {
    identifiers.push(host);
    if (host.includes(":")) identifiers.push(host.split(":")[0]);
  }
  identifiers.push(slug);
  if (slug.includes(".") || slug.includes(":")) {
    const d = slug.split(":")[0];
    identifiers.push(d);
    if (d !== slug) identifiers.push(slug);
  }

  // 1. Redis fast path — typical latency ~1 ms vs ~20 ms for a DB round-trip
  const cached = await getCachedPageData(identifiers);
  if (cached) return cached;

  // 2. DB fallback — single $or query instead of up to 4 sequential findOne calls
  await connectDB();

  const candidates = identifiers.flatMap((id) => {
    if (id === slug) return [{ slug: id, type: "subdomain" }];
    return [{ domain: id }];
  });

  const domainDoc = await Domain.findOne({ $or: candidates }).lean();
  if (!domainDoc) return { domainDoc: null, portfolio: null, templateDoc: null };

  const portfolio = await Portfolio.findById(domainDoc.portfolioId).lean();
  if (!portfolio) return { domainDoc, portfolio: null, templateDoc: null };

  const templateDoc = portfolio.templateId
    ? await Template.findById(portfolio.templateId).lean()
    : await Template.findOne({ machineName: "elegance" }).lean();

  // 3. Populate Redis for future requests (fire-and-forget)
  setCachedPageData(domainDoc, portfolio, templateDoc);

  return { domainDoc, portfolio, templateDoc };
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const headersList = await headers();
    const host = (headersList.get("host") || "").trim().toLowerCase();
    const { domainDoc, portfolio } = await resolvePortfolioPageData(slug, host);
    if (!domainDoc || !portfolio) return { title: "Portfolio Not Found" };
    const rootHost = APP_CONFIG.mainDomain.split(":")[0];
    const fallbackHost = `${slug}.${rootHost}`;
    const effectiveHost = domainDoc.domain || fallbackHost;
    const protocol = effectiveHost.includes("localhost") ? "http" : "https";
    const logoUrl = portfolio?.customization?.logoUrl || portfolio?.profile?.avatar || null;
    return {
      metadataBase: new URL(`${protocol}://${effectiveHost}`),
      title: portfolio.profile?.name
        ? `${portfolio.profile.name} — Portfolio`
        : portfolio.title,
      description: portfolio.about?.summary || portfolio.description || "",
      icons: logoUrl ? { icon: logoUrl, shortcut: logoUrl, apple: logoUrl } : undefined,
      openGraph: logoUrl ? { images: [logoUrl] } : undefined,
      twitter: logoUrl ? { images: [logoUrl] } : undefined,
    };
  } catch {
    return { title: "Portfolio" };
  }
}

export default async function PortfolioPage({ params }) {
  const { slug } = await params;
  const headersList = await headers();
  const host = (headersList.get("host") || "").trim().toLowerCase();
  const isMainSite = host === MAIN_DOMAIN;

  if (isMainSite) {
    const rootDomain = MAIN_DOMAIN.split(":")[0];
    const portPart = MAIN_DOMAIN.includes(":") ? ":" + MAIN_DOMAIN.split(":")[1] : "";
    const protocol = headersList.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
    const { redirect } = await import("next/navigation");
    redirect(`${protocol}://${slug}.${rootDomain}${portPart}`, 302);
  }

  // Hits React cache populated by generateMetadata — zero extra DB calls here
  const { domainDoc, portfolio, templateDoc } = await resolvePortfolioPageData(slug, host);

  if (!domainDoc) notFound();

  if (domainDoc.redirectTo && domainDoc.redirectTo.trim()) {
    const targetHost = domainDoc.redirectTo.trim().toLowerCase();
    const currentHost = host.split(":")[0];
    const targetHostNoPort = targetHost.split(":")[0];
    if (currentHost !== targetHostNoPort) {
      const protocol = headersList.get("x-forwarded-proto") || "https";
      const { redirect } = await import("next/navigation");
      redirect(`${protocol}://${targetHost}`, "replace");
    }
  }

  if (!portfolio) notFound();
  if (portfolio.status !== "published") notFound();

  const machineName = templateDoc?.machineName?.trim()?.toLowerCase() ?? "elegance";
  const TemplateComponent = getTemplateComponent(machineName);
  if (!TemplateComponent) notFound();

  const defaultCustomization = templateDoc?.defaultCustomization ?? {};
  const effectiveCustomization = getEffectiveCustomization(defaultCustomization, portfolio.customization);
  const isDarkMode = Boolean(templateDoc?.isDarkMode);

  const data = JSON.parse(JSON.stringify(portfolio));
  return (
    <TemplateComponent
      portfolio={data}
      customization={effectiveCustomization}
      isDarkMode={isDarkMode}
    />
  );
}
