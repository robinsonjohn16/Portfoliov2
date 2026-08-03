import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getRedis, ANALYTICS_QUEUE_KEY } from "@/lib/redis";
import { APP_CONFIG } from "@/lib/config";
import {
  createVisitorKey,
  isBotUserAgent,
} from "@/lib/analytics-events";

const MAIN_DOMAIN = APP_CONFIG.mainDomain;

// Paths that must never be rewritten regardless of host
const SKIP_PREFIXES = [
  "/api/auth",  // NextAuth OAuth callbacks, CSRF, session endpoints
  "/api/analytics/collect",
  "/_next",
  "/favicon",
  "/templates", // template fonts + static assets (troika Text loads these)
  "/uploads",   // portfolio media
];

export function extractSubdomain(host) {
  const rootDomain = MAIN_DOMAIN.split(":")[0];
  const hostWithoutPort = host.split(":")[0];
  if (hostWithoutPort.endsWith(`.${rootDomain}`)) {
    return hostWithoutPort.slice(0, -(rootDomain.length + 1));
  }
  return null;
}

function getSubdomainRedirectUrl(request, slug) {
  const host = (request.headers.get("host") || "").trim().toLowerCase();
  const rootDomain = MAIN_DOMAIN.split(":")[0];
  const portPart = MAIN_DOMAIN.includes(":") ? ":" + MAIN_DOMAIN.split(":")[1] : "";
  const protocol = request.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${protocol}://${slug}.${rootDomain}${portPart}`;
}

/** Queue a privacy-reduced page view. Raw IP never leaves this request. */
async function pushAnalyticsEvent(request, host, pathname) {
  const redis = getRedis();
  if (!redis) return;
  const referrer = request.headers.get("referer") || request.headers.get("referrer") || "";
  const userAgent = request.headers.get("user-agent") || "";
  if (isBotUserAgent(userAgent)) return;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "";
  const cfCountry = request.headers.get("cf-ipcountry") || "";
  const visitorKey = await createVisitorKey(ip, userAgent);
  const payload = JSON.stringify({
    event: "page_view",
    host: host.trim().toLowerCase(),
    path: pathname || "/",
    referrer: referrer.slice(0, 512),
    userAgent: userAgent.slice(0, 512),
    visitorKey,
    cf_country: cfCountry.slice(0, 4),
    ts: Date.now(),
  });
  await redis.rpush(ANALYTICS_QUEUE_KEY, payload);
}

export async function proxy(request, context) {
  const host = (request.headers.get("host") || "").trim().toLowerCase();
  const { pathname } = request.nextUrl;

  const isMainSite = host === MAIN_DOMAIN;
  const shouldSkip = SKIP_PREFIXES.some((p) => pathname.startsWith(p));

  // Portfolios must only load on subdomain: redirect /portfolio/[slug] on main site to subdomain
  // Exception: ?__preview=1 allows the dashboard to render the portfolio inline (iframe preview).
  if (isMainSite && !shouldSkip && pathname.startsWith("/portfolio/")) {
    const isPreview = request.nextUrl.searchParams.get("__preview") === "1";
    if (!isPreview) {
      const slugSegment = pathname.slice("/portfolio/".length).split("/")[0];
      if (slugSegment) {
        const redirectUrl = getSubdomainRedirectUrl(request, slugSegment);
        return NextResponse.redirect(redirectUrl, 302);
      }
    }
  }

  if (isMainSite || shouldSkip) {
    // Dashboard (and nested routes) require a signed-in session (NextAuth JWT).
    if (isMainSite && !shouldSkip && pathname.startsWith("/dashboard")) {
      const secret = process.env.NEXTAUTH_SECRET;
      if (!secret) {
        console.error(
          "[middleware] NEXTAUTH_SECRET is required to protect /dashboard"
        );
        return NextResponse.redirect(
          new URL("/login?error=Configuration", request.url)
        );
      }
      const token = await getToken({ req: request, secret });
      if (!token) {
        const login = new URL("/login", request.url);
        login.searchParams.set(
          "callbackUrl",
          `${pathname}${request.nextUrl.search}`
        );
        return NextResponse.redirect(login);
      }
    }
    return NextResponse.next();
  }

  // Custom domain or subdomain → portfolio traffic
  const subdomain = extractSubdomain(host);
  const slug = subdomain || host;

  // SEO routes are machine traffic and must not inflate customer analytics.
  if (pathname === "/robots.txt") {
    const url = request.nextUrl.clone();
    url.pathname = "/portfolio-seo/robots";
    return NextResponse.rewrite(url);
  }
  if (pathname === "/sitemap.xml") {
    const url = request.nextUrl.clone();
    url.pathname = "/portfolio-seo/sitemap";
    return NextResponse.rewrite(url);
  }

  const isPreview = request.nextUrl.searchParams.get("__preview") === "1";
  if (request.method === "GET" && !isPreview) {
    const task = pushAnalyticsEvent(request, host, pathname).catch(() => {});
    if (context?.waitUntil) context.waitUntil(task);
  }

  // Public resume page (src/app/resume/route.js) resolves the portfolio from
  // the host itself — let it through untouched, after the analytics push
  // above so a resume view still counts as a real portfolio event.
  if (pathname === "/resume") {
    return NextResponse.next();
  }

  if (!pathname.startsWith("/portfolio/")) {
    const url = request.nextUrl.clone();
    url.pathname = `/portfolio/${encodeURIComponent(slug)}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Skip Next internals and static asset extensions — especially fonts.
     * Subdomain traffic rewrites every other path to /portfolio/[slug]; if a
     * .woff/.ttf request is rewritten, troika receives HTML and the WebGL
     * scene never paints text.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2|ttf|otf|eot|map)).*)",
  ],
};
