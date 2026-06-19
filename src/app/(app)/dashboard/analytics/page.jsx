'use client';

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import {
  Eye, Users, Clock, Activity, FolderOpen,
  Share2, Download, ChevronDown, ArrowUpRight, ArrowDownRight, Calendar,
  Home, Briefcase, User, Phone, Monitor, Smartphone, Tablet,
  Globe, BarChart2, Chrome, Layers,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { LoadingPage, LoadingSpinner } from "@/components/ui/Loading";

const AnalyticsAreaChart = dynamic(
  () => import("./_components/AnalyticsAreaChart"),
  { ssr: false, loading: () => null }
);

const PERIODS = [
  { label: "7D",  days: 7   },
  { label: "30D", days: 30  },
  { label: "90D", days: 90  },
  { label: "1Y",  days: 365 },
];

const SOURCE_COLORS  = ["#8b5cf6","#3b82f6","#10b981","#f59e0b","#64748b"];
const DEVICE_COLORS  = { Desktop:"#8b5cf6", Mobile:"#3b82f6", Tablet:"#10b981" };
const BROWSER_COLORS = { Chrome:"#f59e0b", Firefox:"#f97316", Safari:"#3b82f6", Edge:"#0ea5e9", Opera:"#e11d48", Other:"#64748b" };
const PAGE_ICONS     = { "/": Home, "/projects": Briefcase, "/about": User, "/contact": Phone };

const COUNTRY_NAMES = {
  US:"United States", IN:"India", GB:"United Kingdom", CA:"Canada",
  AU:"Australia", DE:"Germany", FR:"France", BR:"Brazil", MX:"Mexico",
  JP:"Japan", KR:"South Korea", SG:"Singapore", NL:"Netherlands",
  ES:"Spain", IT:"Italy", PL:"Poland", RU:"Russia", TR:"Turkey",
  SA:"Saudi Arabia", AE:"UAE", PK:"Pakistan", BD:"Bangladesh",
  NG:"Nigeria", ZA:"South Africa", PH:"Philippines", ID:"Indonesia",
  TH:"Thailand", VN:"Vietnam", AR:"Argentina", CO:"Colombia",
  EG:"Egypt", GH:"Ghana", MY:"Malaysia", UA:"Ukraine", SE:"Sweden",
  NO:"Norway", DK:"Denmark", FI:"Finland", CH:"Switzerland", AT:"Austria",
};

function toFlag(cc) {
  if (!cc || cc.length !== 2) return "🌐";
  return cc.toUpperCase().replace(/./g, c => String.fromCodePoint(c.charCodeAt(0) + 127397));
}

function fmt(n) {
  if (!n && n !== 0) return "—";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return String(n);
}
function fmtDate(s) {
  return new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function calcChange(curr, prev) {
  if (prev === 0 && curr === 0) return null;
  if (prev === 0) return { label: "+100%", up: true };
  const pct = ((curr - prev) / prev * 100);
  return { label: (pct >= 0 ? "+" : "") + pct.toFixed(1) + "%", up: pct >= 0 };
}

/* Real sparkline from data array */
function DataSparkline({ data, dataKey, color }) {
  const vals = (data || []).map((d) => d[dataKey] || 0);
  if (vals.length < 2 || vals.every((v) => v === 0)) {
    const path = "M0,18 C10,15 15,8 25,10 C35,12 40,5 50,7 C60,9 65,4 75,6 C85,8 90,3 100,5";
    const id = `sg${color.replace("#","")}`;
    return (
      <svg viewBox="0 0 100 24" className="w-full h-8" preserveAspectRatio="none">
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.15} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient></defs>
        <path d={`${path} L100,24 L0,24 Z`} fill={`url(#${id})`} />
        <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeOpacity={0.4} />
      </svg>
    );
  }
  const max = Math.max(...vals, 1);
  const pts = vals.map((v, i) => {
    const x = (i / (vals.length - 1)) * 100;
    const y = 20 - (v / max) * 16;
    return [x, y];
  });
  const line = "M" + pts.map(([x,y]) => `${x},${y}`).join(" L");
  const fill = line + ` L${pts[pts.length-1][0]},24 L${pts[0][0]},24 Z`;
  const id = `sp${color.replace("#","")}${dataKey}`;
  return (
    <svg viewBox="0 0 100 24" className="w-full h-8" preserveAspectRatio="none">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity={0.28} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </linearGradient></defs>
      <path d={fill} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  );
}

/* Recharts donut */
function Donut({ data, size = 140, inner = 44, outer = 62 }) {
  return (
    <ResponsiveContainer width={size} height={size}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={inner} outerRadius={outer}
          dataKey="value" strokeWidth={0} paddingAngle={2}>
          {data.map((e, i) => <Cell key={i} fill={e.color} />)}
        </Pie>
        <Tooltip
          contentStyle={{ background:"var(--tooltip-bg,#fff)", border:"1px solid rgba(0,0,0,0.08)", borderRadius:"8px", color:"inherit", fontSize:"12px" }}
          formatter={(v) => [`${v}%`, ""]}
          wrapperStyle={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.12))" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0f0d1f] overflow-hidden ${className}`}>
      {children}
    </div>
  );
}
function CardHeader({ children, action }) {
  return (
    <div className="px-5 py-4 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
      <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">{children}</h2>
      {action}
    </div>
  );
}

