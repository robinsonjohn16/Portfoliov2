import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/api-helpers";
import connectDB from "@/lib/db";
import { Domain } from "@/models/domain.model";
import { Portfolio } from "@/models/portfolio.model";
import { APP_CONFIG } from "@/lib/config";

const HOSTNAME_RE = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/;

/** Our own hosts are never "custom": claiming one would hijack someone's subdomain. */
function isOwnHost(hostname) {
  return [APP_CONFIG.mainDomain, APP_CONFIG.rootDomain, APP_CONFIG.brandDomain]
    .map((d) => d.split(":")[0])
    .some((d) => hostname === d || hostname.endsWith(`.${d}`));
}

function dnsRecordsFor(domainName) {
  const host = APP_CONFIG.mainDomain.split(":")[0];
  return [
    { type: "CNAME", host: "www", value: host },
    { type: "CNAME", host: "@", value: host },
    { type: "TXT", host: "_folio", value: `folio-verify=${domainName}` },
  ];
}

// GET /api/domains — list all domains for the authenticated user
export async function GET(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();

    const domains = await Domain.find({ userId })
      .populate("portfolioId", "title")
      .sort({ createdAt: -1 })
      .lean();

    const portfolioIds = [...new Set(domains.map((d) => d.portfolioId?._id).filter(Boolean))];
    const subdomains = await Domain.find({
      portfolioId: { $in: portfolioIds },
      type: "subdomain",
    })
      .select("portfolioId slug")
      .lean();
    const slugByPortfolioId = {};
    subdomains.forEach((sd) => {
      slugByPortfolioId[sd.portfolioId.toString()] = sd.slug ?? "";
    });

    return NextResponse.json({
      domains: domains.map((d) => ({
        id: d._id.toString(),
        domain: d.domain,
        slug: d.slug,
        type: d.type,
        isPrimary: d.isPrimary,
        verified: d.verified,
        redirectTo: d.redirectTo,
        dns: d.type === "custom" ? dnsRecordsFor(d.domain) : [],
        portfolio: d.portfolioId
          ? {
              id: d.portfolioId._id?.toString(),
              title: d.portfolioId.title,
              slug: slugByPortfolioId[d.portfolioId._id.toString()] ?? "",
            }
          : null,
        createdAt: d.createdAt,
      })),
    });
  } catch (error) {
    console.error("[GET /api/domains]", error);
    return NextResponse.json({ error: "Failed to fetch domains." }, { status: 500 });
  }
}

// POST /api/domains — connect a custom domain to a portfolio
export async function POST(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const { domain, portfolioId } = body;
    if (typeof domain !== "string" || !domain.trim() || !portfolioId) {
      return NextResponse.json({ error: "domain and portfolioId are required." }, { status: 400 });
    }

    const normalizedDomain = domain.trim().toLowerCase();
    if (!HOSTNAME_RE.test(normalizedDomain) || isOwnHost(normalizedDomain)) {
      return NextResponse.json({ error: "Enter a valid domain you own, like example.com." }, { status: 400 });
    }

    await connectDB();

    // Verify portfolio ownership
    const portfolio = await Portfolio.findById(portfolioId);
    if (!portfolio || portfolio.deletedAt || portfolio.userId.toString() !== userId) {
      return NextResponse.json({ error: "Portfolio not found or not yours." }, { status: 404 });
    }

    const subdomainDomain = await Domain.findOne({ portfolioId, type: "subdomain" }).select("slug").lean();
    const portfolioSlug = subdomainDomain?.slug ?? "";

    // Taken when someone proved they own it, or by this account. An unproven claim
    // by a stranger must not lock the real owner out.
    const existing = await Domain.findOne({
      domain: normalizedDomain,
      $or: [{ verified: true }, { userId }],
    });
    if (existing) {
      return NextResponse.json({ error: "This domain is already connected." }, { status: 409 });
    }

    const newDomain = await Domain.create({
      domain: normalizedDomain,
      slug: portfolioSlug,
      portfolioId,
      userId,
      type: "custom",
      isPrimary: false,
      verified: false,
    });

    return NextResponse.json({
      success: true,
      domain: {
        id: newDomain._id.toString(),
        domain: newDomain.domain,
        type: newDomain.type,
        verified: newDomain.verified,
        portfolioId: portfolioId.toString(),
        dns: dnsRecordsFor(newDomain.domain),
      },
    });
  } catch (error) {
    console.error("[POST /api/domains]", error);
    return NextResponse.json({ error: "Failed to connect domain." }, { status: 500 });
  }
}
