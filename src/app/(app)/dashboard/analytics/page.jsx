'use client';

import { useState, useEffect, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import { LoadingPage, LoadingSpinner } from "@/components/ui/Loading";
import { DashPageHeader, dashBtnSecondary } from "@/components/dashboard/ui";
import GlassTooltip from "@/components/ui/GlassTooltip";
import { GlassTour, TourTrigger } from "@/components/ui/GlassTour";
import { ANALYTICS_TOUR } from "@/lib/dashboard-tours";

const AnalyticsAreaChart = dynamic(
  () => import("./_components/AnalyticsAreaChart"),
  { ssr: false, loading: () => null }
);

const PERIODS = [
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
];

const COUNTRY_NAMES = {
  US: "United States", IN: "India", GB: "United Kingdom", CA: "Canada",
  AU: "Australia", DE: "Germany", FR: "France", BR: "Brazil", NL: "Netherlands",
  ES: "Spain", IT: "Italy", JP: "Japan", KR: "South Korea", SG: "Singapore",
  AE: "UAE", PK: "Pakistan", BD: "Bangladesh", SE: "Sweden", CH: "Switzerland",
};

const COUNTRY_TINTS = ["#dfe3fb", "#fdeedd", "#e3f5ef", "#f6e6fb", "#f1f2f9"];
const CONV_STYLES = [
  { abbr: "FM", tint: "bg-[#eef0fe] text-accent" },
  { abbr: "CT", tint: "bg-[#fff2e4] text-[#e08234]" },
  { abbr: "CV", tint: "bg-[#e6f8f1] text-[#22a37c]" },
  { abbr: "RS", tint: "bg-[#f6e6fb] text-[#a45fc4]" },
  { abbr: "PJ", tint: "bg-[#f1f2f9] text-[#4a5178]" },
];

function fmt(n) {
  if (!n && n !== 0) return "—";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return String(n);
}

function fmtDate(s) {
  return new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function calcChangePct(curr, prev) {
  if (prev === 0 && curr === 0) return null;
  if (prev === 0) return 100;
  return Number((((curr - prev) / prev) * 100).toFixed(1));
}

function deltaStyle(pct) {
  if (pct == null) return { text: "—", tint: "bg-[#f1f2f9] text-[#4a5178]", ink: "" };
  const up = pct >= 0;
  return {
    text: `${up ? "+" : ""}${pct}%`,
    tint: up ? "bg-[#e6f8f1] text-[#22a37c]" : "bg-[#fdeaee] text-[#c4425a]",
  };
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState(PERIODS[1]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tourRun, setTourRun] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?period=${period.days}`);
      const json = await res.json();
      setData(res.ok ? json : null);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [period.days]);

  useEffect(() => { load(); }, [load]);

  const chart = useMemo(
    () => (data?.chart || []).map((d) => ({ name: fmtDate(d.date), views: d.views, visitors: d.visitors })),
    [data]
  );
  const totals = data?.totals || { views: 0, uniqueVisitors: 0, prevViews: 0, prevVisitors: 0 };
  const topPages = data?.topPages || [];
  const sources = data?.trafficSources || [];
  const countries = data?.countryBreakdown || [];
  const eventBreakdown = data?.eventBreakdown || [];

  const maxPage = topPages[0]?.count || 1;
  const viewsDelta = deltaStyle(calcChangePct(totals.views, totals.prevViews));
  const visitorsDelta = deltaStyle(calcChangePct(totals.uniqueVisitors, totals.prevVisitors));
  const topPageCount = topPages[0]?.count || 0;
  const conversionTotal = eventBreakdown.reduce((sum, item) => sum + (item.count || 0), 0);

  const kpis = [
    { label: "Portfolio views", value: fmt(totals.views), caption: "vs last period", ...viewsDelta },
    { label: "Unique visitors", value: fmt(totals.uniqueVisitors), caption: "vs last period", ...visitorsDelta },
    { label: "Top page views", value: fmt(topPageCount), text: period.label, caption: "selected period", tint: "bg-[#eef0fe] text-accent" },
    {
      label: "Tracked actions",
      value: fmt(conversionTotal),
      text: period.label,
      caption: "selected period",
      tint: "bg-[#e6f8f1] text-[#22a37c]",
    },
  ];

  const conversions = eventBreakdown.map((item, index) => ({
    label: item.label,
    value: fmt(item.count),
    sub: "Verified portfolio action",
    ...CONV_STYLES[index % CONV_STYLES.length],
  }));

  const maxSource = Math.max(1, ...sources.map((s) => s.count || 0));
  const bars = (sources.length ? sources.slice(0, 8) : [{ source: "direct", count: 0 }]).map((s) => {
    const h = Math.max(12, Math.round(((s.count || 0) / maxSource) * 100));
    return {
      label: (s.source === "direct" ? "Direct" : s.source).slice(0, 6),
      h: `${h}px`,
      bg: "linear-gradient(180deg, #8f9bfb, #5b6ef5)",
    };
  });

  const exportCsv = () => {
    const rows = [["date", "views", "visitors"], ...(data?.chart || []).map((d) => [d.date, d.views, d.visitors])];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics-${period.days}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading && !data) return <LoadingPage message="Loading analytics…" />;

  return (
    <div className="flex flex-col gap-5 pb-10">
      <DashPageHeader
        className="mb-0"
        actions={
          <>
            <TourTrigger onClick={() => setTourRun(true)} />
            <div className="builder-tabs" role="tablist" aria-label="Time period" data-tour="analytics-period">
              {PERIODS.map((r) => (
                <button
                  key={r.days}
                  type="button"
                  role="tab"
                  aria-selected={period.days === r.days}
                  onClick={() => setPeriod(r)}
                  className={period.days === r.days ? "builder-tab builder-tab-active" : "builder-tab"}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <GlassTooltip content="Download views and visitors for the selected period" side="bottom">
              <button type="button" onClick={exportCsv} className={dashBtnSecondary}>
                Export CSV
              </button>
            </GlassTooltip>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-[18px]" data-tour="analytics-kpis">
        {kpis.map((k) => (
          <div key={k.label} className="builder-card p-5 md:p-[20px_22px]">
            <div className="text-[12.5px] font-semibold text-muted flex items-center gap-1">
              {k.label}
              {k.label === "Tracked actions" ? (
                <GlassTooltip
                  content="Clicks and form events collected from your live portfolio"
                  icon
                  side="top"
                />
              ) : null}
            </div>
            <div className="text-[28px] font-bold text-ink tracking-tight mt-2">{k.value}</div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className={`text-[12px] font-bold rounded-lg px-2 py-1 ${k.tint}`}>{k.text}</span>
              <span className="text-[11.5px] text-muted font-medium">{k.caption}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + top pages */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-[18px]">
        <div className="builder-card p-[22px_24px_14px] flex flex-col min-h-[300px]" data-tour="analytics-chart">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="text-[15px] font-bold text-ink flex-1">
              Visitors &amp; recruiter views
              <span className="ml-2 text-[12px] font-semibold text-muted">· {period.label}</span>
            </div>
          </div>
          <div className="relative min-h-[216px] flex-1 mt-2.5">
            {loading
              ? <div className="h-full flex items-center justify-center"><LoadingSpinner size="lg" /></div>
              : <AnalyticsAreaChart data={chart} metric="both" />}
          </div>
        </div>

        <div className="builder-card p-[22px_24px]">
          <div className="text-[15px] font-bold text-ink">Top pages</div>
          <div className="flex flex-col gap-3.5 mt-[18px]">
            {(topPages.length ? topPages.slice(0, 5) : [{ path: "/", count: 0 }]).map((p) => {
              const pct = Math.round((p.count / maxPage) * 100);
              return (
                <div key={p.path}>
                  <div className="flex items-center text-[13px] font-semibold text-ink">
                    <div className="flex-1 truncate">{p.path === "/" ? "/ — Home" : p.path}</div>
                    <div className="text-muted font-semibold tabular-nums">{fmt(p.count)}</div>
                  </div>
                  <div className="h-[7px] rounded bg-[#edeef7] dark:bg-white/10 mt-1.5 overflow-hidden">
                    <div
                      className="h-full rounded bg-gradient-to-r from-[#8f9bfb] to-accent"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Countries / conversions / sources */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-[18px]">
        <div className="builder-card p-[22px_24px]">
          <div className="text-[15px] font-bold text-ink">Countries</div>
          <div className="flex flex-col gap-3 mt-4">
            {(countries.length ? countries.slice(0, 5) : [{ country: "—", pct: 0 }]).map((c, i) => (
              <div key={c.country + i} className="flex items-center gap-2.5 text-[13px] font-semibold text-ink">
                <div className="w-[22px] h-4 rounded" style={{ background: COUNTRY_TINTS[i % COUNTRY_TINTS.length] }} />
                <div className="flex-1">{COUNTRY_NAMES[c.country] || c.country || "Unknown"}</div>
                <div className="text-muted">{c.pct != null ? `${c.pct}%` : "—"}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="builder-card p-[22px_24px]">
          <div className="text-[15px] font-bold text-ink">Conversions</div>
          <div className="flex flex-col gap-3.5 mt-4">
            {conversions.map((c) => (
              <div key={c.label} className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl grid place-items-center text-[11px] font-bold ${c.tint}`}>
                  {c.abbr}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-ink">{c.label}</div>
                  <div className="text-[11.5px] text-[#a2a8c6] font-medium">{c.sub}</div>
                </div>
                <div className="text-[15px] font-bold text-ink tabular-nums">{c.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="builder-card p-[22px_24px] flex flex-col">
          <div className="text-[15px] font-bold text-ink">Traffic sources</div>
          <div className="flex-1 flex items-end gap-2 mt-[18px] min-h-[120px]">
            {bars.map((b) => (
              <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5" title={b.label}>
                <div className="w-full rounded-t-[9px] rounded-b-[5px]" style={{ height: b.h, background: b.bg }} />
                <div className="text-[10.5px] font-semibold text-[#a2a8c6] truncate w-full text-center">{b.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <GlassTour
        id={ANALYTICS_TOUR.id}
        steps={ANALYTICS_TOUR.steps}
        run={tourRun}
        onClose={() => setTourRun(false)}
        autoStart
        autoDelay={1100}
      />
    </div>
  );
}
