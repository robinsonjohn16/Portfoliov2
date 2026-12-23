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

function escapeXml(s) {
  if (s == null || s === "") return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * GET /portfolio-seo/sitemap (internal rewrite from /sitemap.xml on portfolio subdomain)
 * Serves sitemap.xml for user portfolio sites. Uses Host header to resolve portfolio.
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
      .select("status visibility deletedAt updatedAt")
      .lean();
    if (
      !portfolio ||
      portfolio.deletedAt ||
      portfolio.status !== "published" ||
      (portfolio.visibility ?? "public") !== "public"
    ) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const lastmod =
      portfolio.updatedAt instanceof Date
        ? portfolio.updatedAt.toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      `  <url>`,
      `    <loc>${escapeXml(origin)}/</loc>`,
      `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
      `    <changefreq>weekly</changefreq>`,
      `    <priority>1.0</priority>`,
      `  </url>`,
      "</urlset>",
    ].join("\n");

    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch (err) {
    console.error("[portfolio-seo/sitemap]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
