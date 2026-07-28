'use client';

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  RefreshCw,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  ArrowUpDown,
  ClipboardCheck,
  Users,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import {
  DashCard,
  DashPageHeader,
  DashKpi,
  DashSegmented,
  dashBtnSecondary,
  dashBadge,
  dashInput,
} from "@/components/dashboard/ui";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "incomplete", label: "Incomplete" },
  { id: "launch-ready", label: "Launch-ready" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Draft" },
];

function StatusBadge({ status }) {
  if (status === "published") {
    return (
      <span className={`${dashBadge} bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20`}>
        Published
      </span>
    );
  }
  return (
    <span className={`${dashBadge} builder-glass text-muted`}>
      {status === "draft" ? "Draft" : status || "Unknown"}
    </span>
  );
}

function PctBar({ pct }) {
  const color =
    pct >= 80 ? "bg-emerald-500" : pct >= 40 ? "bg-amber-500" : "bg-rose-500";
  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="flex-1 h-1.5 rounded-full bg-subtle dark:bg-white/10 overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      <span className="text-[12px] font-bold tabular-nums text-ink w-9 text-right">{pct}%</span>
    </div>
  );
}

export default function AdminPortfolioCheckerPage() {
  const router = useRouter();
  const { isAdmin, sessionStatus, showToast } = useDashboard();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortAsc, setSortAsc] = useState(true);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(query.trim()), 300);
    return () => clearTimeout(t);
  }, [query]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/portfolios?check=1");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setRows(data.portfolios || []);
    } catch (err) {
      showToast?.(err.message || "Failed to load portfolios.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (sessionStatus === "loading") return;
    if (sessionStatus !== "authenticated" || !isAdmin) {
      router.replace("/dashboard/overview");
      return;
    }
    load();
  }, [sessionStatus, isAdmin, router, load]);

  const filtered = useMemo(() => {
    let list = rows;
    const q = debouncedQ.toLowerCase();
    if (q) {
      list = list.filter((r) => {
        const hay = [r.title, r.slug, r.owner?.name, r.owner?.email, r.templateName]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }
    if (filter === "incomplete") {
      list = list.filter((r) => !r.completeness?.contentComplete);
    } else if (filter === "launch-ready") {
      list = list.filter((r) => r.completeness?.launchReady);
    } else if (filter === "published" || filter === "draft") {
      list = list.filter((r) => r.status === filter);
    }
    const sorted = [...list].sort((a, b) => {
      const pa = a.completeness?.completionPct ?? 0;
      const pb = b.completeness?.completionPct ?? 0;
      return sortAsc ? pa - pb : pb - pa;
    });
    return sorted;
  }, [rows, debouncedQ, filter, sortAsc]);

  const kpis = useMemo(() => {
    const total = rows.length;
    const incomplete = rows.filter((r) => !r.completeness?.contentComplete).length;
    const launchReady = rows.filter((r) => r.completeness?.launchReady).length;
    const avg =
      total > 0
        ? Math.round(
            rows.reduce((s, r) => s + (r.completeness?.completionPct ?? 0), 0) / total
          )
        : 0;
    return { total, incomplete, launchReady, avg };
  }, [rows]);

  if (sessionStatus === "loading" || !isAdmin || loading) {
    return <LoadingPage message="Loading portfolio checker…" />;
  }

  return (
    <div className="w-full max-w-[1200px] space-y-6 md:space-y-8 pb-12">
      <DashPageHeader
        showTitle
        crumb="ADMIN"
        title="Portfolio checker"
        description="Completeness across user portfolios — missing sections and launch checklist."
        actions={
          <button type="button" onClick={load} className={dashBtnSecondary}>
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <DashKpi label="Total" value={kpis.total} icon={ClipboardCheck} />
        <DashKpi label="Incomplete" value={kpis.incomplete} hint="Missing sections" icon={Circle} />
        <DashKpi label="Launch-ready" value={kpis.launchReady} icon={CheckCircle2} />
        <DashKpi label="Avg completion" value={`${kpis.avg}%`} icon={Users} />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, owner, template…"
            className={`${dashInput} !pl-10`}
          />
        </div>
        <DashSegmented options={FILTERS} value={filter} onChange={setFilter} />
        <button
          type="button"
          onClick={() => setSortAsc((v) => !v)}
          className={dashBtnSecondary}
          title="Sort by completion"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          {sortAsc ? "Low to high" : "High to low"}
        </button>
      </div>

      {filtered.length === 0 ? (
        <DashCard>
          <p className="text-[13px] text-muted">No portfolios match this filter.</p>
        </DashCard>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((p) => {
            const c = p.completeness || {};
            const pct = c.completionPct ?? 0;
            const open = !!expanded[p.id];
            const missing = c.missingSections || [];
            return (
              <DashCard key={p.id} className="!p-0 overflow-hidden">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpanded((s) => ({ ...s, [p.id]: !open }))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setExpanded((s) => ({ ...s, [p.id]: !open }));
                    }
                  }}
                  className="w-full text-left p-4 md:p-5 flex flex-col gap-3 hover:bg-white/40 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-[15px] font-bold text-ink truncate">
                          {p.title || "Untitled"}
                        </h3>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="text-[12px] text-muted">
                        {p.owner?.id ? (
                          <Link
                            href={`/dashboard/users/${p.owner.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-accent hover:underline font-medium"
                          >
                            {p.owner.name || p.owner.email || "Owner"}
                          </Link>
                        ) : (
                          "No owner"
                        )}
                        {p.templateName ? ` · ${p.templateName}` : " · No template"}
                      </p>
                      <PctBar pct={pct} />
                      {missing.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {missing.slice(0, 6).map((s) => (
                            <span key={s.id} className={`${dashBadge} builder-glass text-muted`}>
                              {s.label}
                            </span>
                          ))}
                          {missing.length > 6 && (
                            <span className={`${dashBadge} text-muted`}>+{missing.length - 6}</span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {p.url && (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="w-9 h-9 rounded-[12px] builder-glass flex items-center justify-center text-muted hover:text-accent"
                          aria-label="Open live site"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      {open ? (
                        <ChevronUp className="w-4 h-4 text-muted" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-muted" />
                      )}
                    </div>
                  </div>
                </div>

                {open && (
                  <div className="px-4 md:px-5 pb-5 border-t border-border/60 dark:border-white/[0.06] pt-4 space-y-4">
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                        Launch checklist
                      </h4>
                      <ul className="space-y-1.5">
                        {(c.checklist || []).map((item) => (
                          <li key={item.id} className="flex items-center gap-2 text-[13px]">
                            {item.done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-muted shrink-0" />
                            )}
                            <span className={item.done ? "text-ink" : "text-muted"}>{item.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                        Sections ({c.completedCount ?? 0}/{c.totalCount ?? 0})
                      </h4>
                      <ul className="grid sm:grid-cols-2 gap-1.5">
                        {(c.sections || []).map((s) => (
                          <li key={s.id} className="flex items-center gap-2 text-[13px]">
                            {s.done ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            ) : (
                              <Circle className="w-3.5 h-3.5 text-muted shrink-0" />
                            )}
                            <span className={s.done ? "text-ink" : "text-muted"}>{s.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {p.owner?.id && (
                        <Link href={`/dashboard/users/${p.owner.id}`} className={dashBtnSecondary}>
                          Owner
                        </Link>
                      )}
                      {p.url && (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={dashBtnSecondary}
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Live site
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </DashCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
