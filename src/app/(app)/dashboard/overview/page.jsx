'use client';

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Menu,
  ExternalLink,
  ArrowUpRight,
  ArrowDownRight,
  Check,
  ArrowRight,
  Eye,
  Users,
  Rocket,
  CheckCircle2,
  MoreVertical,
  Edit3,
  Lightbulb,
  Layout,
  BarChart3,
  AlertTriangle,
  Zap,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import {
  DashCard,
  dashBtnPrimary,
  dashBtnSecondary,
  dashBadge,
  dashWell,
} from "@/components/dashboard/ui";
import GlassTooltip from "@/components/ui/GlassTooltip";
import { GlassTour, TourTrigger } from "@/components/ui/GlassTour";
import { OVERVIEW_TOUR } from "@/lib/dashboard-tours";
import { useDashboard } from "../DashboardContext";
import { getPortfolioSubdomainUrl, getPortfolioSubdomainHost } from "@/lib/portfolio-url";
import Sparkline from "./_components/Sparkline";
import UpgradeProCard from "./_components/UpgradeProCard";

const TEMPLATE_GRADIENTS = {
  elegance: "from-slate-700 via-slate-800 to-slate-900",
  default: "from-slate-700 via-slate-800 to-blue-900",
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
          className="text-muted dark:text-white/[0.08]"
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
          className="text-accent transition-all duration-500"
        />
      </svg>
      <span className="absolute text-base font-bold text-ink tabular-nums">{percentage}%</span>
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
  const [tourRun, setTourRun] = useState(false);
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

  const hasSkills = !!(fullPortfolio?.skills?.length > 0 || fullPortfolio?.about?.summary);
  const hasProfilePicture = Boolean(user?.image);
  const projectCount = fullPortfolio?.projects?.length || 0;

  const progressItems = [
    { label: "Add a profile picture", done: hasProfilePicture },
    { label: "Add content & skills",  done: hasSkills },
    { label: "Add a project", done: projectCount > 0 },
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
      sparkStroke: "#3b82f6",
      sparkFill: "rgba(59, 130, 246, 0.15)",
      icon: Eye,
      iconColor: "text-accent",
      iconBg: "bg-accent-soft dark:bg-accent-muted",
      href: "/dashboard/analytics",
    },
    {
      label: "Visitors",
      value: formatNumber(totals.uniqueVisitors),
      trend: visitorsTrend,
      series: visitorSeries,
      sparkStroke: "#6366f1",
      sparkFill: "rgba(99, 102, 241, 0.15)",
      icon: Users,
      iconColor: "text-accent",
      iconBg: "bg-accent-soft dark:bg-accent-muted",
      href: "/dashboard/analytics",
    },
    {
      label: "Published",
      value: String(publishedCount),
      trend: null,
      series: null,
      sparkStroke: "#f59e0b",
      sparkFill: "rgba(245, 158, 11, 0.15)",
      icon: Rocket,
      iconColor: "text-orange-500 dark:text-orange-400",
      iconBg: "bg-orange-50 dark:bg-orange-500/15",
      href: "/dashboard/portfolio",
    },
    {
      label: "Completion",
      value: `${completion}%`,
      trend: null,
      progressBar: completion,
      icon: CheckCircle2,
      iconColor: "text-emerald-500 dark:text-emerald-400",
      iconBg: "bg-emerald-50 dark:bg-emerald-500/15",
      href: "/dashboard/portfolio",
    },
  ];

  const quickActions = [
    { label: "Choose Template", icon: Layout, color: "bg-accent-soft dark:bg-accent-muted text-accent", href: "/dashboard/templates" },
    { label: "Edit profile", icon: Edit3, color: "bg-accent-soft dark:bg-accent-muted text-accent", href: "/dashboard/portfolio/profile" },
    { label: "Site menu", icon: Menu, color: "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", href: "/dashboard/portfolio/navbar" },
    { label: "Analytics", icon: BarChart3, color: "bg-orange-50 dark:bg-orange-500/15 text-orange-500 dark:text-orange-400", href: "/dashboard/analytics" },
    { label: "More Options", icon: MoreVertical, color: "builder-glass text-muted", href: "/dashboard/portfolio" },
  ];

  const trialDaysLeft = trialEndsAt ? Math.ceil((new Date(trialEndsAt) - Date.now()) / MS_PER_DAY) : null;
  const isTrial = packageInfo?.isTrial ?? true;
  const trialExpired = isTrial && trialDaysLeft !== null && trialDaysLeft <= 0;
  const trialActive = isTrial && trialDaysLeft !== null && trialDaysLeft > 0;
  const trialUrgent = trialActive && trialDaysLeft <= 2;

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-12 font-builder">
      <div className="flex items-center justify-end">
        <TourTrigger onClick={() => setTourRun(true)} label="Dashboard tour" />
      </div>

      {/* Trial Banner — high-attention upgrade nudge */}
      {(trialActive || trialExpired) && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", damping: 22, stiffness: 280 }}
          className={`relative overflow-hidden rounded-[20px] border ${
            trialExpired
              ? "border-rose-400/50 dark:border-rose-500/40"
              : trialUrgent
              ? "border-amber-400/60 dark:border-amber-500/45"
              : "border-accent/40 dark:border-accent/35"
          }`}
        >
          <div
            className={`absolute inset-0 ${
              trialExpired
                ? "bg-gradient-to-r from-rose-500/95 via-rose-600 to-orange-600"
                : trialUrgent
                ? "bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500"
                : "bg-gradient-to-r from-accent via-[#3b7cff] to-indigo-600"
            }`}
          />
          {/* Soft highlight + pulse ring for urgency */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_50%,rgba(255,255,255,0.22),transparent_55%)]" />
          {(trialUrgent || trialExpired) && (
            <div className="absolute -left-8 top-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-white/20 blur-2xl animate-pulse" />
          )}

          <div className="relative flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 px-5 py-4 md:px-6 md:py-5 text-white">
            <div
              className={`shrink-0 flex items-center justify-center w-14 h-14 rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm ${
                trialUrgent || trialExpired ? "animate-[pulse_2.2s_ease-in-out_infinite]" : ""
              }`}
            >
              {trialExpired ? (
                <AlertTriangle className="w-7 h-7" strokeWidth={2.25} />
              ) : (
                <span className="font-builder text-[26px] font-bold tabular-nums leading-none tracking-tight">
                  {trialDaysLeft}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-white/80 mb-1">
                {trialExpired ? "Trial ended" : trialUrgent ? "Trial ending soon" : "Free trial"}
              </p>
              <p className="text-[16px] md:text-[17px] font-semibold leading-snug tracking-tight">
                {trialExpired
                  ? "Your free trial has ended — upgrade to publish again."
                  : trialUrgent
                  ? `${trialDaysLeft} day${trialDaysLeft === 1 ? "" : "s"} left. Upgrade now to keep your site live.`
                  : (
                    <>
                      You have{" "}
                      <span className="underline decoration-white/50 underline-offset-4 decoration-2">
                        {trialDaysLeft} day{trialDaysLeft === 1 ? "" : "s"}
                      </span>{" "}
                      left in your free trial.
                    </>
                  )}
              </p>
              <p className="text-[12.5px] text-white/75 mt-1 leading-relaxed max-w-[52ch]">
                {trialExpired
                  ? "Drafts stay safe in your dashboard. Pick a plan when you’re ready."
                  : "Unlock publishing, custom domains, and premium templates before time runs out."}
              </p>
            </div>

            <Link
              href="/dashboard/pricing"
              className={`shrink-0 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl text-[13.5px] font-bold transition-transform active:scale-[0.98] shadow-[0_8px_24px_rgba(0,0,0,0.22)] ${
                trialExpired || trialUrgent
                  ? "bg-white text-rose-700 hover:bg-rose-50"
                  : "bg-white text-accent-hover hover:bg-accent-soft"
              }`}
            >
              <Zap className="w-4 h-4" fill="currentColor" />
              {trialExpired ? "Upgrade now" : "Upgrade"}
            </Link>
          </div>
        </motion.div>
      )}

      {/* Top Section: Welcome + Stats + Pro */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Welcome & Stats */}
        <div className="xl:col-span-8 builder-card p-6 md:p-8 relative overflow-hidden">
          {/* Background Illustration */}
          <div className="absolute top-0 right-0 w-[200px] lg:w-[400px] h-full pointer-events-none hidden md:block z-0">
            <img 
              src="/dashboard_asset.png" 
              alt="" 
              className="w-full h-full object-contain object-right-top translate-x-8 -translate-y-2 lg:-translate-y-4 opacity-100 dark:opacity-40"
              aria-hidden
            />
          </div>

          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mb-6"
            >
              <h1 className="font-builder text-2xl md:text-[28px] font-bold tracking-tight text-ink">
                Welcome back, {firstName}
              </h1>
              <p className="text-muted mt-2 text-sm font-medium">
                Let&apos;s build something amazing today.
              </p>
            </motion.div>

            {analyticsError && (
              <p className="mb-3 text-[12px] font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Analytics unavailable — {analyticsError}
              </p>
            )}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-tour="overview-stats">
              {stats.map((stat, i) => {
                const StatTag = stat.href ? Link : "div";
                const statProps = stat.href ? { href: stat.href } : {};
                return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                >
                  <StatTag
                    {...statProps}
                    className={`${dashWell} flex flex-col relative z-10 h-full transition-[box-shadow,transform,border-color] duration-200 ${
                      stat.href ? "hover:-translate-y-0.5 hover:border-accent/30 cursor-pointer group" : ""
                    }`}
                    aria-label={stat.href ? `${stat.label}: ${stat.value}` : undefined}
                  >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`w-8 h-8 rounded-full ${stat.iconBg} ${stat.iconColor} flex items-center justify-center shrink-0`}>
                      <stat.icon className="w-4 h-4" />
                    </div>
                    {stat.trend && <TrendPill value={stat.trend} />}
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-muted uppercase tracking-wide mb-0.5">{stat.label}</p>
                    <p className="text-xl font-bold text-ink mb-2 leading-tight tabular-nums">{stat.value}</p>
                    {stat.progressBar != null ? (
                      <div className="w-full h-1.5 rounded-full bg-white/50 dark:bg-white/[0.08] overflow-hidden">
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
                  </StatTag>
                </motion.div>
              );})}
            </div>
          </div>
        </div>

        {/* Upgrade to Pro Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="xl:col-span-4 min-h-0"
        >
          <UpgradeProCard />
        </motion.div>
      </div>

      {/* Main Section: Portfolio + Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Portfolio + AI + Quick Actions */}
        <div className="lg:col-span-8 space-y-6">
          {/* Your Portfolio */}
          <div data-tour="overview-portfolio">
          <DashCard className="!p-6 md:!p-7">
            <div className="flex items-center gap-2.5 mb-6">
              <h2 className="font-builder text-[17px] font-bold text-ink tracking-tight">Your Portfolio</h2>
              <GlassTooltip content="Live status and preview of your public site" icon side="bottom" />
              {isLive && (
                <span className={`${dashBadge} gap-1.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100/80 dark:border-emerald-500/20 normal-case tracking-normal`}>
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
                  className={`aspect-[4/3] rounded-xl overflow-hidden relative shadow-inner border border-white/40 dark:border-white/[0.08] ${viewUrl ? "bg-white/30 dark:bg-white/[0.04]" : `bg-gradient-to-br ${templateGradient}`}`}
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
                        <div className="absolute inset-0 z-10 overflow-hidden rounded-xl bg-white/40 dark:bg-white/[0.04] backdrop-blur-sm">
                          {/* Shimmer sweep */}
                          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-white/10 dark:via-white/5 to-transparent" />
                          {/* Fake content rows */}
                          <div className="absolute inset-0 p-4 space-y-3">
                            <div className="h-6 w-2/3 rounded-lg bg-white/50 dark:bg-white/[0.07]" />
                            <div className="h-3 w-1/2 rounded-md bg-white/40 dark:bg-white/[0.05]" />
                            <div className="mt-4 h-20 w-full rounded-xl bg-white/50 dark:bg-white/[0.07]" />
                            <div className="h-3 w-3/4 rounded-md bg-white/40 dark:bg-white/[0.05]" />
                            <div className="h-3 w-1/2 rounded-md bg-white/40 dark:bg-white/[0.05]" />
                          </div>
                        </div>
                      )}

                      <a
                        href={viewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute inset-0 z-20 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
                    <h3 className="font-builder text-xl font-bold text-ink tracking-tight flex items-center gap-2">
                      {primaryPortfolio?.title || "Personal Portfolio"}
                      {viewUrl && (
                        <a
                          href={viewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:text-accent-hover transition-colors"
                          aria-label="Open portfolio"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </h3>
                    <p className="text-accent text-sm font-semibold mt-1.5">{host}</p>
                    <p className="text-muted text-xs font-medium mt-2">
                      Last updated: {formatRelativeTime(primaryPortfolio?.updatedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-10 mt-6">
                  <Link href="/dashboard/analytics" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-xl builder-glass flex items-center justify-center text-muted group-hover:text-accent transition-colors">
                      <Eye className="w-[18px] h-[18px]" />
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-ink tabular-nums leading-tight">
                        {formatNumber(totals.views)}
                      </p>
                      <p className="text-[11px] font-semibold text-muted uppercase tracking-wide mt-0.5">Views</p>
                    </div>
                  </Link>
                  <Link href="/dashboard/analytics" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-xl builder-glass flex items-center justify-center text-muted group-hover:text-accent transition-colors">
                      <Users className="w-[18px] h-[18px]" />
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-ink tabular-nums leading-tight">
                        {formatNumber(totals.uniqueVisitors)}
                      </p>
                      <p className="text-[11px] font-semibold text-muted uppercase tracking-wide mt-0.5">Visitors</p>
                    </div>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => router.push(primaryPortfolio ? `/dashboard/editor?id=${primaryPortfolio.id}` : "/dashboard/editor")}
                    className={dashBtnPrimary}
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit Portfolio
                  </button>
                  <a
                    href={viewUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${dashBtnSecondary} ${!viewUrl ? "pointer-events-none opacity-50" : ""}`}
                  >
                    View Live Site
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </DashCard>
          </div>

          {/* Quick Actions */}
          <div className="space-y-4" data-tour="overview-actions">
            <div className="flex items-center gap-2">
              <h3 className="font-builder text-base font-bold text-ink">What would you like to do today?</h3>
              <GlassTooltip content="Shortcuts to the pages you’ll use most while building" icon side="right" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {quickActions.map((action, i) => (
                <motion.div
                  key={action.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                <Link
                  href={action.href}
                  className="builder-glass rounded-xl p-4 flex flex-col items-center gap-3 hover:bg-white/70 dark:hover:bg-white/10 hover:border-accent/30 dark:hover:border-accent/40 transition-all group"
                >
                  <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <action.icon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold text-muted group-hover:text-ink text-center leading-tight transition-colors">
                    {action.label}
                  </span>
                </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Progress + Pro Tip + Help */}
        <div className="lg:col-span-4 space-y-6">
          {/* Your Progress */}
          <DashCard className="!p-6 md:!p-7">
            <h3 className="font-builder text-[17px] font-bold text-ink tracking-tight mb-5">Your Progress</h3>
            <div className="flex gap-5">
              <CircularProgress percentage={progressPct} />
              <div className="flex-1 min-w-0">
                <p className="text-base font-bold text-ink">
                  {progressPct >= 100 ? "Complete!" : progressPct >= 75 ? "Almost there!" : progressPct >= 40 ? "Getting there!" : "Just getting started!"}
                </p>
                <p className="text-muted text-xs font-medium mt-0.5">Complete your portfolio</p>
                <ul className="mt-5 space-y-3.5">
              {progressItems.map((item) => (
                <li key={item.label} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${item.done ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-500" : "border-white/60 dark:border-white/[0.12] text-muted"}`}>
                    {item.done ? <Check className="w-3 h-3 stroke-[3]" /> : <div className="w-1.5 h-1.5 rounded-full bg-white/40 dark:bg-white/[0.15]" />}
                  </div>
                  <span className={`text-sm font-medium ${item.done ? "text-ink" : "text-muted"}`}>
                    {item.label}
                  </span>
                </li>
                  ))}
                </ul>
              </div>
            </div>

            <Link
              href="/dashboard/portfolio"
              className="mt-6 w-full flex items-center justify-end gap-1.5 text-accent text-sm font-semibold hover:gap-2.5 transition-all"
            >
              See recommendations
              <ArrowRight className="w-4 h-4" />
            </Link>
          </DashCard>

          {/* Pro Tip */}
          <DashCard className="relative overflow-hidden">
            <div className="relative z-10">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-500 flex items-center justify-center mb-4">
                <Lightbulb className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-ink">Pro Tip for You</h4>
              <p className="text-muted text-xs font-medium mt-2 leading-relaxed">
                Add 3–5 strong projects with clear outcomes — recruiters spend under a minute on first pass.
              </p>
              <Link
                href="/dashboard/portfolio/projects"
                className={`mt-5 w-full ${dashBtnSecondary} !text-xs hover:text-accent hover:border-accent/30 dark:hover:border-accent/40`}
              >
                <Rocket className="w-3.5 h-3.5" />
                Add a project
              </Link>
            </div>
            {/* Decorative bulb */}
            <div className="absolute -right-6 -bottom-6 w-24 h-24 text-rose-50 dark:text-rose-500/10 opacity-50 pointer-events-none">
              <Lightbulb className="w-full h-full" />
            </div>
          </DashCard>

        </div>
      </div>

      <GlassTour
        id={OVERVIEW_TOUR.id}
        steps={OVERVIEW_TOUR.steps}
        run={tourRun}
        onClose={() => setTourRun(false)}
        autoStart
        autoDelay={1400}
      />
    </div>
  );
}
