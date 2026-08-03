import { cache } from "react";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { hasActiveAccess } from "@/lib/plans";
import { resolvePortfolioLogo } from "@/lib/portfolio-brand-assets";
import { getEffectiveCustomization, pickCustomizationForFields } from "@/lib/template-customization";
import { resolvePortfolioPageData as resolvePortfolioPageDataRaw } from "@/lib/portfolio-resolve";
import { resolveResumeUrl } from "@/lib/resume/resolve-url";
import { APP_CONFIG } from "@/lib/config";
import { buildPortfolioMetadata } from "@/components/seo/PortfolioMeta";
import PortfolioJsonLd from "@/components/seo/PortfolioJsonLd";
import PortfolioAnalytics from "@/components/analytics/PortfolioAnalytics";

export const revalidate = 3600;

const MAIN_DOMAIN = APP_CONFIG.mainDomain;

const resolvePortfolioPageData = cache(resolvePortfolioPageDataRaw);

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

  // Fetched fresh (not cached with the rest of the page data) so a lapsed
  // trial or subscription takes effect immediately, not after the 1hr TTL.
  await connectDB();
  const owner = await User.findById(portfolio.userId)
    .select("packageId trialEndsAt subscription payment")
    .populate("packageId", "isTrial")
    .lean();
  const ownerHasAccess = owner
    ? hasActiveAccess({
        package: owner.packageId,
        subscription: owner.subscription,
        payment: owner.payment,
        trialEndsAt: owner.trialEndsAt,
      })
    : false;

  if (!ownerHasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="max-w-sm text-center">
          <h1 className="text-2xl font-bold text-slate-900">Subscription needed</h1>
          <p className="mt-3 text-slate-500 leading-relaxed">
            This portfolio&apos;s owner needs an active plan to keep it live. Check back later.
          </p>
        </div>
      </div>
    );
  }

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
  // Derived, not persisted — resume.mode drives what "Download CV" points at;
  // profile.resumeUrl stays untouched in the DB for users who hand-typed it.
  data.profile = { ...data.profile, resumeUrl: resolveResumeUrl(data) };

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
