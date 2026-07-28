import { cache } from "react";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import connectDB from "@/lib/db";
import { Domain } from "@/models/domain.model";
import { Portfolio } from "@/models/portfolio.model";
import { Template } from "@/models/template.model";
import { resolvePortfolioLogo } from "@/lib/portfolio-brand-assets";
import { getEffectiveCustomization, pickCustomizationForFields } from "@/lib/template-customization";
import { getCachedPageData, setCachedPageData } from "@/lib/portfolio-cache";
import { APP_CONFIG } from "@/lib/config";
import { resolveTemplateDoc } from "@/lib/template-resolve";
import { buildPortfolioMetadata } from "@/components/seo/PortfolioMeta";
import PortfolioJsonLd from "@/components/seo/PortfolioJsonLd";
import PortfolioAnalytics from "@/components/analytics/PortfolioAnalytics";

export const revalidate = 3600;

const MAIN_DOMAIN = APP_CONFIG.mainDomain;

const resolvePortfolioPageData = cache(async (slug, host) => {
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
    return [{ domain: id }];
  });

  const domainDoc = await Domain.findOne({ $or: candidates }).lean();
  if (!domainDoc) return { domainDoc: null, portfolio: null, templateDoc: null };

  const portfolio = await Portfolio.findById(domainDoc.portfolioId).lean();
  if (!portfolio || portfolio.deletedAt) return { domainDoc, portfolio: null, templateDoc: null };

  const templateDoc = await resolveTemplateDoc(portfolio, Template);

  setCachedPageData(domainDoc, portfolio, templateDoc);

  return { domainDoc, portfolio, templateDoc };
});

export async function generateMetadata({ params }) {
  const { slug } = await params;

  try {
    const headersList = await headers();
    const host = (headersList.get("host") || "").trim().toLowerCase();
    const { domainDoc, portfolio, templateDoc } = await resolvePortfolioPageData(
      slug,
      host
    );

    if (!domainDoc || !portfolio) return { title: "Portfolio Not Found" };

    const rootHost = APP_CONFIG.mainDomain.split(":")[0];
    const fallbackHost = `${slug}.${rootHost}`;
    const effectiveHost = domainDoc.domain || fallbackHost;
    const protocol = effectiveHost.includes("localhost") ? "http" : "https";
    const pageUrl = `${protocol}://${effectiveHost}`;

    return buildPortfolioMetadata(portfolio, pageUrl, protocol, effectiveHost);
  } catch {
    return { title: "Portfolio" };
  }
}

export default async function PortfolioPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const isPreview = resolvedSearch?.__preview === "1";
  const headersList = await headers();
  const host = (headersList.get("host") || "").trim().toLowerCase();
  const isMainSite = host === MAIN_DOMAIN;

  if (isMainSite && !isPreview) {
    const rootDomain = MAIN_DOMAIN.split(":")[0];
    const portPart = MAIN_DOMAIN.includes(":")
      ? `:${MAIN_DOMAIN.split(":")[1]}`
      : "";
    const protocol =
      headersList.get("x-forwarded-proto") ||
      (host.includes("localhost") ? "http" : "https");
    const { redirect } = await import("next/navigation");
    redirect(`${protocol}://${slug}.${rootDomain}${portPart}`, 302);
  }

  const { domainDoc, portfolio, templateDoc } = await resolvePortfolioPageData(
    slug,
    host
  );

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
  if (portfolio.status !== "published" && !isPreview) notFound();
  if (!templateDoc) notFound();

  const machineName = templateDoc.machineName?.trim()?.toLowerCase();
  if (!machineName) notFound();

  let TemplateComponent;
  try {
    TemplateComponent = (await import(`@/components/templates/${machineName}/page`)).default;
  } catch (error) {
    console.error(`Template component missing for: ${machineName}`, error);
    notFound();
  }

  const customizationFields = templateDoc?.customizationFields ?? [];
  const defaultCustomization = pickCustomizationForFields(
    templateDoc?.defaultCustomization ?? {},
    customizationFields
  );
  const effectiveCustomization = getEffectiveCustomization(
    defaultCustomization,
    portfolio.customization,
    customizationFields
  );
  const isDarkMode = Boolean(templateDoc?.isDarkMode);

  const data = JSON.parse(JSON.stringify(portfolio));
  // Templates historically use both shapes. Normalize once at the render boundary.
  data.id = data.id || data._id;

  const rootHost = APP_CONFIG.mainDomain.split(":")[0];
  const protocol2 = headersList.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const effectiveHost2 = domainDoc.domain || `${data.slug || "portfolio"}.${rootHost}`;
  const pageUrl = `${protocol2}://${effectiveHost2}`;
  const logoUrl = resolvePortfolioLogo(data);

  return (
    <>
      <PortfolioJsonLd portfolio={data} pageUrl={pageUrl} logoUrl={logoUrl} />
      {host !== MAIN_DOMAIN ? (
        <PortfolioAnalytics portfolioId={String(data.id || "")} />
      ) : null}
      <TemplateComponent
        portfolio={data}
        customization={effectiveCustomization}
        isDarkMode={isDarkMode}
      />
    </>
  );
}
