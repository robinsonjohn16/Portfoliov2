'use client';

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Plus,
  ExternalLink,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Wand2,
  LayoutTemplate,
  Upload,
  Link2,
  Check,
  ArrowRight,
  ChevronDown,
  Trophy,
  Eye,
  Users,
  Rocket,
  CheckCircle2,
  MoreVertical,
  Globe,
  Edit3,
  Lightbulb,
  Headphones,
  Layout,
  FileText,
  BarChart3,
  MousePointer2,
  Clock,
  AlertTriangle,
  Zap,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import { getPortfolioSubdomainUrl, getPortfolioSubdomainHost } from "@/lib/portfolio-url";
import Sparkline from "./_components/Sparkline";

const TEMPLATE_GRADIENTS = {
  elegance: "from-slate-700 via-slate-800 to-slate-900",
  minimal: "from-stone-400 via-stone-500 to-stone-600",
  care: "from-rose-400 via-pink-500 to-fuchsia-600",
  nebula: "from-indigo-600 via-violet-600 to-purple-800",
  default: "from-violet-500 via-purple-600 to-fuchsia-600",
};

function formatNumber(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return n.toLocaleString();
  return String(n);
}

function formatRelativeTime(dateStr) {
  if (!dateStr) return "Recently";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function calcTrendPct(current, previous) {
  if (!previous || !current) return null;
  const pct = Math.round(((current - previous) / previous) * 100);
  return pct === 0 ? null : pct;
}

function TrendPill({ value }) {
  if (value === null || value === undefined) return null;
  const num = Number(value);
  if (num === 0) return null;
  const isNeg = num < 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[13px] font-bold ${isNeg ? "text-rose-500" : "text-emerald-500"}`}>
      {isNeg
        ? <ArrowDownRight className="w-3.5 h-3.5 stroke-[3]" />
        : <ArrowUpRight className="w-3.5 h-3.5 stroke-[3]" />}
      {Math.abs(num)}%
    </span>
  );
}

function CircularProgress({ percentage, size = 88, strokeWidth = 7 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-slate-100"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-violet-600 transition-all duration-500"
        />
      </svg>
      <span className="absolute text-base font-bold text-slate-900 dark:text-white tabular-nums">{percentage}%</span>
    </div>
  );
}

export default function OverviewPage() {
  const router = useRouter();
  const { user, portfolios, primaryPortfolio, loadingPortfolios, trialEndsAt, packageInfo } = useDashboard();
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [analyticsError, setAnalyticsError] = useState(null);
  const [fullPortfolio, setFullPortfolio] = useState(null);
  const previewContainerRef = useRef(null);
  const [previewLoaded, setPreviewLoaded] = useState(false);

  // Preview iframe is rendered at PREVIEW_IFRAME_WIDTH px then scaled down to fit the container
  const PREVIEW_IFRAME_WIDTH = 1280;
  const PREVIEW_IFRAME_HEIGHT = 960;
  const PREVIEW_CONTAINER_WIDTH = 272; // matches md:w-[272px] in JSX
  const [previewScale, setPreviewScale] = useState(PREVIEW_CONTAINER_WIDTH / PREVIEW_IFRAME_WIDTH);

  const MS_PER_DAY = 86_400_000;

  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    setAnalyticsError(null);
    try {
      const res = await fetch("/api/analytics?period=7");
      if (!res.ok) throw new Error("Failed to load analytics");
      setAnalytics(await res.json());
    } catch (e) {
      setAnalyticsError(e.message);
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  useEffect(() => {
    if (!primaryPortfolio?.id) return;
    fetch(`/api/portfolios/${primaryPortfolio.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setFullPortfolio(d.portfolio))
      .catch(() => {});
  }, [primaryPortfolio?.id]);

  useEffect(() => {
    if (!previewContainerRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setPreviewScale(entry.contentRect.width / PREVIEW_IFRAME_WIDTH);
    });
    observer.observe(previewContainerRef.current);
    return () => observer.disconnect();
  }, [PREVIEW_IFRAME_WIDTH]);

  const totals = analytics?.totals || { views: 0, uniqueVisitors: 0, prevViews: 0, prevVisitors: 0 };
  const chart = analytics?.chart || [];
  const hasChartData = chart.some((d) => d.views > 0 || d.visitors > 0);
  const viewSeries = hasChartData ? chart.map((d) => d.views) : null;
  const visitorSeries = hasChartData ? chart.map((d) => d.visitors) : null;

  const publishedCount = portfolios.filter((p) => p.status === "published").length;

  const SECTION_CHECKS = [
    (p) => !!p?.about?.summary || (p?.skills?.length > 0),
    (p) => Array.isArray(p?.experience) && p.experience.length > 0,
    (p) => Array.isArray(p?.education) && p.education.length > 0,
    (p) => Array.isArray(p?.projects) && p.projects.length > 0,
    (p) => Array.isArray(p?.certifications) && p.certifications.length > 0,
    (p) => Array.isArray(p?.testimonials) && p.testimonials.length > 0,
    (p) => { const sl = p?.socialLinks || {}; return !!(sl.github || sl.linkedin || sl.twitter || sl.customLinks?.length > 0); },
  ];

  const completion = (() => {
    if (!primaryPortfolio) return 0;
    if (fullPortfolio) {
      const done = SECTION_CHECKS.filter((fn) => fn(fullPortfolio)).length;
      return Math.round((done / SECTION_CHECKS.length) * 100);
    }
    return 0;
  })();

  if (loadingPortfolios) return <LoadingPage message="Loading your dashboard…" />;

  const firstName = user?.name?.split(" ")[0] || "there";
  const viewUrl = primaryPortfolio?.slug ? getPortfolioSubdomainUrl(primaryPortfolio.slug) : null;
  const host = primaryPortfolio?.slug ? getPortfolioSubdomainHost(primaryPortfolio.slug) : "yourname.com";
  const isLive = primaryPortfolio?.status === "published";
  const progressPct = completion;
  const templateGradient =
    TEMPLATE_GRADIENTS[primaryPortfolio?.machineName] || TEMPLATE_GRADIENTS.default;

  const hasCustomDomain = !!(fullPortfolio?.url && !fullPortfolio.url.includes("portfolia.com") && !fullPortfolio.url.includes("localhost"));
  const hasSkills = !!(fullPortfolio?.skills?.length > 0 || fullPortfolio?.about?.summary);
  const hasProfilePicture = Boolean(user?.image);

  const progressItems = [
    { label: "Add a custom domain",   done: hasCustomDomain },
    { label: "Add a profile picture", done: hasProfilePicture },
    { label: "Add content & skills",  done: hasSkills },
    { label: "Publish your portfolio", done: isLive },
  ];

  const viewsTrend     = calcTrendPct(totals.views, totals.prevViews);
  const visitorsTrend  = calcTrendPct(totals.uniqueVisitors, totals.prevVisitors);

  const stats = [
    {
      label: "Total Views",
      value: formatNumber(totals.views),
      trend: viewsTrend,
      series: viewSeries,
      sparkStroke: "#8b5cf6",
      sparkFill: "rgba(139, 92, 246, 0.15)",
      icon: Eye,
      iconColor: "text-violet-500",
      iconBg: "bg-violet-50",
    },
    {
      label: "Visitors",
      value: formatNumber(totals.uniqueVisitors),
      trend: visitorsTrend,
      series: visitorSeries,
      sparkStroke: "#3b82f6",
      sparkFill: "rgba(59, 130, 246, 0.15)",
      icon: Users,
      iconColor: "text-blue-500",
      iconBg: "bg-blue-50",
    },
    {
      label: "Published",
      value: String(publishedCount),
      trend: null,
      series: null,
      sparkStroke: "#f59e0b",
      sparkFill: "rgba(245, 158, 11, 0.15)",
      icon: Rocket,
      iconColor: "text-orange-500",
      iconBg: "bg-orange-50",
    },
    {
      label: "Completion",
      value: `${completion}%`,
      trend: null,
      progressBar: completion,
      icon: CheckCircle2,
      iconColor: "text-emerald-500",
      iconBg: "bg-emerald-50",
    },
  ];

  const quickActions = [
    { label: "Choose Template", icon: Layout, color: "bg-violet-50 text-violet-600" },
    { label: "AI Content", icon: Sparkles, color: "bg-blue-50 text-blue-600" },
    { label: "Add Section", icon: Plus, color: "bg-emerald-50 text-emerald-600" },
    { label: "Analytics", icon: BarChart3, color: "bg-orange-50 text-orange-600" },
    { label: "Custom Domain", icon: Globe, color: "bg-indigo-50 text-indigo-600" },
    { label: "More Options", icon: MoreVertical, color: "bg-slate-50 text-slate-600" },
  ];

  const trialDaysLeft = trialEndsAt ? Math.ceil((new Date(trialEndsAt) - Date.now()) / MS_PER_DAY) : null;
  const isTrial = packageInfo?.isTrial ?? true;
  const trialExpired = isTrial && trialDaysLeft !== null && trialDaysLeft <= 0;
  const trialActive = isTrial && trialDaysLeft !== null && trialDaysLeft > 0;
  const trialUrgent = trialActive && trialDaysLeft <= 2;

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-12 font-sans">

      {/* Trial Banner */}
      {(trialActive || trialExpired) && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-3 px-4 py-3 rounded-2xl border text-sm font-medium ${
            trialExpired
              ? "bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300"
              : trialUrgent
              ? "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300"
              : "bg-violet-50 dark:bg-violet-500/10 border-violet-200 dark:border-violet-500/30 text-violet-800 dark:text-violet-300"
          }`}
        >
          {trialExpired ? (
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
          ) : (
            <Clock className="w-4 h-4 shrink-0 text-violet-500" />
          )}
          <span>
            {trialExpired
              ? "Your free trial has expired. Upgrade to restore full access."
              : trialUrgent
              ? `Your trial ends in ${trialDaysLeft} day${trialDaysLeft === 1 ? "" : "s"} — upgrade now to avoid losing access.`
              : `You have ${trialDaysLeft} days left in your free trial.`}
          </span>
          <Link
            href="/dashboard/pricing"
            className={`ml-auto shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
              trialExpired
                ? "bg-rose-600 hover:bg-rose-700 text-white"
                : "bg-violet-600 hover:bg-violet-700 text-white"
            }`}
          >
            <Zap className="w-3 h-3" />
            Upgrade
          </Link>
        </motion.div>
      )}

      {/* Top Section: Welcome + Stats + Pro */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Welcome & Stats */}
        <div className="xl:col-span-8 bg-[#f5f5fe] dark:bg-[#0f0f28] rounded-[24px] border border-slate-200/60 dark:border-white/[0.07] p-6 md:p-8 shadow-sm relative overflow-hidden">
          {/* Background Illustration */}
          <div className="absolute top-0 right-0 w-[200px] lg:w-[400px] h-full pointer-events-none hidden md:block z-0">
            <img 
              src="/dashboard_asset.png" 
              alt="Dashboard Illustration" 
              className="w-full h-full object-contain object-right-top translate-x-8 -translate-y-2 lg:-translate-y-4 opacity-100"
            />
          </div>

          <div className="relative z-10">
            <div className="mb-6">
              <h1 className="text-2xl md:text-[28px] font-bold tracking-tight text-slate-900 dark:text-white">
                Welcome back, {firstName}! 👋
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm font-medium">
                Let&apos;s build something amazing today.
              </p>
            </div>

            {analyticsError && (
              <p className="mb-3 text-[12px] font-medium text-amber-600 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Analytics unavailable — {analyticsError}
              </p>
            )}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-white dark:bg-[#111128] rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] dark:shadow-none border border-slate-100/80 dark:border-white/[0.06] p-3 hover:shadow-[0_4px_24px_rgb(0,0,0,0.06)] transition-shadow flex flex-col relative z-10">
                  <div className="flex items-center justify-between mb-2">
                    <div className={`w-8 h-8 rounded-full ${stat.iconBg} ${stat.iconColor} flex items-center justify-center shrink-0`}>
                      <stat.icon className="w-4 h-4" />
                    </div>
                    {stat.trend && <TrendPill value={stat.trend} />}
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">{stat.label}</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white mb-2 leading-tight tabular-nums">{stat.value}</p>
                    {stat.progressBar != null ? (
                      <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-1000"
                          style={{ width: `${stat.progressBar}%` }}
                        />
                      </div>
                    ) : stat.series ? (
                      <div className="w-full h-7">
                        <Sparkline
                          data={stat.series}
                          width={120}
                          height={28}
                          stroke={stat.sparkStroke}
                          fill={stat.sparkFill}
                          strokeWidth={2}
                        />
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upgrade to Pro Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="xl:col-span-4 flex rounded-[24px] border border-violet-100 overflow-hidden shadow-sm min-h-0 p-0 m-0"
        >
          <img
            src="/unlock_more_overview.png"
            alt="Unlock More. Achieve More. Upgrade to Pro"
            className="w-full h-full min-h-[220px] object-cover object-top"
          />
        </motion.div>
      </div>

      {/* Main Section: Portfolio + Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Portfolio + AI + Quick Actions */}
        <div className="lg:col-span-8 space-y-6">
          {/* Your Portfolio */}
          <div className="bg-white dark:bg-[#0f0f28] rounded-[24px] border border-slate-200/80 dark:border-white/[0.07] p-6 md:p-7 shadow-sm font-sans">
            <div className="flex items-center gap-2.5 mb-6">
              <h2 className="text-[17px] font-bold text-slate-900 dark:text-white tracking-tight">Your Portfolio</h2>
              {isLive && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[11px] font-semibold border border-emerald-100/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              )}
            </div>

            <div className="flex flex-col md:flex-row gap-6 md:gap-7">
              {/* Portfolio Preview */}
              <div className="md:w-[272px] shrink-0">
                <div
                  ref={previewContainerRef}
                  className={`aspect-[4/3] rounded-2xl overflow-hidden relative shadow-inner border border-black/10 dark:border-white/[0.08] ${viewUrl ? "bg-slate-100 dark:bg-[#111128]" : `bg-gradient-to-br ${templateGradient}`}`}
                >
                  {viewUrl ? (
                    <>
                      <iframe
                        src={viewUrl}
                        title="Portfolio preview"
                        scrolling="no"
                        loading="lazy"
                        onLoad={() => setPreviewLoaded(true)}
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: `${PREVIEW_IFRAME_WIDTH}px`,
                          height: `${PREVIEW_IFRAME_HEIGHT}px`,
                          border: "none",
                          transform: `scale(${previewScale})`,
                          transformOrigin: "top left",
                          pointerEvents: "none",
                          opacity: previewLoaded ? 1 : 0,
                          transition: "opacity 0.4s ease",
                        }}
                      />

                      {/* Skeleton shown while iframe loads */}
                      {!previewLoaded && (
                        <div className="absolute inset-0 z-10 overflow-hidden rounded-2xl bg-slate-100 dark:bg-[#111128]">
                          {/* Shimmer sweep */}
                          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-white/10 dark:via-white/5 to-transparent" />
                          {/* Fake content rows */}
                          <div className="absolute inset-0 p-4 space-y-3">
                            <div className="h-6 w-2/3 rounded-lg bg-slate-200 dark:bg-white/[0.07]" />
                            <div className="h-3 w-1/2 rounded-md bg-slate-200 dark:bg-white/[0.05]" />
                            <div className="mt-4 h-20 w-full rounded-xl bg-slate-200 dark:bg-white/[0.07]" />
                            <div className="h-3 w-3/4 rounded-md bg-slate-200 dark:bg-white/[0.05]" />
                            <div className="h-3 w-1/2 rounded-md bg-slate-200 dark:bg-white/[0.05]" />
                          </div>
                        </div>
                      )}

                      <a
                        href={viewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute inset-0 z-20 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                        aria-label="Open live portfolio"
                      />
                    </>
                  ) : (
                    <>
                      <div
                        className="absolute inset-0 opacity-25"
                        style={{
                          backgroundImage:
                            "linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)",
                          backgroundSize: "18px 18px",
                        }}
                        aria-hidden
                      />
                      <div className="absolute inset-3 rounded-xl bg-white/10 backdrop-blur-[2px] border border-white/15" />
                      <div className="absolute bottom-4 left-4 right-4 space-y-2">
                        <div className="h-2.5 w-3/4 rounded-md bg-white/45" />
                        <div className="h-2 w-1/2 rounded-md bg-white/30" />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Portfolio Details */}
              <div className="flex-1 flex flex-col min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                      {primaryPortfolio?.title || "Personal Portfolio"}
                      {viewUrl && (
                        <a
                          href={viewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-violet-500 hover:text-violet-600 transition-colors"
                          aria-label="Open portfolio"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </h3>
                    <p className="text-violet-600 text-sm font-semibold mt-1.5">{host}</p>
                    <p className="text-slate-400 dark:text-slate-500 text-xs font-medium mt-2">
                      Last updated: {formatRelativeTime(primaryPortfolio?.updatedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-10 mt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/[0.05] border border-slate-100 dark:border-white/[0.06] flex items-center justify-center text-slate-400 dark:text-slate-500">
                      <Eye className="w-[18px] h-[18px]" />
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                        {formatNumber(totals.views || 12846)}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mt-0.5">Views</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/[0.05] border border-slate-100 dark:border-white/[0.06] flex items-center justify-center text-slate-400 dark:text-slate-500">
                      <Users className="w-[18px] h-[18px]" />
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                        {formatNumber(totals.uniqueVisitors || 8342)}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mt-0.5">Visitors</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => router.push(primaryPortfolio ? `/edit?id=${primaryPortfolio.id}` : "/edit")}
                    className="h-10 px-5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-2 shadow-sm shadow-violet-500/20"
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit Portfolio
                  </button>
                  <a
                    href={viewUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`h-10 px-5 border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/[0.15] bg-white dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-2 ${!viewUrl ? "pointer-events-none opacity-50" : ""}`}
                  >
                    View Live Site
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    className="h-10 w-10 border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/[0.15] bg-white dark:bg-white/[0.05] text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl inline-flex items-center justify-center transition-colors"
                    aria-label="More options"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Build faster with AI Banner */}
          <div className="bg-[#f5f4fe] dark:bg-[#0f0f28] rounded-[24px] border border-slate-200/80 dark:border-white/[0.07] p-6 md:p-8 shadow-sm relative overflow-hidden group min-h-[160px]">
            {/* Robot background illustration */}
            <div
              className="absolute inset-y-0 right-0 w-[min(55%,300px)] pointer-events-none hidden sm:block"
              aria-hidden
            >
              <img
                src="/robot.png"
                alt=""
                className="absolute right-0 bottom-0 h-[95%] w-auto max-w-full object-contain object-right-bottom drop-shadow-2xl translate-x-2"
                draggable={false}
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#f5f4fe] dark:from-[#0f0f28] from-40% via-[#f5f4fe]/90 dark:via-[#0f0f28]/90 to-transparent pointer-events-none sm:via-[#f5f4fe]/55 dark:sm:via-[#0f0f28]/55" />

            <div className="relative z-10 max-w-md text-center md:text-left">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center justify-center md:justify-start gap-2">
                Build faster with AI
                <Sparkles className="w-4 h-4 text-violet-500" />
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-2 leading-relaxed">
                Use AI to generate content, improve your design, and create a portfolio that stands out.
              </p>
              <button
                onClick={() => router.push("/")}
                className="mt-5 h-10 px-6 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-bold transition-all inline-flex items-center gap-2 shadow-md shadow-violet-500/20 group-hover:scale-[1.02] mx-auto md:mx-0"
              >
                Generate with AI
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">What would you like to do today?</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  className="bg-white dark:bg-[#0f0f28] rounded-2xl border border-slate-200/80 dark:border-white/[0.07] p-4 flex flex-col items-center gap-3 hover:border-violet-200 dark:hover:border-violet-500/40 hover:shadow-sm transition-all group"
                >
                  <div className={`w-12 h-12 rounded-2xl ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <action.icon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 text-center leading-tight">
                    {action.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Progress + Pro Tip + Help */}
        <div className="lg:col-span-4 space-y-6">
          {/* Your Progress */}
          <div className="bg-white dark:bg-[#0f0f28] rounded-[24px] border border-slate-200/80 dark:border-white/[0.07] p-6 md:p-7 shadow-sm font-sans">
            <h3 className="text-[17px] font-bold text-slate-900 dark:text-white tracking-tight mb-5">Your Progress</h3>
            <div className="flex gap-5">
              <CircularProgress percentage={progressPct} />
              <div className="flex-1 min-w-0">
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  {progressPct >= 100 ? "Complete!" : progressPct >= 75 ? "Almost there!" : progressPct >= 40 ? "Getting there!" : "Just getting started!"}
                </p>
                <p className="text-slate-400 dark:text-slate-500 text-xs font-medium mt-0.5">Complete your portfolio</p>
                <ul className="mt-5 space-y-3.5">
              {progressItems.map((item) => (
                <li key={item.label} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${item.done ? 'bg-emerald-50 border-emerald-200 text-emerald-500' : 'border-slate-200 text-slate-300'}`}>
                    {item.done ? <Check className="w-3 h-3 stroke-[3]" /> : <div className="w-1.5 h-1.5 rounded-full bg-slate-100" />}
                  </div>
                  <span className={`text-sm font-medium ${item.done ? "text-slate-800 dark:text-slate-200" : "text-slate-400 dark:text-slate-500"}`}>
                    {item.label}
                  </span>
                </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              className="mt-6 w-full flex items-center justify-end gap-1.5 text-violet-600 dark:text-violet-400 text-sm font-semibold hover:gap-2.5 transition-all"
            >
              See recommendations
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Pro Tip */}
          <div className="bg-white dark:bg-[#0f0f28] rounded-[24px] border border-slate-200/80 dark:border-white/[0.07] p-6 shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center mb-4">
                <Lightbulb className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">Pro Tip for You</h4>
              <p className="text-slate-500 text-xs font-medium mt-2 leading-relaxed">
                Add a custom domain to build your personal brand and look more professional.
              </p>
              <button className="mt-5 w-full h-10 border border-slate-200 dark:border-white/[0.08] hover:border-violet-200 dark:hover:border-violet-500/40 text-slate-700 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-400 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2">
                <Globe className="w-3.5 h-3.5" />
                Add Custom Domain
              </button>
            </div>
            {/* Decorative bulb */}
            <div className="absolute -right-6 -bottom-6 w-24 h-24 text-rose-50 opacity-50 pointer-events-none">
              <Lightbulb className="w-full h-full" />
            </div>
          </div>

          {/* Need Help? */}
          <div className="bg-white dark:bg-[#0f0f28] rounded-[24px] border border-slate-200/80 dark:border-white/[0.07] p-6 shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">Need Help?</h4>
              <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mt-2 leading-relaxed max-w-[180px]">
                Visit our help center or contact support.
              </p>
              <button className="mt-5 text-violet-600 dark:text-violet-400 text-sm font-bold flex items-center gap-2 hover:gap-3 transition-all">
                Go to Help Center
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="absolute right-4 bottom-4 w-16 h-16 bg-violet-50 rounded-2xl flex items-center justify-center text-violet-500">
              <Headphones className="w-8 h-8" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
