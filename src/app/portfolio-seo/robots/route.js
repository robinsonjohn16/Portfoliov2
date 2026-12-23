import { NextResponse } from "next/server";
import { headers } from "next/headers";
import connectDB from "@/lib/db";
import { Domain } from "@/models/domain.model";
import { Portfolio } from "@/models/portfolio.model";
import { APP_CONFIG } from "@/lib/config";

const MAIN_DOMAIN = APP_CONFIG.mainDomain;

/** Same rule as the page: a custom domain must be proven before it is served. */
const servable = { $or: [{ type: "subdomain" }, { verified: true }] };

function extractSubdomain(host) {
  const rootDomain = MAIN_DOMAIN.split(":")[0];
  const hostWithoutPort = (host || "").split(":")[0].toLowerCase();
  if (hostWithoutPort.endsWith(`.${rootDomain}`)) {
    return hostWithoutPort.slice(0, -(rootDomain.length + 1));
  }
  return null;
}

/**
 * GET /portfolio-seo/robots (internal rewrite from /robots.txt on portfolio subdomain)
 * Serves robots.txt for user portfolio sites. Uses Host header to resolve portfolio.
 */
export async function GET(request) {
  try {
    const headersList = await headers();
    const host = (headersList.get("host") || "").trim().toLowerCase();
    const protocol = headersList.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
    const origin = `${protocol}://${host}`;

    if (host === MAIN_DOMAIN) {
      return new NextResponse("Not Found", { status: 404 });
    }

    await connectDB();

    const hostWithoutPort = host.split(":")[0];
    let domainDoc = await Domain.findOne({ domain: host, ...servable }).lean();
    if (!domainDoc) {
      domainDoc = await Domain.findOne({ domain: hostWithoutPort, ...servable }).lean();
    }
    if (!domainDoc) {
      const subdomain = extractSubdomain(host);
      if (subdomain) {
        domainDoc = await Domain.findOne({ slug: subdomain, type: "subdomain" }).lean();
      }
    }

    if (!domainDoc) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const portfolio = await Portfolio.findById(domainDoc.portfolioId)
      .select("status deletedAt")
      .lean();
    if (!portfolio || portfolio.deletedAt || portfolio.status !== "published") {
      return new NextResponse("Not Found", { status: 404 });
    }

    const robots = [
      "User-agent: *",
      "Allow: /",
      "",
      `Sitemap: ${origin}/sitemap.xml`,
    ].join("\n");

    return new NextResponse(robots, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch (err) {
    console.error("[portfolio-seo/robots]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
