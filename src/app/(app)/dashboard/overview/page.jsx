'use client';

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  FileText,
  BarChart3,
  Globe,
  Edit3,
  Eye,
  MoreVertical,
  Copy,
  Trash2,
  ExternalLink,
  LayoutTemplate,
  TrendingUp,
  Users,
  Share2,
  ArrowRight,
  Loader2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import { getPortfolioSubdomainUrl, getPortfolioSubdomainHost } from "@/lib/portfolio-url";

function formatNumber(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "k";
  return String(n);
}

function statusBadge(status) {
  if (status === "published")
    return "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800";
  if (status === "draft")
    return "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800";
  return "bg-subtle text-muted border-border";
}

export default function OverviewPage() {
  const router = useRouter();
  const { user, portfolios, primaryPortfolio, loadingPortfolios, handleDeletePortfolio } = useDashboard();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const menuRef = useRef(null);

  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch("/api/analytics?period=7");
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const totals = analytics?.totals || { views: 0, uniqueVisitors: 0 };
  const chart = analytics?.chart || [];
  const hasTraffic = totals.views > 0 || totals.uniqueVisitors > 0;
  const viewUrl = primaryPortfolio?.slug ? getPortfolioSubdomainUrl(primaryPortfolio.slug) : null;

  const copyUrl = () => {
    if (!viewUrl) return;
    navigator.clipboard.writeText(viewUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  async function handleDelete() {
    if (!primaryPortfolio) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}`, { method: "DELETE" });
      if (res.ok) {
        handleDeletePortfolio(primaryPortfolio.id);
        setConfirmDelete(false);
        setMenuOpen(false);
      }
    } finally {
      setDeleting(false);
    }
  }

  const stats = [
    {
      label: "Views (7 days)",
      value: loadingAnalytics ? "—" : formatNumber(totals.views),
      icon: TrendingUp,
      color: "text-accent",
      bg: "bg-accent/10 dark:bg-accent/20",
    },
    {
      label: "Unique visitors",
      value: loadingAnalytics ? "—" : formatNumber(totals.uniqueVisitors),
      icon: Users,
      color: "text-accent",
      bg: "bg-accent/10 dark:bg-accent/20",
    },
    {
      label: "Portfolio status",
      value: primaryPortfolio?.status === "published" ? "Live" : primaryPortfolio ? "Draft" : "—",
      icon: Globe,
      color: primaryPortfolio?.status === "published" ? "text-emerald-600 dark:text-emerald-400" : "text-muted",
      bg: primaryPortfolio?.status === "published" ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-subtle",
    },
    {
      label: "Portfolios",
      value: String(portfolios.length),
      icon: LayoutTemplate,
      color: "text-accent",
      bg: "bg-accent/10 dark:bg-accent/20",
    },
  ];

  if (loadingPortfolios) {
    return <LoadingPage message="Loading your dashboard…" />;
  }

  return (
    <div className="space-y-10 pb-10 w-full">
      {/* Welcome */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-sans text-3xl md:text-4xl font-extrabold text-ink tracking-tight transition-colors">
              Welcome back,{" "}
              <span className="text-accent">{user?.name?.split(" ")[0] || "Creator"}</span>
            </h1>
            <p className="text-muted font-medium mt-2 transition-colors">
              Here’s what’s happening with your portfolio.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              className="h-11 px-5 bg-accent hover:bg-accent-hover text-white border-0 rounded-xl font-semibold text-sm shadow-sm transition-colors"
              onClick={() => (primaryPortfolio ? router.push(`/edit?id=${primaryPortfolio.id}`) : router.push("/"))}
            >
              <Plus className="w-4 h-4 mr-2" />
              {primaryPortfolio ? "Edit portfolio" : "Create portfolio"}
            </Button>
            {primaryPortfolio && (
              <Button
                variant="outline"
                className="h-11 px-4 rounded-xl border-border bg-surface hover:bg-subtle text-ink font-medium text-sm transition-colors"
                onClick={() => router.push("/dashboard/analytics")}
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </Button>
            )}
          </div>
        </div>
      </motion.section>

      {/* At a glance */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i, duration: 0.3 }}
            className="bg-surface p-5 rounded-2xl border border-border shadow-sm transition-colors hover:shadow-md"
          >
            <div className={`inline-flex p-2.5 rounded-xl ${stat.bg} ${stat.color} transition-colors mb-3`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-muted text-[11px] font-bold uppercase tracking-widest transition-colors">
              {stat.label}
            </p>
            <p className="text-xl font-bold text-ink mt-0.5 transition-colors">
              {loadingAnalytics && (stat.label === "Views (7 days)" || stat.label === "Unique visitors")
                ? "…"
                : stat.value}
            </p>
          </motion.div>
        ))}
      </section>

      {/* Primary portfolio */}
      <section>
        <h2 className="text-lg font-bold text-ink mb-4 tracking-tight transition-colors">
          Your portfolio
        </h2>

        {loadingPortfolios ? (
          <div className="bg-surface rounded-2xl border border-border h-64 animate-pulse transition-colors" />
        ) : !primaryPortfolio ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface rounded-2xl border-2 border-dashed border-border p-12 md:p-16 text-center transition-colors"
          >
            <div className="w-16 h-16 rounded-2xl bg-subtle flex items-center justify-center text-muted mx-auto mb-5 transition-colors">
              <FileText className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-ink mb-2 transition-colors">No portfolio yet</h3>
            <p className="text-muted font-medium max-w-sm mx-auto mb-8 transition-colors">
              Create your first portfolio to get a live site, track visitors, and share your work.
            </p>
            <Button
              onClick={() => router.push("/")}
              className="h-12 px-8 bg-accent hover:bg-accent-hover text-white border-0 rounded-xl font-bold shadow-sm transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create portfolio
            </Button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden transition-colors hover:shadow-md"
          >
            <div className="flex flex-col sm:flex-row">
              <div className="sm:w-40 flex-shrink-0 bg-gradient-to-br from-accent/20 to-accent/5 dark:from-accent/25 dark:to-accent/10 flex items-center justify-center p-8 transition-colors">
                <LayoutTemplate className="w-16 h-16 text-accent/60 dark:text-accent/70" />
              </div>
              <div className="flex-1 p-6 flex flex-col sm:flex-row sm:items-center gap-6">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="text-lg font-bold text-ink truncate transition-colors">
                      {primaryPortfolio.title}
                    </h3>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusBadge(primaryPortfolio.status)}`}
                    >
                      {primaryPortfolio.status}
                    </span>
                  </div>
                  {primaryPortfolio.slug && (
                    <p className="text-muted text-sm font-medium flex items-center gap-1.5 transition-colors">
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{getPortfolioSubdomainHost(primaryPortfolio.slug)}</span>
                    </p>
                  )}
                  <p className="text-muted text-xs mt-2 transition-colors">
                    Template: {(primaryPortfolio.machineName || "elegance").replace(/^./, (c) => c.toUpperCase())}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="sm"
                    className="h-10 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white border-0 font-semibold text-xs transition-colors"
                    onClick={() => router.push(`/edit?id=${primaryPortfolio.id}`)}
                  >
                    <Edit3 className="w-3.5 h-3.5 mr-1.5" />
                    Edit
                  </Button>
                  {viewUrl && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-10 px-4 rounded-xl border-border bg-surface hover:bg-subtle font-semibold text-xs transition-colors"
                        onClick={() => window.open(viewUrl, "_blank")}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-10 px-4 rounded-xl border-border bg-surface hover:bg-subtle font-semibold text-xs transition-colors"
                        onClick={copyUrl}
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 mr-1.5" />
                        )}
                        {copied ? "Copied" : "Copy URL"}
                      </Button>
                    </>
                  )}
                  <div className="relative" ref={menuRef}>
                    <button
                      type="button"
                      className="h-10 w-10 rounded-xl border border-border bg-surface hover:bg-subtle flex items-center justify-center text-muted hover:text-ink transition-colors"
                      onClick={() => setMenuOpen((v) => !v)}
                      aria-label="More options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    <AnimatePresence>
                      {menuOpen && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.96, y: -4 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96, y: -4 }}
                          className="absolute right-0 top-12 z-30 w-48 bg-surface border border-border rounded-xl shadow-lg py-1.5 text-sm overflow-hidden"
                        >
                          <button
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-ink hover:bg-subtle transition-colors font-medium text-left"
                            onClick={() => {
                              router.push(`/edit?id=${primaryPortfolio.id}`);
                              setMenuOpen(false);
                            }}
                          >
                            <Edit3 className="w-4 h-4 text-muted" />
                            Full editor
                          </button>
                          {viewUrl && (
                            <button
                              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-ink hover:bg-subtle transition-colors font-medium text-left"
                              onClick={() => {
                                window.open(viewUrl, "_blank");
                                setMenuOpen(false);
                              }}
                            >
                              <ExternalLink className="w-4 h-4 text-muted" />
                              Open in new tab
                            </button>
                          )}
                          <div className="h-px bg-border my-1" />
                          <button
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-danger hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors font-semibold text-left"
                            onClick={() => {
                              setConfirmDelete(true);
                              setMenuOpen(false);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete portfolio
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </section>

      {/* Quick actions */}
      {!loadingPortfolios && primaryPortfolio && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="grid sm:grid-cols-2 gap-4"
        >
          <Link
            href="/dashboard/analytics"
            className="group block bg-surface rounded-2xl border border-border p-6 shadow-sm hover:shadow-md hover:border-accent/30 transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex p-2.5 rounded-xl bg-accent/10 dark:bg-accent/20 text-accent mb-3 transition-colors">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-ink group-hover:text-accent transition-colors">
                  View analytics
                </h3>
                <p className="text-muted text-sm mt-1 transition-colors">
                  {hasTraffic
                    ? `${formatNumber(totals.views)} views and ${formatNumber(totals.uniqueVisitors)} visitors in the last 7 days`
                    : "See views, visitors, and traffic sources"}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-muted group-hover:text-accent group-hover:translate-x-1 transition-all shrink-0" />
            </div>
          </Link>
          <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm transition-colors">
            <div className="inline-flex p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 mb-3 transition-colors">
              <Share2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-ink transition-colors">Share your site</h3>
            <p className="text-muted text-sm mt-1 mb-4 transition-colors">
              Copy the link or open it in a new tab to share.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                className="rounded-xl border-border font-semibold text-xs"
                onClick={copyUrl}
              >
                {copied ? <Check className="w-3.5 h-3.5 mr-1.5" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                {copied ? "Copied" : "Copy URL"}
              </Button>
              {viewUrl && (
                <Button
                  size="sm"
                  className="rounded-xl bg-accent hover:bg-accent-hover text-white border-0 font-semibold text-xs"
                  onClick={() => window.open(viewUrl, "_blank")}
                >
                  <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                  Open live site
                </Button>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Delete confirmation */}
      <AnimatePresence>
        {confirmDelete && primaryPortfolio && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 dark:bg-ink/40 backdrop-blur-sm p-4"
            onClick={() => setConfirmDelete(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 8 }}
              className="bg-surface rounded-2xl p-8 max-w-sm w-full shadow-xl border border-border"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-danger mb-5">
                <Trash2 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-ink mb-2">Delete portfolio?</h3>
              <p className="text-muted text-sm leading-relaxed mb-6">
                <strong>"{primaryPortfolio.title}"</strong> and its subdomain will be removed. This can’t be undone.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 h-11 rounded-xl border-border font-semibold"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 h-11 rounded-xl bg-danger hover:bg-red-700 text-white border-0 font-semibold"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    "Delete"
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
