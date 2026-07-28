'use client';

import { Eye, Heart, ExternalLink } from "lucide-react";
import { getPortfolioSubdomainHost, getPortfolioSubdomainUrl } from "@/lib/portfolio-url";
import { dashBtnPrimary, dashBtnSecondary, dashBadge } from "@/components/dashboard/ui";

const TEMPLATE_GRADIENTS = {
  elegance: "from-slate-700 via-slate-800 to-slate-900",
  default: "from-slate-700 via-slate-800 to-blue-900",
};

function formatRelativeTime(dateStr) {
  if (!dateStr) return "Recently";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins || 1}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function StatusBadge({ status }) {
  const published = status === "published";
  return (
    <span
      className={`${dashBadge} gap-1 ${
        published ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"
      }`}
    >
      {published ? "Published" : "Draft"}
    </span>
  );
}

export default function PortfolioGridCard({ portfolio, viewCount = 0, onEdit }) {
  const gradient = TEMPLATE_GRADIENTS[portfolio.machineName] || TEMPLATE_GRADIENTS.default;
  const host = portfolio.slug ? getPortfolioSubdomainHost(portfolio.slug) : null;
  const viewUrl = portfolio.slug ? getPortfolioSubdomainUrl(portfolio.slug) : null;

  return (
    <article className="group builder-card overflow-hidden hover:-translate-y-0.5">
      <div className={`relative aspect-[16/10] bg-gradient-to-br ${gradient} overflow-hidden`}>
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="absolute inset-4 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20" />
        <div className="absolute bottom-3 left-4 right-4 space-y-1.5">
          <div className="h-2 w-3/4 rounded bg-white/40" />
          <div className="h-1.5 w-1/2 rounded bg-white/25" />
        </div>
        <div className="absolute top-3 right-3">
          <StatusBadge status={portfolio.status} />
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-display text-[15px] font-semibold text-slate-900 dark:text-white truncate group-hover:text-accent transition-colors">
          {portfolio.title || "Untitled Portfolio"}
        </h3>
        {host && (
          <a
            href={viewUrl || "#"}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mt-1 flex items-center gap-1 text-[12px] text-muted hover:text-accent truncate transition-colors"
          >
            <span className="truncate font-mono">{host}</span>
            <ExternalLink className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        )}
        <p className="text-[11px] text-muted mt-2">Updated {formatRelativeTime(portfolio.updatedAt)}</p>
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border dark:border-white/[0.08] text-muted">
          <span className="inline-flex items-center gap-1 text-[12px]">
            <Eye className="w-3.5 h-3.5" />
            {viewCount > 0 ? viewCount.toLocaleString() : "—"}
          </span>
          <span className="inline-flex items-center gap-1 text-[12px]">
            <Heart className="w-3.5 h-3.5" />
            —
          </span>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => onEdit?.(portfolio.id)}
            className={`flex-1 !h-8 !px-3 !text-[12px] ${dashBtnPrimary}`}
          >
            Edit
          </button>
          {viewUrl && (
            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`!h-8 !px-3 !text-[12px] ${dashBtnSecondary}`}
            >
              View
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