function EstBadge() {
  return <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">est.</span>;
}

function ChangeChip({ change }) {
  if (!change) return <span className="text-[11px] text-slate-400">—</span>;
  return (
    <span className={`text-[11px] font-semibold flex items-center gap-0.5 ${change.up ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}`}>
      {change.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
      {change.label}
    </span>
  );
}

export default function AnalyticsPage() {
  const [period,      setPeriod]      = useState(PERIODS[1]);
  const [data,        setData]        = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [chartMetric, setChartMetric] = useState("visitors");
  const [metricOpen,  setMetricOpen]  = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(`/api/analytics?period=${period.days}`);
      const json = await res.json();
      setData(res.ok ? json : null);
    } catch { setData(null); }
    finally  { setLoading(false); }
  }, [period.days]);

  useEffect(() => { load(); }, [load]);

  const chart          = (data?.chart || []).map((d) => ({ name: fmtDate(d.date), views: d.views, visitors: d.visitors }));
  const totals         = data?.totals         || { views: 0, uniqueVisitors: 0, prevViews: 0, prevVisitors: 0 };
  const topPages       = data?.topPages       || [];
  const sources        = data?.trafficSources || [];
  const deviceData     = data?.deviceBreakdown   || [];
  const countryData    = data?.countryBreakdown  || [];
  const hourData       = data?.hourBreakdown     || [];
  const browserData    = data?.browserBreakdown  || [];
  const byPortfolio    = data?.byPortfolio       || [];

  const maxPage = topPages[0]?.count || 1;
  const hasDeviceData = deviceData.some((d) => (d.count || 0) > 0);

  const viewsChange    = calcChange(totals.views, totals.prevViews);
  const visitorsChange = calcChange(totals.uniqueVisitors, totals.prevVisitors);

  const deviceChartData = deviceData.length
    ? deviceData.map((d) => ({ name: d.name, value: d.pct || 0, color: DEVICE_COLORS[d.name] || "#8b5cf6" }))
    : [{ name:"Desktop",value:0,color:"#8b5cf6"},{ name:"Mobile",value:0,color:"#3b82f6"},{ name:"Tablet",value:0,color:"#10b981"}];

  const sourceDonut = sources.length
    ? sources.slice(0,5).map((s,i) => ({ name: s.source === "direct" ? "Direct" : s.source, value: s.percent, color: SOURCE_COLORS[i] }))
    : [{ name:"Direct", value:100, color:SOURCE_COLORS[0] }];

  const browserDonut = browserData.length
    ? browserData.slice(0,5).map((b) => ({ name: b.browser, value: b.pct || 0, color: BROWSER_COLORS[b.browser] || "#64748b" }))
    : [];

  /* Peak hour label */
  const peakHour = hourData.length ? hourData.reduce((a, b) => (a.count >= b.count ? a : b), { hour: 0, count: 0 }) : null;
  const fmtHour = (h) => {
    const ampm = h >= 12 ? "PM" : "AM";
    const h12  = h % 12 || 12;
    return `${h12} ${ampm}`;
  };

  const totalPageViews = topPages.reduce((s, p) => s + p.count, 0);

  const STATS = [
    { label:"Total Views",         value: fmt(totals.views),          change: viewsChange,    color:"#8b5cf6", icon: Eye,        dataKey:"views"    },
    { label:"Unique Visitors",     value: fmt(totals.uniqueVisitors),  change: visitorsChange, color:"#3b82f6", icon: Users,      dataKey:"visitors" },
    { label:"Avg. Session Time",   value: "—",                        change: null,           color:"#f59e0b", icon: Clock,  est: true, dataKey: null },
    { label:"Bounce Rate",         value: "—",                        change: null,           color:"#10b981", icon: Activity, est: true, dataKey: null },
    { label:"Total Page Views",    value: fmt(totalPageViews),        change: viewsChange,    color:"#8b5cf6", icon: FolderOpen, dataKey:"views"   },
  ];

  if (loading && !data) return <LoadingPage message="Loading analytics…" />;

  return (
    <div className="w-full max-w-[1280px] pb-12 space-y-5">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold text-slate-900 dark:text-white tracking-tight">Analytics Overview</h1>
          <p className="text-slate-500 dark:text-slate-400 text-[14px] mt-0.5">Track your portfolio performance and visitor insights.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#13132b] border border-slate-200 dark:border-white/[0.08]">
            <span className="flex items-center gap-1.5 px-3 py-1.5 text-slate-500 dark:text-slate-400 text-[13px]">
              <Calendar className="w-3.5 h-3.5" /> Date Range
            </span>
            {PERIODS.map((p) => (
              <button key={p.days} type="button" onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all ${
                  period.days === p.days
                    ? "bg-violet-600 text-white shadow"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}>
                {p.label}
              </button>
            ))}
          </div>
          <button type="button" className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white dark:bg-[#13132b] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 text-[13px] font-medium hover:border-violet-300 dark:hover:border-white/20 transition-colors">
            <Share2 className="w-3.5 h-3.5" /> Share Report
          </button>
          <button type="button" className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-[13px] font-semibold shadow-lg shadow-violet-600/25 transition-colors">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {STATS.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.05 }}
            className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0f0d1f] p-5 flex flex-col gap-1">
            <div className="flex items-center justify-between mb-1">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background:`${s.color}18` }}>
                <s.icon className="w-4 h-4" style={{ color:s.color }} />
              </div>
              <div className="flex items-center gap-1.5">
                {s.est && <EstBadge />}
                <ChangeChip change={s.change} />
              </div>
            </div>
            <p className="text-[22px] font-bold text-slate-900 dark:text-white tabular-nums leading-none mt-1">{s.value}</p>
            <p className="text-[12px] text-slate-600 dark:text-slate-400 font-medium">{s.label}</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-600">vs prev {period.label} period</p>
            <div className="mt-2">
              {s.dataKey
                ? <DataSparkline data={chart} dataKey={s.dataKey} color={s.color} />
                : <DataSparkline data={[]} dataKey="" color={s.color} />
              }
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chart + Traffic Sources */}
      <div className="grid lg:grid-cols-[1fr_300px] gap-5">
        <Card>
          <div className="px-5 py-4 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Visitors Over Time</h2>
            <div className="relative">
              <button type="button" onClick={() => setMetricOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 text-[12px] font-medium">
                {chartMetric === "visitors" ? "Visitors" : chartMetric === "views" ? "Views" : "Both"}
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {metricOpen && (
                <div className="absolute right-0 top-full mt-1 w-28 rounded-xl bg-white dark:bg-[#1e1b3a] border border-slate-200 dark:border-white/10 shadow-xl z-10 py-1">
                  {["visitors","views","both"].map((m) => (
                    <button key={m} type="button" onClick={() => { setChartMetric(m); setMetricOpen(false); }}
                      className="w-full px-3 py-2 text-left text-[12px] text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-white/5 capitalize">
                      {m}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="p-4 h-[270px]">
            {loading
              ? <div className="h-full flex items-center justify-center"><LoadingSpinner size="lg" /></div>
              : <AnalyticsAreaChart data={chart} metric={chartMetric} />}
          </div>
        </Card>

        <Card>
          <CardHeader>Traffic Sources</CardHeader>
          <div className="p-5 flex flex-col items-center">
            <Donut data={sourceDonut} size={150} inner={48} outer={68} />
            <div className="mt-4 w-full space-y-2.5">
              {sourceDonut.map((s, i) => (
                <div key={s.name} className="flex items-center justify-between text-[12px]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background:s.color }} />
                    <span className="text-slate-700 dark:text-slate-300">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-900 dark:text-white">{s.value}%</span>
                    <span className="text-slate-400 dark:text-slate-500 tabular-nums w-12 text-right">{(sources[i]?.count || 0).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Top Pages + Device + Country */}
      <div className="grid lg:grid-cols-3 gap-5">

        {/* Top Pages */}
        <Card>
          <CardHeader>Top Pages</CardHeader>
          <div className="p-5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider mb-3">
              <span>Page</span><span>Views</span>
            </div>
            <div className="space-y-4">
              {(topPages.length ? topPages.slice(0,5) : [{ path:"/", count:0 }]).map((p, i) => {
                const Icon = PAGE_ICONS[p.path] || Globe;
                const pct  = Math.round((p.count / maxPage) * 100);
                const label = p.path === "/" ? "Home" : p.path.replace("/","").replace(/-/g," ").replace(/^\w/,c=>c.toUpperCase());
                return (
                  <div key={p.path + i} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/[0.06] flex items-center justify-center">
                          <Icon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                        </div>
                        <div>
                          <p className="text-[12px] text-slate-900 dark:text-white font-medium">{label}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500">{p.path}</p>
                        </div>
                      </div>
                      <span className="text-[13px] font-semibold text-slate-900 dark:text-white tabular-nums">{p.count.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/[0.05] overflow-hidden">
                      <motion.div initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:0.7, delay:i*0.05 }}
                        className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Device Breakdown */}
        <Card>
          <CardHeader>Device Breakdown</CardHeader>
          <div className="p-5 flex flex-col items-center">
            <Donut data={deviceChartData} size={140} inner={44} outer={62} />
            <div className="mt-4 w-full space-y-3">
              {(deviceData.length ? deviceData : [
                { name:"Desktop", pct:0, count:0 },
                { name:"Mobile",  pct:0, count:0 },
                { name:"Tablet",  pct:0, count:0 },
              ]).map((d) => {
                const Icon = d.name === "Desktop" ? Monitor : d.name === "Mobile" ? Smartphone : Tablet;
                return (
                  <div key={d.name} className="flex items-center justify-between text-[12px]">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: DEVICE_COLORS[d.name] }} />
                      <Icon className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-slate-700 dark:text-slate-300">{d.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-slate-900 dark:text-white">{hasDeviceData ? `${d.pct}%` : "—"}</span>
                      <span className="text-slate-400 dark:text-slate-500 tabular-nums">{d.count > 0 ? d.count.toLocaleString() : "—"}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Top Countries */}
        <Card>
          <CardHeader>Top Countries</CardHeader>
          <div className="p-5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider mb-3">
              <span>Country</span><span>Visitors</span>
            </div>
            {countryData.length > 0 ? (
              <div className="space-y-3">
                {countryData.slice(0, 7).map((c) => (
                  <div key={c.country} className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[18px] leading-none">{toFlag(c.country)}</span>
                      <span className="text-[13px] text-slate-700 dark:text-slate-300">
                        {COUNTRY_NAMES[c.country] || c.country}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[12px]">
                      <span className="font-semibold text-slate-900 dark:text-white tabular-nums">{c.count.toLocaleString()}</span>
                      <span className="text-slate-400 dark:text-slate-500 w-10 text-right">{c.pct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-32 gap-2">
                <Globe className="w-8 h-8 text-violet-400/40" />
                <p className="text-[12px] text-slate-400 dark:text-slate-500 text-center">
                  Country data appears once visitors arrive via Cloudflare.
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Peak Hours + Browser + Portfolio */}
      <div className="grid lg:grid-cols-3 gap-5">

        {/* Peak Hours */}
        <Card>
          <CardHeader>
            <span className="flex items-center gap-2"><BarChart2 className="w-4 h-4 text-violet-500" /> Peak Hours (UTC)</span>
          </CardHeader>
          <div className="p-5">
            {peakHour && peakHour.count > 0 && (
              <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3">
                Most active at <span className="text-slate-900 dark:text-white font-semibold">{fmtHour(peakHour.hour)}</span>
              </p>
            )}
            <div className="h-[140px]">
              {hourData.some((h) => h.count > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourData} margin={{ top:0, right:0, left:-28, bottom:0 }} barSize={6}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.15)" />
                    <XAxis dataKey="hour" tick={{ fontSize:9, fill:"#94a3b8" }} tickLine={false} axisLine={false}
                      tickFormatter={(h) => h % 6 === 0 ? fmtHour(h) : ""} />
                    <YAxis tick={{ fontSize:9, fill:"#94a3b8" }} tickLine={false} axisLine={false}
                      tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                    <Tooltip
                      contentStyle={{ background:"#fff", border:"1px solid rgba(0,0,0,0.08)", borderRadius:"8px", fontSize:"11px" }}
                      formatter={(v, _, p) => [v.toLocaleString() + " views", fmtHour(p.payload.hour)]}
                      labelFormatter={() => ""}
                    />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[3,3,0,0]} fillOpacity={0.85} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <p className="text-[12px] text-slate-400 dark:text-slate-500">No data yet for this period.</p>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Browser Breakdown */}
        <Card>
          <CardHeader>Browsers</CardHeader>
          <div className="p-5 flex flex-col items-center">
            {browserDonut.length > 0 ? (
              <>
                <Donut data={browserDonut} size={130} inner={40} outer={58} />
                <div className="mt-4 w-full space-y-2.5">
                  {browserData.slice(0, 5).map((b) => (
                    <div key={b.browser} className="flex items-center justify-between text-[12px]">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: BROWSER_COLORS[b.browser] || "#64748b" }} />
                        <span className="text-slate-700 dark:text-slate-300">{b.browser}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-slate-900 dark:text-white">{b.pct}%</span>
                        <span className="text-slate-400 dark:text-slate-500 tabular-nums w-12 text-right">{b.count.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 gap-2">
                <Chrome className="w-8 h-8 text-violet-400/40" />
                <p className="text-[12px] text-slate-400 dark:text-slate-500 text-center">Browser data appears once visitors arrive.</p>
              </div>
            )}
          </div>
        </Card>

        {/* Portfolio Breakdown */}
        <Card>
          <CardHeader>
            <span className="flex items-center gap-2"><Layers className="w-4 h-4 text-violet-500" /> By Portfolio</span>
          </CardHeader>
          <div className="p-5">
            {byPortfolio.length > 0 ? (
              <div className="space-y-4">
                {byPortfolio.slice(0, 5).map((p, i) => {
                  const maxV = byPortfolio[0]?.views || 1;
                  const pct = Math.round((p.views / maxV) * 100);
                  return (
                    <div key={p.id} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <p className="text-[12px] text-slate-900 dark:text-white font-medium truncate max-w-[140px]">{p.title || p.slug || "Portfolio"}</p>
                        <div className="flex items-center gap-3 text-[12px] shrink-0">
                          <span className="text-slate-400 dark:text-slate-500">{p.uniqueVisitors.toLocaleString()} visitors</span>
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">{p.views.toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/[0.05] overflow-hidden">
                        <motion.div initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:0.7, delay:i*0.05 }}
                          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-blue-500" />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32">
                <p className="text-[12px] text-slate-400 dark:text-slate-500">No portfolio data yet.</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
