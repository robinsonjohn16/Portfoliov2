'use client';

import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, Users, Clock, MousePointer2, ArrowUpRight, ArrowDownRight, MoreHorizontal } from "lucide-react";
import { LoadingPage, LoadingSpinner } from "@/components/ui/Loading";
import { getPortfolioSubdomainHost } from "@/lib/portfolio-url";
import { useDashboard } from "../DashboardContext";

const PERIODS = [
  { label: "Day", days: 1 },
  { label: "Week", days: 7 },
  { label: "Month", days: 30 },
  { label: "Year", days: 365 },
];

function formatNumber(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "k";
  return String(n);
}

function formatDateLabel(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function AnalyticsPage() {
  const { portfolios } = useDashboard();
  const [periodDays, setPeriodDays] = useState(7);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/analytics?period=${periodDays}`);
      if (!res.ok) throw new Error("Failed to load analytics");
      const json = await res.json();
      setData(json);
    } catch (e) {
      setError(e.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [periodDays]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const chartData = (data?.chart || []).map((d) => ({
    name: formatDateLabel(d.date),
    views: d.views,
    visitors: d.visitors,
  }));

  const totals = data?.totals || { views: 0, uniqueVisitors: 0 };
  const byPortfolio = data?.byPortfolio || [];
  const trafficSources = data?.trafficSources || [];
  const topPages = data?.topPages || [];
  const hasAnyData = totals.views > 0 || totals.uniqueVisitors > 0;

  if (loading && !data) {
    return <LoadingPage message="Loading analytics…" />;
  }

  const metrics = [
    { label: "Total Views", value: hasAnyData ? formatNumber(totals.views) : "0", trend: null, icon: TrendingUp, color: "text-accent", bg: "bg-accent-muted" },
    { label: "Unique Visitors", value: hasAnyData ? formatNumber(totals.uniqueVisitors) : "0", trend: null, icon: Users, color: "text-accent", bg: "bg-accent-muted" },
    { label: "Top Portfolio", value: byPortfolio[0]?.title ? (byPortfolio[0].views ? formatNumber(byPortfolio[0].views) + " views" : "—") : "—", trend: null, icon: Clock, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
    { label: "Traffic Sources", value: trafficSources.length ? trafficSources.length + " sources" : "—", trend: null, icon: MousePointer2, color: "text-accent", bg: "bg-accent-muted", trendDownIsGood: true },
  ];

  return (
    <div className="space-y-10 pb-10 w-full">
      <div>
        <h1 className="font-sans text-4xl font-extrabold text-ink mb-2 tracking-tight transition-colors">Performance</h1>
        <p className="text-muted font-medium text-lg transition-colors">Detailed insights into your portfolio audience and reach.</p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-300 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, i) => {
          const isUp = metric.trend?.startsWith("+");
          const isGood = metric.trend == null || (isUp && !metric.trendDownIsGood) || (!isUp && metric.trendDownIsGood);
          return (
            <motion.div key={metric.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-surface p-6 rounded-2xl border border-border shadow-sm transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${metric.bg} ${metric.color} transition-colors`}>
                  <metric.icon className="w-6 h-6" />
                </div>
                {metric.trend != null && (
                  <div className={`flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-full ${isGood ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400" : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400"} transition-colors`}>
                    {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {metric.trend}
                </div>
                )}
              </div>
              <p className="text-muted text-[10px] font-bold uppercase tracking-widest mb-1 transition-colors">{metric.label}</p>
              <h3 className="text-2xl font-bold text-ink tracking-tight transition-colors">{metric.value}</h3>
            </motion.div>
          );
        })}
      </div>

      <div className="bg-surface p-8 rounded-2xl border border-border shadow-sm transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h2 className="text-2xl font-bold text-ink mb-1 tracking-tight transition-colors">Visitors & Views</h2>
            <p className="text-muted text-sm font-medium transition-colors">
              {periodDays === 1 ? "Today" : periodDays === 7 ? "Last 7 days" : periodDays === 30 ? "Last 30 days" : "Last 365 days"}
            </p>
          </div>
          <div className="flex items-center gap-2 p-1 bg-subtle rounded-xl self-start transition-colors border border-border">
            {PERIODS.map(({ label, days }) => (
              <button
                key={label}
                type="button"
                onClick={() => setPeriodDays(days)}
                className={`px-4 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${periodDays === days ? "bg-surface text-ink shadow-sm border border-border" : "text-muted hover:text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="h-80 w-full">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center gap-4">
              <LoadingSpinner size="lg" />
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-sm font-medium text-muted animate-pulse transition-colors"
              >
                Loading analytics…
              </motion.p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.05} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" className="transition-colors" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: "#a8a29e" }} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: "#a8a29e" }} />
                <Tooltip contentStyle={{ borderRadius: "16px", backgroundColor: "var(--color-bg, white)", border: "1px solid var(--color-border, #e7e5e4)", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)", padding: "12px" }} wrapperStyle={{ outline: "none" }} itemStyle={{ fontSize: "12px", fontWeight: 600 }} labelStyle={{ fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#a8a29e" }} />
                <Area type="monotone" dataKey="views" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                <Area type="monotone" dataKey="visitors" stroke="#06b6d4" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorVisitors)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-surface p-8 rounded-2xl border border-border shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-ink tracking-tight transition-colors">Your Rankings</h2>
            <button className="text-muted hover:text-ink transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-6">
            {byPortfolio.slice(0, 5).map((p, i) => (
              <div key={p.id} className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-colors border ${i === 0 ? "bg-accent-muted text-accent border-accent/15" : "bg-subtle text-muted border-border"}`}>
                    {i + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink group-hover:text-accent transition-colors truncate">{p.title}</p>
                    <p className="text-[11px] text-muted font-medium truncate uppercase tracking-widest transition-colors">{getPortfolioSubdomainHost(p.slug)}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-sm font-bold text-ink transition-colors block">{formatNumber(p.views)} views</span>
                  {p.uniqueVisitors != null && <span className="text-[10px] text-muted font-medium transition-colors">{formatNumber(p.uniqueVisitors)} visitors</span>}
                </div>
              </div>
            ))}
            {!loading && byPortfolio.length === 0 && (
              <div className="text-center py-10 bg-subtle/60 rounded-2xl border border-dashed border-border transition-colors">
                <Users className="w-10 h-10 text-muted mx-auto mb-3 opacity-40" />
                <p className="text-sm text-muted font-medium">No site data yet. Traffic will appear here once visitors hit your portfolio.</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-surface p-8 rounded-2xl border border-border shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-ink tracking-tight transition-colors">Traffic Sources</h2>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-[10px] font-bold text-muted uppercase tracking-widest transition-colors">Selected period</span>
            </div>
          </div>
          <div className="space-y-6">
            {trafficSources.length === 0 && !loading && (
              <p className="text-sm text-muted">No referrer data yet.</p>
            )}
            {trafficSources.map((item, i) => (
              <div key={i} className="group">
                <div className="flex justify-between items-end text-sm mb-2">
                  <div>
                    <span className="font-bold text-ink group-hover:text-accent transition-colors">{item.source === "direct" ? "Direct" : item.source}</span>
                    <p className="text-[10px] text-muted font-medium transition-colors">{item.count} visits</p>
                  </div>
                  <span className="text-sm font-bold text-ink bg-subtle px-2 py-1 rounded-lg border border-border transition-colors">{item.percent}%</span>
                </div>
                <div className="w-full h-2.5 bg-subtle rounded-full overflow-hidden p-0.5 border border-border transition-colors">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${item.percent}%` }} transition={{ duration: 0.8, delay: i * 0.1 }} className="h-full bg-accent rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {topPages.length > 0 && (
        <div className="bg-surface p-8 rounded-2xl border border-border shadow-sm transition-colors">
          <h2 className="text-xl font-bold text-ink tracking-tight transition-colors mb-6">Top Pages</h2>
          <div className="space-y-4">
            {topPages.map((page, i) => (
              <div key={page.path} className="flex items-center justify-between">
                <p className="text-sm font-medium text-ink truncate transition-colors">{page.path || "/"}</p>
                <span className="text-sm font-bold text-muted shrink-0 ml-2">{formatNumber(page.count)} views</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
