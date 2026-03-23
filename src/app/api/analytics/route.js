import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { AnalyticsDaily } from "@/models/analytics-daily.model";

/**
 * GET /api/analytics?period=7|30|90
 * Returns aggregated analytics for the current user's portfolios.
 * Reads only from AnalyticsDaily (no raw events).
 */
export async function GET(request) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = Math.min(365, Math.max(1, parseInt(searchParams.get("period") || "7", 10)));
    const days = [];
    for (let i = period - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().slice(0, 10));
    }

    await connectDB();

    const portfolios = await Portfolio.find({ userId: token.id })
      .select("_id title")
      .lean();
    const portfolioIds = portfolios.map((p) => p._id);

    const subdomainDomains = await Domain.find({
      portfolioId: { $in: portfolioIds },
      type: "subdomain",
    })
      .select("portfolioId slug")
      .lean();
    const slugByPortfolioId = {};
    subdomainDomains.forEach((d) => {
      slugByPortfolioId[d.portfolioId.toString()] = d.slug ?? "";
    });

    if (portfolioIds.length === 0) {
      return NextResponse.json({
        chart: days.map((d) => ({ date: d, views: 0, visitors: 0 })),
        totals: { views: 0, uniqueVisitors: 0 },
        byPortfolio: [],
        topPages: [],
        trafficSources: [],
      });
    }

    const dailyDocs = await AnalyticsDaily.find({
      portfolioId: { $in: portfolioIds },
      date: { $in: days },
    }).lean();

    const chartByDate = {};
    days.forEach((d) => {
      chartByDate[d] = { date: d, views: 0, visitors: 0 };
    });
    const portfolioViews = {};
    const portfolioVisitors = {};
    let totalViews = 0;
    let totalUnique = 0;
    const allPageCounts = {};
    const allReferrerCounts = {};

    for (const doc of dailyDocs) {
      const d = doc.date;
      const pid = doc.portfolioId.toString();
      if (chartByDate[d]) {
        chartByDate[d].views += doc.views || 0;
        chartByDate[d].visitors += doc.uniqueVisitors || 0;
      }
      totalViews += doc.views || 0;
      totalUnique += doc.uniqueVisitors || 0;
      portfolioViews[pid] = (portfolioViews[pid] || 0) + (doc.views || 0);
      portfolioVisitors[pid] = (portfolioVisitors[pid] || 0) + (doc.uniqueVisitors || 0);
      const pc = doc.pageCounts || {};
      for (const [k, v] of Object.entries(pc)) allPageCounts[k] = (allPageCounts[k] || 0) + v;
      const rc = doc.referrerCounts || {};
      for (const [k, v] of Object.entries(rc)) allReferrerCounts[k] = (allReferrerCounts[k] || 0) + v;
    } 

    const chart = days.map((d) => chartByDate[d] || { date: d, views: 0, visitors: 0 });
    const byPortfolio = portfolios.map((p) => {
      const id = p._id.toString();
      return {
        id,
        title: p.title,
        slug: slugByPortfolioId[id] ?? "",
        views: portfolioViews[id] || 0,
        uniqueVisitors: portfolioVisitors[id] || 0,
      };
    }).sort((a, b) => (b.views || 0) - (a.views || 0));

    const decodePathKey = (k) => (k === "_" ? "/" : "/" + k.replace(/_/g, "/").replace(/~/g, "."));
    /** Normalize path for display: /portfolio/slug or /portfolio/slug/ → "/" (portfolio home) */
    const displayPath = (raw) => {
      const p = raw.startsWith("/") ? raw : decodePathKey(raw);
      if (/^\/portfolio\/[^/]+\/?$/.test(p)) return "/";
      return p;
    };
    const pathCounts = {};
    for (const [key, count] of Object.entries(allPageCounts)) {
      const path = key.startsWith("/") ? key : decodePathKey(key);
      const display = displayPath(path);
      pathCounts[display] = (pathCounts[display] || 0) + count;
    }
    const topPages = Object.entries(pathCounts)
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const trafficSources = Object.entries(allReferrerCounts)
      .map(([source, count]) => ({ source: source.replace(/_/g, "."), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const totalForSources = trafficSources.reduce((s, t) => s + t.count, 0);
    const trafficWithPercent = trafficSources.map((t) => ({
      ...t,
      percent: totalForSources ? Math.round((100 * t.count) / totalForSources) : 0,
    }));

    return NextResponse.json({
      chart,
      totals: { views: totalViews, uniqueVisitors: totalUnique },
      byPortfolio,
      topPages,
      trafficSources: trafficWithPercent,
    });
  } catch (error) {
    console.error("[GET /api/analytics]", error);
    return NextResponse.json(
      { error: "Failed to load analytics." },
      { status: 500 }
    );
  }
}
