import { cache } from "react";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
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

/** `?__preview=1` is the dashboard's inline preview — only honoured for the portfolio's owner. */
async function isOwnerSession(portfolio) {
  if (!portfolio?.userId) return false;
  const session = await getServerSession(authOptions);
  return Boolean(session?.user?.id) && String(session.user.id) === String(portfolio.userId);
}

const PROJECT_URL_KEYS = ["liveUrl", "githubUrl", "externalUrl", "videoUrl"];

/** "github.com/me" typed without a scheme would resolve relative to the portfolio's own host. */
function withScheme(value) {
  if (typeof value !== "string") return value;
  const url = value.trim();
  return /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(:\d+)?([/?#]|$)/i.test(url)
    ? `https://${url}`
    : value;
}

function normalizeLinks(item, keys) {
  if (!item || typeof item !== "object") return item;
  const next = { ...item };
  for (const key of keys) if (next[key]) next[key] = withScheme(next[key]);
  return next;
}

const LINK_KEY =
  /(?:url|href|link|website|logo|avatar|image|thumbnail)$|^(?:github|linkedin|twitter|instagram|youtube|dribbble|behance|medium)$/i;
// Browsers skip control characters and spaces inside the scheme, so allow for them.
const SCRIPT_URL = new RegExp(
  `^[\\u0000-\\u0020]*(?:${["javascript:", "vbscript:", "data:text/"]
    .map((scheme) => [...scheme].join("[\\u0000-\\u0020]*"))
    .join("|")})`,
  "i"
);

/** Some templates open links with location.href, where a javascript: URL would run. */
const dropScriptLinks = (key, value) =>
  typeof value === "string" && LINK_KEY.test(key) && SCRIPT_URL.test(value) ? "" : value;

const normalizeList = (list, keys) =>
  Array.isArray(list) ? list.map((item) => normalizeLinks(item, keys)) : list;

export async function generateMetadata({ params }) {
  const { slug } = await params;

  try {
    const headersList = await headers();
    const host = (headersList.get("host") || "").trim().toLowerCase();
    const { domainDoc, portfolio, templateDoc } = await resolvePortfolioPageData(
      slug,
      host
    );

    // Drafts must not leak their name/bio through meta tags.
    if (!domainDoc || !portfolio || portfolio.status !== "published") {
      return { title: "Portfolio Not Found" };
    }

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
  const previewRequested = resolvedSearch?.__preview === "1";
  const headersList = await headers();
  const host = (headersList.get("host") || "").trim().toLowerCase();
  const isMainSite = host === MAIN_DOMAIN;

  const { domainDoc, portfolio, templateDoc } = await resolvePortfolioPageData(
    slug,
    host
  );
  const isPreview = previewRequested && (await isOwnerSession(portfolio));

  if (isMainSite && !isPreview) {
    const rootDomain = MAIN_DOMAIN.split(":")[0];
    const portPart = MAIN_DOMAIN.includes(":")
      ? `:${MAIN_DOMAIN.split(":")[1]}`
      : "";
    const protocol =
      headersList.get("x-forwarded-proto") ||
      (host.includes("localhost") ? "http" : "https");
    const { redirect } = await import("next/navigation");
    redirect(`${protocol}://${slug}.${rootDomain}${portPart}`);
  }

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

  const data = JSON.parse(JSON.stringify(portfolio), dropScriptLinks);
  // Templates historically use both shapes. Normalize once at the render boundary.
  data.id = data.id || data._id;
  // Derived, not persisted — resume.mode drives what "Download CV" points at;
  // profile.resumeUrl stays untouched in the DB for users who hand-typed it.
  data.profile = normalizeLinks(
    { ...data.profile, resumeUrl: resolveResumeUrl(data) },
    ["website", "resumeUrl"]
  );
  data.projects = normalizeList(data.projects, PROJECT_URL_KEYS);
  data.publications = normalizeList(data.publications, ["url"]);
  data.services = normalizeList(data.services, ["ctaUrl"]);
  data.certifications = normalizeList(data.certifications, ["credentialUrl"]);
  if (data.socialLinks) {
    data.socialLinks = {
      ...normalizeLinks(data.socialLinks, Object.keys(data.socialLinks).filter((k) => k !== "customLinks")),
      customLinks: normalizeList(data.socialLinks.customLinks, ["url"]),
    };
  }
  // The template is a client component, so everything on `data` ships to visitors.
  // An uploaded CV the owner switched off must not be discoverable in the payload.
  delete data.resume;
  delete data.userId;
  delete data.deletedBy;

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
