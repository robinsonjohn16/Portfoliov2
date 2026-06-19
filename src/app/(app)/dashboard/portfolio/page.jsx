'use client';

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import Link from "next/link";
import {
  Edit3, Eye, Share2, Globe, CheckCircle2, Circle, ArrowRight,
  User, Briefcase, GraduationCap, FolderKanban, Award, MessageSquare,
  Phone, Info, Rocket, Layout, Copy, Check, ExternalLink,
  Zap, Palette, BarChart3, RefreshCw, AlertTriangle,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";

/* ── Section definitions ── */
const SECTIONS = [
  {
    id: "about",          label: "About & Skills",    icon: User,
    path: "/dashboard/portfolio/about",
    description: "Summary, highlights, years of experience & skills",
    check: (p) => !!p?.about?.summary || (p?.skills?.length > 0),
  },
  {
    id: "experience",     label: "Experience",         icon: Briefcase,
    path: "/dashboard/portfolio/experience",
    description: "Work history and professional roles",
    check: (p) => Array.isArray(p?.experience) && p.experience.length > 0,
  },
  {
    id: "education",      label: "Education",          icon: GraduationCap,
    path: "/dashboard/portfolio/education",
    description: "Degrees, certifications and academic history",
    check: (p) => Array.isArray(p?.education) && p.education.length > 0,
  },
  {
    id: "projects",       label: "Projects",           icon: FolderKanban,
    path: "/dashboard/portfolio/projects",
    description: "Portfolio projects and case studies",
    check: (p) => Array.isArray(p?.projects) && p.projects.length > 0,
  },
  {
    id: "certifications", label: "Certifications",     icon: Award,
    path: "/dashboard/portfolio/certifications",
    description: "Licenses, certificates & achievements",
    check: (p) => Array.isArray(p?.certifications) && p.certifications.length > 0,
  },
  {
    id: "testimonials",   label: "Testimonials",       icon: MessageSquare,
    path: "/dashboard/portfolio/testimonials",
    description: "Client and colleague reviews",
    check: (p) => Array.isArray(p?.testimonials) && p.testimonials.length > 0,
  },
  {
    id: "contact",        label: "Contact & Links",    icon: Phone,
    path: "/dashboard/portfolio/contact",
    description: "Social profiles and custom links",
    check: (p) => {
      const sl = p?.socialLinks || {};
      return !!(sl.github || sl.linkedin || sl.twitter || (sl.customLinks?.length > 0));
    },
  },
];

const TEMPLATE_GRADIENTS = {
  care:      "from-violet-600 via-purple-700 to-indigo-800",
  elegance:  "from-slate-700 via-slate-800 to-slate-900",
  minimal:   "from-stone-400 via-stone-500 to-stone-700",
  default:   "from-violet-500 via-purple-600 to-fuchsia-700",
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
    <button type="button" onClick={copy}
      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

function SectionCard({ section, isComplete, portfolioId }) {
  const Icon = section.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative flex flex-col gap-3 p-5 rounded-2xl border bg-white dark:bg-[#0f0f28] border-slate-200 dark:border-white/[0.08] hover:border-violet-300 dark:hover:border-violet-500/40 hover:shadow-md dark:hover:shadow-violet-500/5 transition-all duration-200"
    >
      {/* Status dot */}
      <div className="absolute top-4 right-4">
        {isComplete ? (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">Done</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
            <Circle className="w-3 h-3 text-amber-500" />
            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wide">Empty</span>
          </div>
        )}
      </div>

      {/* Icon */}
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
        isComplete
          ? "bg-violet-100 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400"
          : "bg-slate-100 dark:bg-white/[0.05] text-slate-400 dark:text-slate-500 group-hover:bg-violet-100 dark:group-hover:bg-violet-500/10 group-hover:text-violet-600 dark:group-hover:text-violet-400"
      }`}>
        <Icon className="w-5 h-5" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 pr-16">
        <h3 className="text-[14px] font-bold text-slate-900 dark:text-white leading-tight mb-0.5">{section.label}</h3>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed">{section.description}</p>
      </div>

      {/* Edit button */}
      <Link href={section.path}
        className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-xl text-[12px] font-semibold self-start transition-all border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:bg-violet-600 hover:border-violet-600 hover:text-white dark:hover:bg-violet-600 dark:hover:border-violet-600 dark:hover:text-white group-hover:border-violet-300 dark:group-hover:border-violet-500/40">
        <Edit3 className="w-3 h-3" />
        {isComplete ? "Edit" : "Add content"}
        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
      </Link>
    </motion.div>
  );
}

function NoPortfolioState({ router }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 flex items-center justify-center mb-6 border border-violet-200 dark:border-violet-500/20">
        <Rocket className="w-12 h-12 text-violet-500" />
      </div>
      <h2 className="text-[24px] font-bold text-slate-900 dark:text-white mb-2">No portfolio yet</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm text-[14px] leading-relaxed">
        Create your first portfolio to start building your online presence.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={() => router.push("/")}
          className="h-11 px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-[14px] transition-colors shadow-md shadow-violet-500/25 flex items-center gap-2">
          <Zap className="w-4 h-4" /> Create with AI
        </button>
        <button onClick={() => router.push("/dashboard/templates")}
          className="h-11 px-6 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 font-semibold text-[14px] transition-colors hover:border-violet-300 dark:hover:border-violet-500/40 flex items-center gap-2">
          <Layout className="w-4 h-4" /> Browse Templates
        </button>
      </div>
    </motion.div>
  );
}

export default function BuildPage() {
  const router = useRouter();
  const { primaryPortfolio, loadingPortfolios, user } = useDashboard();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const previewRef = useRef(null);
  const [previewScale, setPreviewScale] = useState(0.22);

  const fetchFull = useCallback(async (silent = false) => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}`);
      if (res.ok) {
        const data = await res.json();
        setPortfolio(data.portfolio);
      }
    } catch (_) {}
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

  const pf = portfolio || primaryPortfolio;
  const isLive = pf?.status === "published";
  const slug   = pf?.slug || "";
  const liveUrl = slug ? getPortfolioSubdomainUrl(slug) : null;
  const editorUrl = `/edit?id=${primaryPortfolio.id}`;
  const templateName = pf?.machineName || "elegance";
  const templateGrad = TEMPLATE_GRADIENTS[templateName] || TEMPLATE_GRADIENTS.default;

  const previewUrl = slug ? `/portfolio/${slug}?__preview=1` : null;

  const sectionStatus = SECTIONS.map((s) => ({ ...s, done: s.check(pf) }));
  const completedCount = sectionStatus.filter((s) => s.done).length;
  const totalCount = SECTIONS.length;
  const completionPct = Math.round((completedCount / totalCount) * 100);

  const profileComplete = !!(pf?.profile?.name || user?.name);

  const checklist = [
    { label: "Portfolio created",     done: true },
    { label: "Profile filled in",     done: profileComplete },
    { label: "At least 1 section",    done: completedCount > 0 },
    { label: "Template selected",     done: !!templateName },
    { label: "Portfolio published",   done: isLive },
    { label: "Custom domain linked",  done: false },
  ];

  return (
    <div className="w-full max-w-[1300px] pb-12">

      {/* ── Header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-50 via-purple-50/70 to-indigo-50 dark:from-[#120f2a] dark:via-[#1a1040] dark:to-[#0f0820] border border-violet-100 dark:border-white/[0.07] px-8 py-8 mb-7">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_60%,rgba(124,58,237,0.07),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_20%_60%,rgba(124,58,237,0.18),transparent_55%)] pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-2.5 h-2.5 rounded-full ${isLive ? "bg-emerald-500 animate-pulse" : "bg-amber-400"}`} />
              <span className={`text-[12px] font-semibold ${isLive ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                {isLive ? "Live" : "Draft"}
              </span>
              {slug && (
                <>
                  <span className="text-slate-300 dark:text-white/20">·</span>
                  <span className="text-[12px] text-slate-500 dark:text-slate-400 font-mono truncate max-w-[200px]">{slug}.portfolia.com</span>
                  {liveUrl && <CopyButton text={liveUrl} />}
                </>
              )}
            </div>
            <h1 className="text-[26px] md:text-[30px] font-bold text-slate-900 dark:text-white tracking-tight leading-tight mb-1">
              {pf?.title || `${user?.name?.split(" ")[0] || "Your"}'s Portfolio`}
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-[14px]">
              {completedCount} of {totalCount} sections complete · {completionPct}% built
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href={editorUrl}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[13px] font-semibold shadow-md shadow-violet-500/25 transition-colors">
              <Edit3 className="w-4 h-4" /> Open Editor
            </Link>
            {liveUrl && (
              <a href={liveUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-5 rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 text-[13px] font-semibold hover:border-violet-300 dark:hover:border-violet-500/40 transition-colors">
                <Eye className="w-4 h-4" /> Preview
              </a>
            )}
            <Link href="/dashboard/templates"
              className="inline-flex items-center gap-2 h-10 px-5 rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 text-[13px] font-semibold hover:border-violet-300 dark:hover:border-violet-500/40 transition-colors">
              <Palette className="w-4 h-4" /> Template
            </Link>
            <button type="button" onClick={() => fetchFull(true)} disabled={refreshing}
              className="w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-white/[0.04] text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors disabled:opacity-50">
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="relative mt-6">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">Portfolio completion</span>
            <span className="text-[12px] font-bold text-violet-600 dark:text-violet-400">{completionPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-violet-100 dark:bg-white/[0.06] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPct}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400"
            />
          </div>
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6 items-start">

        {/* ── Left: sections grid ── */}
        <div className="space-y-5">
          {/* Portfolio card */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Portfolio Details</h2>
                <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">Template &amp; publishing settings</p>
              </div>
              {isLive
                ? <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Live</span>
                : <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 text-[11px] font-bold"><AlertTriangle className="w-3 h-3" />Draft</span>
              }
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: "Template",    value: templateName.charAt(0).toUpperCase() + templateName.slice(1), icon: Layout },
                { label: "URL",         value: slug ? `${slug}.portfolia.com` : "Not set", icon: Globe, mono: true },
                { label: "Status",      value: isLive ? "Published" : "Draft",              icon: isLive ? Rocket : AlertTriangle },
              ].map(({ label, value, icon: Icon, mono }) => (
                <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.05]">
                  <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-500/15 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{label}</p>
                    <p className={`text-[13px] font-semibold text-slate-900 dark:text-white truncate ${mono ? "font-mono text-[11px]" : ""}`}>{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sections */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                Content Sections
                <span className="ml-2 text-[12px] font-semibold text-slate-400 dark:text-slate-500">
                  {completedCount}/{totalCount} complete
                </span>
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sectionStatus.map((section, i) => (
                <motion.div key={section.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <SectionCard section={section} isComplete={section.done} portfolioId={primaryPortfolio.id} />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
            <h2 className="text-[15px] font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "Open Editor",    icon: Edit3,     href: editorUrl,                    color: "bg-violet-600 text-white hover:bg-violet-700" },
                { label: "Browse Templates", icon: Palette, href: "/dashboard/templates",       color: "bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-400" },
                { label: "Analytics",      icon: BarChart3, href: "/dashboard/analytics",       color: "bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-400" },
                { label: "AI Generator",   icon: Zap,       href: "/",                          color: "bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-400" },
                { label: "Settings",       icon: Info,      href: "/dashboard/profile",         color: "bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-400" },
                ...(liveUrl ? [{ label: "View Live",  icon: ExternalLink, href: liveUrl, target: "_blank", color: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/20" }] : []),
              ].map(({ label, icon: Icon, href, color, target }) => (
                <Link key={label} href={href} {...(target ? { target } : {})}
                  className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-[13px] font-semibold transition-all border border-transparent ${color}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right sidebar ── */}
        <div className="space-y-4 xl:sticky xl:top-[68px]">

          {/* Mini preview */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-slate-900 dark:text-white">Live Preview</h3>
              {liveUrl && (
                <a href={liveUrl} target="_blank" rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 flex items-center gap-1">
                  Open <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            {/* Preview area */}
            <div ref={previewRef} className="relative overflow-hidden bg-slate-50 dark:bg-[#080818]" style={{ height: 200 }}>
              {previewUrl ? (
                <div
                  className="absolute top-0 left-0 origin-top-left"
                  style={{
                    width: `${1280}px`,
                    height: `${Math.round(200 / previewScale)}px`,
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
                  <p className="text-white/40 text-[11px]">Add content to see preview</p>
                </div>
              )}
            </div>
          </div>

          {/* Completion checklist */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
            <h3 className="text-[14px] font-bold text-slate-900 dark:text-white mb-4">Launch Checklist</h3>
            <div className="space-y-2.5">
              {checklist.map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                    item.done ? "border-emerald-500 bg-emerald-500" : "border-slate-300 dark:border-white/[0.18]"
                  }`}>
                    {item.done && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12">
                        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-[13px] ${item.done ? "text-slate-700 dark:text-slate-300 line-through opacity-60" : "text-slate-700 dark:text-slate-300"}`}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
            {!isLive && (
              <Link href={editorUrl}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[13px] font-semibold transition-colors shadow-md shadow-violet-500/20">
                <Rocket className="w-4 h-4" /> Publish Portfolio
              </Link>
            )}
          </div>

          {/* Section summary */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
            <h3 className="text-[14px] font-bold text-slate-900 dark:text-white mb-3">
              Content Progress
              <span className="ml-2 text-[12px] font-normal text-slate-400 dark:text-slate-500">{completionPct}%</span>
            </h3>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.05] overflow-hidden mb-4">
              <motion.div initial={{ width: 0 }} animate={{ width: `${completionPct}%` }} transition={{ duration: 0.8 }}
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400" />
            </div>
            <div className="space-y-2">
              {sectionStatus.map((s) => (
                <Link key={s.id} href={s.path}
                  className="flex items-center gap-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-white/[0.02] -mx-2 px-2 rounded-lg transition-colors group">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${s.done ? "bg-emerald-500" : "bg-slate-300 dark:bg-white/20"}`} />
                  <span className={`text-[12px] flex-1 ${s.done ? "text-slate-600 dark:text-slate-400" : "text-slate-500 dark:text-slate-500"}`}>
                    {s.label}
                  </span>
                  <ArrowRight className="w-3 h-3 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
