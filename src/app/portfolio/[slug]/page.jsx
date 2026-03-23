import { notFound } from "next/navigation";
import { headers } from "next/headers";
import connectDB from "@/lib/db";
import { Domain } from "@/models/domain.model";
import { Portfolio } from "@/models/portfolio.model";
import { Template } from "@/models/template.model";
import { getTemplateComponent, getEffectiveCustomization } from "@/lib/template-registry";
import { getTemplateMachineName } from "@/lib/template-resolve";

const MAIN_DOMAIN = (process.env.NEXT_PUBLIC_MAIN_DOMAIN || process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000").trim().toLowerCase();

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    await connectDB();
    
    let domainDoc = await Domain.findOne({ slug, type: "subdomain" }).lean();
    
    if (!domainDoc && (slug.includes(".") || slug.includes(":"))) {
      const host = slug.split(":")[0]; 
      domainDoc = await Domain.findOne({ domain: host }).lean();
      if (!domainDoc) {
        domainDoc = await Domain.findOne({ domain: slug }).lean();
      }
    }
    
    if (!domainDoc) return { title: "Portfolio Not Found" };
    const portfolio = await Portfolio.findById(domainDoc.portfolioId).lean();
    if (!portfolio) return { title: "Portfolio Not Found" };
    return {
      title: portfolio.profile?.name
        ? `${portfolio.profile.name} — Portfolio`
        : portfolio.title,
      description: portfolio.about?.summary || portfolio.description || "",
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

  // Portfolios must only load on subdomain; never serve on main domain /portfolio/[slug]
  if (isMainSite) {
    const rootDomain = MAIN_DOMAIN.split(":")[0];
    const portPart = MAIN_DOMAIN.includes(":") ? ":" + MAIN_DOMAIN.split(":")[1] : "";
    const protocol = headersList.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
    const { redirect } = await import("next/navigation");
    redirect(`${protocol}://${slug}.${rootDomain}${portPart}`, 302);
  }

  await connectDB();

  let domainDoc = null;

  // Lookup by host (custom domain or subdomain only)
  domainDoc = await Domain.findOne({ domain: host }).lean();
  if (!domainDoc && host.includes(":")) {
    domainDoc = await Domain.findOne({ domain: host.split(":")[0] }).lean();
  }

  // Fallback: lookup by slug for subdomain (same host context)
  if (!domainDoc) {
    domainDoc = await Domain.findOne({ slug, type: "subdomain" }).lean();
  }

  // If still not found and slug looks like a full domain, try by domain
  if (!domainDoc && (slug.includes(".") || slug.includes(":"))) {
    const domainStr = slug.split(":")[0];
    domainDoc = await Domain.findOne({ domain: domainStr }).lean();
    if (!domainDoc) {
      domainDoc = await Domain.findOne({ domain: slug }).lean();
    }
  }

  if (!domainDoc) notFound();

  if (domainDoc.redirectTo && domainDoc.redirectTo.trim()) {
    const targetHost = domainDoc.redirectTo.trim().toLowerCase();
    const currentHost = host.split(":")[0];
    const targetHostNoPort = targetHost.split(":")[0];
    
    if (currentHost !== targetHostNoPort) {
      const headersList2 = await headers();
      const protocol = headersList2.get("x-forwarded-proto") || "https";
      const redirectUrl = `${protocol}://${targetHost}`;
      const { redirect } = await import("next/navigation");
      redirect(redirectUrl, "replace");
    }
  }

  const portfolio = await Portfolio.findById(domainDoc.portfolioId).lean();
  if (!portfolio) notFound();
  if (portfolio.status !== "published") notFound();

  const machineName = await getTemplateMachineName(portfolio, Template);
  const TemplateComponent = getTemplateComponent(machineName);
  if (!TemplateComponent) notFound();

  const templateDoc = await Template.findOne({ machineName }).lean();
  const defaultCustomization = templateDoc?.defaultCustomization ?? {};
  const effectiveCustomization = getEffectiveCustomization(
    defaultCustomization,
    portfolio.customization
  );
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
