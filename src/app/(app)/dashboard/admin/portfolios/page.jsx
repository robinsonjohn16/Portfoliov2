'use client';

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArchiveRestore,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Trash2,
  RefreshCw,
  ExternalLink,
  ClipboardCheck,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import {
  DashCard,
  DashPageHeader,
  DashSegmented,
  dashBtnPrimary,
  dashBtnSecondary,
  dashInput,
  dashBadge,
} from "@/components/dashboard/ui";

const TABS = [
  { id: "active", label: "Active" },
  { id: "deleted", label: "Deleted" },
];

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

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
      {status === "draft" ? "Draft" : status || "—"}
    </span>
  );
}

export default function AdminPortfoliosPage() {
  const router = useRouter();
  const { user: currentUser, isAdmin, sessionStatus, showToast } = useDashboard();
  const sessionReady = sessionStatus !== "loading";

  const [tab, setTab] = useState("active");
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState(null);
  const [forceSlugs, setForceSlugs] = useState({});

  const fetchList = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const url =
        tab === "deleted"
          ? "/api/admin/portfolios?deleted=1"
          : "/api/admin/portfolios";
      const res = await fetch(url);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast?.(data.error || "Failed to load portfolios.", "error");
        setPortfolios([]);
        return;
      }
      setPortfolios(data.portfolios || []);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, tab, showToast]);

  useEffect(() => {
    if (!sessionReady) return;
    if (sessionStatus === "authenticated" && !isAdmin) {
      router.replace("/dashboard");
      return;
    }
    if (isAdmin) fetchList();
  }, [sessionReady, sessionStatus, isAdmin, router, fetchList]);

  const restore = async (id, { skipDomain = false } = {}) => {
    setRestoringId(id);
    try {
      const forceSlug = (forceSlugs[id] || "").trim();
      const res = await fetch(`/api/admin/portfolios/${id}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skipDomain,
          ...(forceSlug ? { forceSlug } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.code === "SLUG_TAKEN") {
          showToast?.(
            `${data.error} Enter a free slug above, or restore without subdomain.`,
            "error"
          );
        } else {
          showToast?.(data.error || "Restore failed.", "error");
        }
        return;
      }
      showToast?.(data.message || "Restored.", "success");
      await fetchList();
    } catch {
      showToast?.("Restore failed.", "error");
    } finally {
      setRestoringId(null);
    }
  };

  if (!sessionReady) return <LoadingPage message="Loading…" />;

  if (sessionStatus === "authenticated" && currentUser && !isAdmin) {
    return (
      <div className="max-w-lg mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <DashCard className="w-full text-center">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/15 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6 text-amber-500" />
          </div>
          <h2 className="text-[18px] font-bold text-ink mb-2">Access denied</h2>
          <p className="text-[13px] text-muted mb-5">
            Portfolios admin is only available to administrators.
          </p>
          <button type="button" onClick={() => router.push("/dashboard")} className={dashBtnSecondary}>
            Back to Dashboard
          </button>
        </DashCard>
      </div>
    );
  }

  if (loading) {
    return (
      <LoadingPage
        message={tab === "deleted" ? "Loading deleted portfolios…" : "Loading portfolios…"}
      />
    );
  }

  return (
    <div className="space-y-6 md:space-y-8 pb-10 w-full max-w-[1200px]">
      <DashPageHeader
        showTitle
        crumb="ADMIN"
        title="Portfolios"
        description="Browse active sites or restore soft-deleted portfolios."
        actions={
          <button type="button" onClick={fetchList} className={dashBtnSecondary}>
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        }
      />

      <DashSegmented options={TABS} value={tab} onChange={setTab} />

      {tab === "active" ? (
        portfolios.length === 0 ? (
          <DashCard>
            <p className="text-[13px] text-muted">No active portfolios.</p>
          </DashCard>
        ) : (
          <div className="flex flex-col gap-3">
            {portfolios.map((p) => (
              <DashCard key={p.id}>
                <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-[15px] font-semibold text-ink truncate">
                        {p.title || "Untitled portfolio"}
                      </p>
                      <StatusBadge status={p.status} />
                    </div>
                    {p.owner && (
                      <p className="text-[12px] text-muted">
                        Owner:{" "}
                        {p.owner.id ? (
                          <Link
                            href={`/dashboard/users/${p.owner.id}`}
                            className="text-accent hover:underline font-medium"
                          >
                            {p.owner.name || p.owner.email || p.owner.id}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </p>
                    )}
                    <p className="text-[12px] text-muted font-mono truncate">
                      {p.slug ? `/${p.slug}` : "No slug"}
                      {p.url ? ` · ${p.url}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Link
                      href="/dashboard/admin/checker"
                      className={dashBtnSecondary}
                      title="Open portfolio checker"
                    >
                      <ClipboardCheck className="w-4 h-4" /> Checker
                    </Link>
                    {p.url && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={dashBtnSecondary}
                      >
                        <ExternalLink className="w-4 h-4" /> Live
                      </a>
                    )}
                  </div>
                </div>
              </DashCard>
            ))}
          </div>
        )
      ) : portfolios.length === 0 ? (
        <DashCard>
          <div className="flex items-start gap-3 text-[13px] text-muted">
            <Trash2 className="w-4 h-4 mt-0.5 shrink-0" />
            <p>No soft-deleted portfolios right now.</p>
          </div>
        </DashCard>
      ) : (
        <div className="flex flex-col gap-3">
          {portfolios.map((p) => (
            <DashCard key={p.id}>
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-semibold text-ink truncate">
                    {p.title || "Untitled portfolio"}
                  </p>
                  <p className="text-[12px] text-muted mt-1">
                    Deleted {formatDate(p.deletedAt)}
                    {p.deletedSlug ? ` · was /${p.deletedSlug}` : ""}
                  </p>
                  {p.owner && (
                    <p className="text-[12px] text-muted mt-1">
                      Owner:{" "}
                      {p.owner.id ? (
                        <Link
                          href={`/dashboard/users/${p.owner.id}`}
                          className="text-accent hover:underline font-medium"
                        >
                          {p.owner.name || p.owner.email || p.owner.id}
                        </Link>
                      ) : (
                        "—"
                      )}
                      {p.owner.email ? ` · ${p.owner.email}` : ""}
                    </p>
                  )}
                  <div className="mt-3">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5">
                      Reclaim slug (optional)
                    </label>
                    <input
                      type="text"
                      value={forceSlugs[p.id] ?? p.deletedSlug ?? ""}
                      onChange={(e) =>
                        setForceSlugs((s) => ({
                          ...s,
                          [p.id]: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                        }))
                      }
                      placeholder={p.deletedSlug || "new-slug"}
                      className={`${dashInput} !h-10 font-mono text-[13px]`}
                      disabled={restoringId === p.id}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => restore(p.id)}
                    disabled={restoringId === p.id}
                    className={dashBtnPrimary}
                  >
                    {restoringId === p.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArchiveRestore className="w-4 h-4" />
                    )}
                    Restore + reclaim slug
                  </button>
                  <button
                    type="button"
                    onClick={() => restore(p.id, { skipDomain: true })}
                    disabled={restoringId === p.id}
                    className={dashBtnSecondary}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Restore without subdomain
                  </button>
                </div>
              </div>
            </DashCard>
          ))}
        </div>
      )}
    </div>
  );
}
