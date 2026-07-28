'use client';

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import Link from "next/link";
import {
  Edit3, Eye, Globe, CheckCircle2, Circle, ArrowRight,
  Rocket, Layout, Copy, Check, ExternalLink,
  Zap, Palette, BarChart3, RefreshCw, AlertTriangle, Settings,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import { getPortfolioSubdomainUrl, getPortfolioSubdomainHost } from "@/lib/portfolio-url";
import { HUB_SECTIONS } from "@/lib/portfolio-sections";
import {
  dashBtnPrimary,
  dashBtnSecondary,
  dashBadge,
  dashWell,
} from "@/components/dashboard/ui";

const TEMPLATE_GRADIENTS = {
  elegance: "from-slate-700 via-slate-800 to-slate-900",
  default: "from-slate-700 via-slate-800 to-blue-900",
};

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="p-1.5 rounded-lg builder-glass text-muted hover:text-ink transition-colors"
      aria-label="Copy URL"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

function SectionCard({ section, isComplete }) {
  const Icon = section.icon;
  return (
    <Link
      href={section.path}
      className="builder-card group relative flex flex-col !p-5 min-h-[148px] hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="absolute top-4 right-4">
        {isComplete ? (
          <span className={`${dashBadge} gap-1 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20`}>
            <CheckCircle2 className="w-3 h-3" />
            Done
          </span>
        ) : (
          <span className={`${dashBadge} gap-1 builder-glass text-muted`}>
            <Circle className="w-3 h-3" />
            Empty
          </span>
        )}
      </div>

      <div
        className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 mb-3.5 ${
          isComplete
            ? "bg-accent-soft dark:bg-accent-muted text-accent"
            : "builder-glass text-muted group-hover:text-accent group-hover:border-accent/25"
        }`}
      >
        <Icon className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0 pr-14 mb-4">
        <h3 className="font-builder text-[14px] font-bold text-ink tracking-tight leading-tight mb-1">
          {section.label}
        </h3>
        <p className="text-[12px] text-muted leading-relaxed">
          {section.description}
        </p>
      </div>

      <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-accent">
        {isComplete ? "Edit" : "Add content"}
        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

function NoPortfolioState({ router }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6"
    >
      <div className="builder-card max-w-md w-full !p-8 md:!p-10 flex flex-col items-center">
        <div className="w-16 h-16 rounded-[20px] builder-glass flex items-center justify-center mb-5 text-accent">
          <Rocket className="w-8 h-8" />
        </div>
        <h2 className="font-builder text-[22px] font-bold text-ink mb-2 tracking-tight">
          No portfolio yet
        </h2>
        <p className="text-muted mb-7 max-w-sm text-[13.5px] leading-relaxed">
          Create your first portfolio to start building your online presence.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button type="button" onClick={() => router.push("/builder")} className={dashBtnPrimary}>
            <Zap className="w-4 h-4" /> Create portfolio
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard/templates")}
            className={dashBtnSecondary}
          >
            <Layout className="w-4 h-4" /> Browse Templates
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function BuildPage() {
  const router = useRouter();
  const { primaryPortfolio, loadingPortfolios, user } = useDashboard();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const previewRef = useRef(null);
  const [previewScale, setPreviewScale] = useState(0.22);

  const fetchFull = useCallback(async (silent = false) => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setLoadError(false);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}`);
      if (res.ok) {
        const data = await res.json();
        setPortfolio(data.portfolio);
      } else {
        setLoadError(true);
      }
    } catch (_) {
      setLoadError(true);
    }
    setLoading(false);
    setRefreshing(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchFull(); }, [fetchFull]);

  useEffect(() => {
    if (!previewRef.current) return;
    const obs = new ResizeObserver(([e]) => {
      setPreviewScale(e.contentRect.width / 1280);
    });
    obs.observe(previewRef.current);
    return () => obs.disconnect();
  }, []);

  if (loadingPortfolios || loading) return <LoadingPage message="Loading your portfolio…" />;
  if (!primaryPortfolio) return <NoPortfolioState router={router} />;

  // Completeness must use the full portfolio document. The list endpoint only
  // returns thin metadata — falling back to it falsely marks every section Empty
  // while the live site (which loads full data) still shows headings + content.
  const pf = portfolio || primaryPortfolio;
  const isLive = pf?.status === "published";
  const slug = pf?.slug || primaryPortfolio?.slug || "";
  const liveUrl = slug ? getPortfolioSubdomainUrl(slug) : null;
  const host = slug ? getPortfolioSubdomainHost(slug) : null;
  const editorUrl = `/dashboard/editor?id=${primaryPortfolio.id}`;
  const templateName = pf?.machineName || primaryPortfolio?.machineName || "elegance";
  const templateGrad = TEMPLATE_GRADIENTS[templateName] || TEMPLATE_GRADIENTS.default;
  const previewUrl = slug ? `/portfolio/${slug}?__preview=1` : null;

  const sectionStatus = HUB_SECTIONS.map((s) => ({
    ...s,
    done: portfolio ? s.check(portfolio) : false,
  }));
  const contentSections = sectionStatus.filter((s) => s.id !== "sections");
  const completedCount = contentSections.filter((s) => s.done).length;
  const totalCount = contentSections.length;
  const completionPct = portfolio ? Math.round((completedCount / totalCount) * 100) : 0;
  const profileComplete = !!(portfolio?.profile?.name || user?.name);

  const checklist = [
    { label: "Portfolio created", done: true },
    { label: "Profile filled in", done: profileComplete },
    { label: "At least 1 section", done: completedCount > 0 },
    { label: "Template selected", done: !!templateName },
    { label: "Portfolio published", done: isLive },
  ];

  const title = pf?.title || `${user?.name?.split(" ")[0] || "Your"}'s Portfolio`;

  return (
    <div className="w-full max-w-[1300px] pb-12 space-y-5 md:space-y-6">

      {(loadError || !portfolio) && (
        <div className={`${dashWell} flex flex-wrap items-center justify-between gap-3 border border-amber-500/25 bg-amber-500/8`}>
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-[13px] text-ink leading-relaxed">
              Couldn&apos;t load your section content, so completion looks empty even if the live site has data.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fetchFull()}
            disabled={refreshing}
            className={dashBtnSecondary}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Retry
          </button>
        </div>
      )}

      {/* Hero glass panel */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="builder-card relative overflow-hidden !p-6 md:!p-8"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(ellipse 70% 80% at 100% 0%, color-mix(in oklab, var(--color-accent) 18%, transparent), transparent 55%)",
          }}
          aria-hidden
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end gap-6">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className={`${dashBadge} gap-1.5 ${
                  isLive
                    ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                    : "bg-amber-500/12 text-amber-700 dark:text-amber-400 border border-amber-500/20"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-emerald-500 animate-pulse" : "bg-amber-400"}`} />
                {isLive ? "Live" : "Draft"}
              </span>
              {host && (
                <span className="inline-flex items-center gap-1.5 text-[12px] text-muted font-mono builder-glass rounded-full pl-3 pr-1.5 py-1">
                  <Globe className="w-3 h-3 shrink-0 opacity-70" />
                  <span className="truncate max-w-[220px]">{host}</span>
                  {liveUrl && <CopyButton text={liveUrl} />}
                </span>
              )}
            </div>

            <h1 className="font-builder text-[26px] md:text-[30px] font-bold text-ink tracking-[-0.02em] leading-[1.15]">
              {title}
            </h1>
            <p className="text-[13.5px] text-muted mt-2 max-w-[520px] leading-relaxed">
              {completedCount} of {totalCount} sections complete · {completionPct}% built
            </p>

            <div className="mt-5 max-w-md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] font-semibold text-muted">Completion</span>
                <span className="text-[12px] font-bold text-accent tabular-nums">{completionPct}%</span>
              </div>
              <div className="h-2 rounded-full builder-glass overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPct}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-accent to-[#6b8cff]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href={editorUrl} className={dashBtnPrimary}>
              <Edit3 className="w-4 h-4" /> Open Editor
            </Link>
            {liveUrl && (
              <a href={liveUrl} target="_blank" rel="noopener noreferrer" className={dashBtnSecondary}>
                <Eye className="w-4 h-4" /> Preview
              </a>
            )}
            <Link href="/dashboard/templates" className={dashBtnSecondary}>
              <Palette className="w-4 h-4" /> Template
            </Link>
            <button
              type="button"
              onClick={() => fetchFull(true)}
              disabled={refreshing}
              className={`${dashBtnSecondary} !w-11 !px-0`}
              aria-label="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </motion.div>

      {/* KPI glass chips */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            label: "Completion",
            value: `${completionPct}%`,
            hint: `${completedCount}/${totalCount} sections`,
            icon: CheckCircle2,
            accent: true,
          },
          {
            label: "Status",
            value: isLive ? "Published" : "Draft",
            hint: isLive ? "Visible to the world" : "Not live yet",
            icon: isLive ? Rocket : AlertTriangle,
          },
          {
            label: "Template",
            value: templateName.charAt(0).toUpperCase() + templateName.slice(1),
            hint: host || "URL not set",
            icon: Layout,
          },
        ].map(({ label, value, hint, icon: Icon, accent }) => (
          <div
            key={label}
            className={`builder-card !p-4 md:!p-5 ${accent ? "ring-1 ring-accent/20" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted">{label}</p>
                <p className="font-builder text-[22px] font-bold text-ink tracking-tight mt-1 tabular-nums">
                  {value}
                </p>
                <p className="text-[12px] text-muted mt-1 truncate">{hint}</p>
              </div>
              <div className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 ${
                accent ? "bg-accent-soft dark:bg-accent-muted text-accent" : "builder-glass text-muted"
              }`}>
                <Icon className="w-[18px] h-[18px]" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5 md:gap-6 items-start">

        {/* Left */}
        <div className="space-y-5">
          {/* Details strip */}
          <div className="builder-card !p-5 md:!p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-builder text-[15px] font-bold text-ink tracking-tight">Portfolio details</h2>
                <p className="text-[12px] text-muted mt-0.5">Template & publishing</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { label: "Template", value: templateName.charAt(0).toUpperCase() + templateName.slice(1), icon: Layout },
                { label: "URL", value: host || "Not set", icon: Globe, mono: true },
                { label: "Status", value: isLive ? "Published" : "Draft", icon: isLive ? Rocket : AlertTriangle },
              ].map(({ label, value, icon: Icon, mono }) => (
                <div key={label} className={`${dashWell} flex items-center gap-3 !p-3.5`}>
                  <div className="w-9 h-9 rounded-[12px] builder-glass flex items-center justify-center text-accent shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-muted uppercase tracking-[0.08em]">{label}</p>
                    <p className={`text-[13px] font-semibold text-ink truncate ${mono ? "font-mono text-[11px]" : ""}`}>
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sections */}
          <div>
            <div className="flex items-end justify-between mb-3.5 px-0.5">
              <h2 className="font-builder text-[15px] font-bold text-ink tracking-tight">
                Content sections
              </h2>
              <span className="text-[12px] font-semibold text-muted">
                {completedCount}/{totalCount} complete
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sectionStatus.map((section, i) => (
                <motion.div
                  key={section.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <SectionCard section={section} isComplete={section.done} />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="builder-card !p-5 md:!p-6">
            <h2 className="font-builder text-[15px] font-bold text-ink tracking-tight mb-4">
              Quick actions
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { label: "Open Editor", icon: Edit3, href: editorUrl, primary: true },
                { label: "Templates", icon: Palette, href: "/dashboard/templates" },
                { label: "Analytics", icon: BarChart3, href: "/dashboard/analytics" },
                { label: "AI Builder", icon: Zap, href: "/builder" },
                { label: "Settings", icon: Settings, href: "/dashboard/profile" },
                ...(liveUrl
                  ? [{ label: "View Live", icon: ExternalLink, href: liveUrl, target: "_blank", live: true }]
                  : []),
              ].map(({ label, icon: Icon, href, primary, target, live }) => (
                <Link
                  key={label}
                  href={href}
                  {...(target ? { target, rel: "noopener noreferrer" } : {})}
                  className={
                    primary
                      ? `${dashBtnPrimary} !justify-start`
                      : live
                        ? `${dashBtnSecondary} !justify-start !bg-emerald-500/10 !text-emerald-600 dark:!text-emerald-400 !border-emerald-500/20`
                        : `${dashBtnSecondary} !justify-start`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-4 xl:sticky xl:top-[68px]">
          <div className="builder-card overflow-hidden !p-0">
            <div className="px-4 py-3.5 border-b border-white/40 dark:border-white/[0.06] flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-ink">Live preview</h3>
              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-accent hover:opacity-80 flex items-center gap-1"
                >
                  Open <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <div
              ref={previewRef}
              className="relative overflow-hidden bg-white/20 dark:bg-black/20"
              style={{ height: 210 }}
            >
              {previewUrl ? (
                <div
                  className="absolute top-0 left-0 origin-top-left"
                  style={{
                    width: `${1280}px`,
                    height: `${Math.round(210 / previewScale)}px`,
                    transform: `scale(${previewScale})`,
                  }}
                >
                  <iframe
                    src={previewUrl}
                    style={{ width: "1280px", height: "100%", border: "none" }}
                    title="Portfolio preview"
                    loading="lazy"
                    sandbox="allow-same-origin allow-scripts"
                  />
                </div>
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${templateGrad} flex flex-col items-center justify-center gap-2`}>
                  <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                    <Layout className="w-6 h-6 text-white/70" />
                  </div>
                  <p className="text-white/60 text-[12px] font-medium capitalize">{templateName} template</p>
                </div>
              )}
            </div>
          </div>

          <div className="builder-card !p-5">
            <h3 className="font-builder text-[14px] font-bold text-ink tracking-tight mb-4">
              Launch checklist
            </h3>
            <div className="space-y-2.5">
              {checklist.map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      item.done
                        ? "border-emerald-500 bg-emerald-500"
                        : "border-white/50 dark:border-white/20 builder-glass"
                    }`}
                  >
                    {item.done && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12">
                        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <span
                    className={`text-[13px] ${
                      item.done ? "text-muted line-through" : "text-ink font-medium"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
            {!isLive && (
              <Link href={editorUrl} className={`${dashBtnPrimary} w-full mt-5`}>
                <Rocket className="w-4 h-4" /> Publish portfolio
              </Link>
            )}
          </div>

          <div className="builder-card !p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-builder text-[14px] font-bold text-ink tracking-tight">
                Content progress
              </h3>
              <span className="text-[12px] font-bold text-accent tabular-nums">{completionPct}%</span>
            </div>
            <div className="h-2 rounded-full builder-glass overflow-hidden mb-4">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionPct}%` }}
                transition={{ duration: 0.8 }}
                className="h-full rounded-full bg-gradient-to-r from-accent to-[#6b8cff]"
              />
            </div>
            <div className="space-y-0.5">
              {sectionStatus.map((s) => (
                <Link
                  key={s.id}
                  href={s.path}
                  className="flex items-center gap-2.5 py-2 px-2 -mx-2 rounded-[12px] hover:bg-white/35 dark:hover:bg-white/[0.05] transition-colors group"
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${s.done ? "bg-emerald-500" : "bg-muted/40"}`} />
                  <span className={`text-[12px] flex-1 ${s.done ? "text-muted" : "text-ink font-medium"}`}>
                    {s.label}
                  </span>
                  <ArrowRight className="w-3 h-3 text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          </div>

          {!isLive && (
            <div className="rounded-[22px] bg-accent p-5 text-white shadow-[0_14px_32px_rgba(43,108,255,0.28)]">
              <p className="text-[12px] font-semibold text-white/75 mb-1">Ready when you are</p>
              <p className="text-[15px] font-bold leading-snug mb-3.5">
                Finish a few sections, then publish to go live.
              </p>
              <Link
                href={editorUrl}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[12px] font-bold transition-colors backdrop-blur-md border border-white/20"
              >
                <Edit3 className="w-3.5 h-3.5" /> Continue editing
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
