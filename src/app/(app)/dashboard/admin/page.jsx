'use client';

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  LayoutTemplate,
  ClipboardCheck,
  Trash2,
  Settings2,
  Palette,
  RefreshCw,
  ArrowRight,
  ShieldAlert,
  Package,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import {
  DashCard,
  DashPageHeader,
  DashKpi,
  dashBtnSecondary,
  dashBadge,
} from "@/components/dashboard/ui";

const TOOLS = [
  {
    href: "/dashboard/admin/checker",
    icon: ClipboardCheck,
    title: "Portfolio checker",
    desc: "See which user portfolios are missing sections and launch steps.",
  },
  {
    href: "/dashboard/admin/templates",
    icon: Palette,
    title: "Template setup",
    desc: "Manifests, presets, and Ready / Incomplete status for each template.",
  },
  {
    href: "/dashboard/admin/portfolios",
    icon: Trash2,
    title: "Portfolios",
    desc: "Browse live sites and restore soft-deleted portfolios.",
  },
  {
    href: "/dashboard/users",
    icon: Users,
    title: "Team & users",
    desc: "Roles, packages, trial dates, and fill-demo for support.",
  },
  {
    href: "/dashboard/admin/settings",
    icon: Settings2,
    title: "System settings",
    desc: "Trial length and other app-wide SysConfig values.",
  },
];

export default function AdminHubPage() {
  const router = useRouter();
  const { isAdmin, sessionStatus, showToast } = useDashboard();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setStats(data);
    } catch (err) {
      showToast?.(err.message || "Failed to load admin stats.", "error");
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

  if (sessionStatus === "loading" || !isAdmin || loading) {
    return <LoadingPage message="Loading admin…" />;
  }

  if (!stats) {
    return (
      <div className="max-w-lg mx-auto py-16">
        <DashCard className="text-center">
          <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto mb-3" />
          <p className="text-[14px] text-muted mb-4">Could not load admin stats.</p>
          <button type="button" onClick={load} className={dashBtnSecondary}>
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </DashCard>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1200px] space-y-6 md:space-y-8 pb-12">
      <DashPageHeader
        showTitle
        crumb="ADMIN"
        title="Admin"
        description="Glass ops hub — portfolios, templates, users, and system config."
        actions={
          <button type="button" onClick={load} className={dashBtnSecondary}>
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <DashKpi label="Users" value={stats.users.total} hint={`${stats.users.active} active`} icon={Users} />
        <DashKpi
          label="Portfolios"
          value={stats.portfolios.active}
          hint={`${stats.portfolios.published} live`}
          icon={LayoutTemplate}
        />
        <DashKpi
          label="Templates ready"
          value={stats.templates.ready}
          hint={
            stats.templates.incomplete + stats.templates.noCode > 0
              ? `${stats.templates.incomplete + stats.templates.noCode} need work`
              : "All set"
          }
          icon={Palette}
        />
        <DashKpi
          label="Deleted"
          value={stats.portfolios.deleted}
          hint="Soft-deleted"
          icon={Trash2}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-3 md:gap-4">
        <DashCard className="!p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-ink">Portfolio status</h2>
            <Link href="/dashboard/admin/checker" className="text-[12px] font-bold text-accent inline-flex items-center gap-1">
              Checker <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`${dashBadge} builder-glass text-muted`}>
              Draft {stats.portfolios.draft}
            </span>
            <span className={`${dashBadge} bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20`}>
              Published {stats.portfolios.published}
            </span>
            <span className={`${dashBadge} bg-rose-500/12 text-rose-600 dark:text-rose-400 border border-rose-500/20`}>
              Deleted {stats.portfolios.deleted}
            </span>
          </div>
        </DashCard>

        <DashCard className="!p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-ink">Templates</h2>
            <Link href="/dashboard/admin/templates" className="text-[12px] font-bold text-accent inline-flex items-center gap-1">
              Setup <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`${dashBadge} bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20`}>
              Ready {stats.templates.ready}
            </span>
            <span className={`${dashBadge} bg-amber-500/12 text-amber-600 dark:text-amber-400 border border-amber-500/20`}>
              Incomplete {stats.templates.incomplete}
            </span>
            <span className={`${dashBadge} bg-rose-500/12 text-rose-600 dark:text-rose-400 border border-rose-500/20`}>
              No code {stats.templates.noCode}
            </span>
          </div>
        </DashCard>
      </div>

      {stats.packages?.length > 0 && (
        <DashCard className="!p-5">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-4 h-4 text-accent" />
            <h2 className="text-[14px] font-bold text-ink">Packages</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {stats.packages.map((p) => (
              <span key={p.id} className={`${dashBadge} builder-glass text-ink gap-1.5`}>
                {p.name}
                <span className="text-muted font-medium">· {p.slug}</span>
              </span>
            ))}
          </div>
        </DashCard>
      )}

      <div>
        <h2 className="text-[15px] font-bold text-ink mb-3">Admin tools</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="builder-card !p-5 group hover:-translate-y-0.5 transition-all duration-200 flex flex-col min-h-[140px]"
              >
                <div className="w-10 h-10 rounded-[14px] builder-glass flex items-center justify-center text-accent mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-builder text-[14px] font-bold text-ink mb-1">{tool.title}</h3>
                <p className="text-[12px] text-muted leading-relaxed flex-1">{tool.desc}</p>
                <span className="inline-flex items-center gap-1 text-[12px] font-bold text-accent mt-3">
                  Open <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
