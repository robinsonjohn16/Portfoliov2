import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { AnalyticsDaily } from "@/models/analytics-daily.model";
import { AnalyticsEvent } from "@/models/analytics-event.model";
import { getAuthenticatedUserId, apiError, checkRateLimit } from "@/lib/api-helpers";

// GET /api/analytics?period=1-365
export async function GET(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    if (!checkRateLimit(userId)) {
      return apiError("Too many requests. Please wait a moment.", 429);
    }

    const { searchParams } = new URL(request.url);
    const rawPeriod = parseInt(searchParams.get("period") || "7", 10);
    if (isNaN(rawPeriod) || rawPeriod < 1 || rawPeriod > 365) {
      return apiError("period must be an integer between 1 and 365.");
    }
    const period = rawPeriod;

    const utcDay = (daysAgo) =>
      new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);

    // Current period days (UTC, matching the worker).
    const days = [];
    for (let i = period - 1; i >= 0; i--) {
      days.push(utcDay(i));
    }

    // Previous period days (same length, immediately before)
    const prevDays = [];
    for (let i = period * 2 - 1; i >= period; i--) {
      prevDays.push(utcDay(i));
    }

    await connectDB();

    const portfolios = await Portfolio.find({ userId, deletedAt: null }).select("_id title").lean();
    const portfolioIds = portfolios.map((p) => p._id);

    const empty = {
      chart: days.map((d) => ({ date: d, views: 0, visitors: 0 })),
      totals: { views: 0, uniqueVisitors: 0, prevViews: 0, prevVisitors: 0 },
      byPortfolio: [],
      topPages: [],
      trafficSources: [],
      deviceBreakdown: [],
      countryBreakdown: [],
      hourBreakdown: [],
      browserBreakdown: [],
      eventBreakdown: [],
    };

    if (portfolioIds.length === 0) return NextResponse.json(empty);

    // Single query covers both current + previous period
    const allDates = [...prevDays, ...days];
    const currentStart = new Date(`${days[0]}T00:00:00.000Z`);
    const previousStart = new Date(`${prevDays[0]}T00:00:00.000Z`);
    const currentEnd = new Date(`${days[days.length - 1]}T00:00:00.000Z`);
    currentEnd.setUTCDate(currentEnd.getUTCDate() + 1);

    const [subdomainDomains, allDocs, currentUniqueKeys, previousUniqueKeys] = await Promise.all([
      Domain.find({ portfolioId: { $in: portfolioIds }, type: "subdomain" })
        .select("portfolioId slug")
        .lean(),
      AnalyticsDaily.find({ portfolioId: { $in: portfolioIds }, date: { $in: allDates } }).lean(),
      AnalyticsEvent.distinct("visitorKey", {
        portfolioId: { $in: portfolioIds },
        event: "page_view",
        visitorKey: { $ne: "" },
        createdAt: { $gte: currentStart, $lt: currentEnd },
      }),
      AnalyticsEvent.distinct("visitorKey", {
        portfolioId: { $in: portfolioIds },
        event: "page_view",
        visitorKey: { $ne: "" },
        createdAt: { $gte: previousStart, $lt: currentStart },
      }),
    ]);

    const prevDaySet = new Set(prevDays);
    const currDaySet = new Set(days);

    const slugByPortfolioId = {};
    subdomainDomains.forEach((d) => {
      slugByPortfolioId[d.portfolioId.toString()] = d.slug ?? "";
    });

    const chartByDate = {};
    days.forEach((d) => { chartByDate[d] = { date: d, views: 0, visitors: 0 }; });

    const portfolioViews = {};
    const portfolioVisitors = {};

    let totalViews = 0, totalUnique = 0;
    let prevTotalViews = 0, prevTotalUnique = 0;

    const allPageCounts = {};
    const allReferrerCounts = {};
    const allDeviceCounts = { desktop: 0, mobile: 0, tablet: 0 };
    const allCountryCounts = {};
    const allHourCounts = {};
    const allBrowserCounts = {};
    const allEventCounts = {};

    for (const doc of allDocs) {
      const isCurr = currDaySet.has(doc.date);
      const isPrev = prevDaySet.has(doc.date);
      const pid = doc.portfolioId.toString();

      if (isCurr) {
        if (chartByDate[doc.date]) {
          chartByDate[doc.date].views    += doc.views || 0;
          chartByDate[doc.date].visitors += doc.uniqueVisitors || 0;
        }
        totalViews  += doc.views || 0;
        portfolioViews[pid]    = (portfolioViews[pid]    || 0) + (doc.views || 0);
        portfolioVisitors[pid] = (portfolioVisitors[pid] || 0) + (doc.uniqueVisitors || 0);

        for (const [k, v] of Object.entries(doc.pageCounts     || {})) allPageCounts[k]     = (allPageCounts[k]     || 0) + v;
        for (const [k, v] of Object.entries(doc.referrerCounts || {})) allReferrerCounts[k]  = (allReferrerCounts[k]  || 0) + v;
        const dc = doc.deviceCounts || {};
        allDeviceCounts.desktop += dc.desktop || 0;
        allDeviceCounts.mobile  += dc.mobile  || 0;
        allDeviceCounts.tablet  += dc.tablet  || 0;
        for (const [k, v] of Object.entries(doc.countryCounts  || {})) allCountryCounts[k]  = (allCountryCounts[k]  || 0) + v;
        for (const [k, v] of Object.entries(doc.hourCounts     || {})) allHourCounts[k]     = (allHourCounts[k]     || 0) + v;
        for (const [k, v] of Object.entries(doc.browserCounts  || {})) allBrowserCounts[k]  = (allBrowserCounts[k]  || 0) + v;
        for (const [k, v] of Object.entries(doc.eventCounts || {})) allEventCounts[k] = (allEventCounts[k] || 0) + v;
      } else if (isPrev) {
        prevTotalViews  += doc.views || 0;
      }
    }
    totalUnique = currentUniqueKeys.length;
    prevTotalUnique = previousUniqueKeys.length;

    const chart = days.map((d) => chartByDate[d] || { date: d, views: 0, visitors: 0 });

    const byPortfolio = portfolios
      .map((p) => {
        const id = p._id.toString();
        return { id, title: p.title, slug: slugByPortfolioId[id] ?? "", views: portfolioViews[id] || 0, uniqueVisitors: portfolioVisitors[id] || 0 };
      })
      .sort((a, b) => b.views - a.views);

    const decodePathKey = (k) => (k === "_" ? "/" : "/" + k.replace(/_/g, "/").replace(/~/g, "."));
    const decodeMapKey = (key) => {
      if (!key.startsWith("b64_")) return key;
      try {
        return Buffer.from(key.slice(4), "base64url").toString("utf8");
      } catch {
        return key;
      }
    };
    const displayPath = (raw) => {
      const p = raw.startsWith("/") ? raw : decodePathKey(raw);
      if (/^\/portfolio\/[^/]+\/?$/.test(p)) return "/";
      return p;
    };
    const pathCounts = {};
    for (const [key, count] of Object.entries(allPageCounts)) {
      const decoded = decodeMapKey(key);
      const display = displayPath(decoded.startsWith("/") ? decoded : decodePathKey(decoded));
      pathCounts[display] = (pathCounts[display] || 0) + count;
    }
    const topPages = Object.entries(pathCounts)
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const trafficSources = Object.entries(allReferrerCounts)
      .map(([source, count]) => ({
        source: source.startsWith("b64_")
          ? decodeMapKey(source)
          : source.replace(/_/g, "."),
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    const totalForSources = trafficSources.reduce((s, t) => s + t.count, 0);
    const trafficWithPercent = trafficSources.map((t) => ({
      ...t, percent: totalForSources ? Math.round((100 * t.count) / totalForSources) : 0,
    }));

    const deviceTotal = allDeviceCounts.desktop + allDeviceCounts.mobile + allDeviceCounts.tablet;
    const deviceBreakdown = [
      { name: "Desktop", count: allDeviceCounts.desktop, pct: deviceTotal ? Math.round((allDeviceCounts.desktop / deviceTotal) * 100) : 0 },
      { name: "Mobile",  count: allDeviceCounts.mobile,  pct: deviceTotal ? Math.round((allDeviceCounts.mobile  / deviceTotal) * 100) : 0 },
      { name: "Tablet",  count: allDeviceCounts.tablet,  pct: deviceTotal ? Math.round((allDeviceCounts.tablet  / deviceTotal) * 100) : 0 },
    ];

    const countryTotal = Object.values(allCountryCounts).reduce((s, v) => s + v, 0);
    const countryBreakdown = Object.entries(allCountryCounts)
      .filter(([cc]) => cc && cc !== "XX")
      .map(([country, count]) => ({ country, count, pct: countryTotal ? Math.round((count / countryTotal) * 100) : 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Hour breakdown: array[0..23] with count
    const hourBreakdown = Array.from({ length: 24 }, (_, h) => ({
      hour: h,
      count: allHourCounts[String(h)] || 0,
    }));

    const browserTotal = Object.values(allBrowserCounts).reduce((s, v) => s + v, 0);
    const browserBreakdown = Object.entries(allBrowserCounts)
      .map(([browser, count]) => ({ browser, count, pct: browserTotal ? Math.round((count / browserTotal) * 100) : 0 }))
      .sort((a, b) => b.count - a.count);

    const EVENT_LABELS = {
      contact_click: "Contact clicks",
      resume_download: "Resume downloads",
      project_click: "Project clicks",
      service_click: "Service clicks",
      form_submit: "Form submissions",
    };
    const eventBreakdown = Object.entries(EVENT_LABELS).map(([event, label]) => ({
      event,
      label,
      count: allEventCounts[event] || 0,
    }));

    return NextResponse.json({
      chart,
      totals: { views: totalViews, uniqueVisitors: totalUnique, prevViews: prevTotalViews, prevVisitors: prevTotalUnique },
      byPortfolio,
      topPages,
      trafficSources: trafficWithPercent,
      deviceBreakdown,
      countryBreakdown,
      hourBreakdown,
      browserBreakdown,
      eventBreakdown,
    });
  } catch (error) {
    console.error("[GET /api/analytics]", error);
    return apiError("Failed to load analytics.", 500);
  }
}
