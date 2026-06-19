'use client';

import { Eye, Heart, ExternalLink } from "lucide-react";
import { getPortfolioSubdomainHost, getPortfolioSubdomainUrl } from "@/lib/portfolio-url";

const TEMPLATE_GRADIENTS = {
  elegance: "from-slate-700 via-slate-800 to-slate-900",
  minimal: "from-stone-400 via-stone-500 to-stone-600",
  care: "from-rose-400 via-pink-500 to-fuchsia-600",
  nebula: "from-indigo-600 via-violet-600 to-purple-800",
  default: "from-violet-500 via-purple-600 to-fuchsia-600",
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
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold shadow-sm ${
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
    <article className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:border-violet-200 hover:shadow-lg hover:shadow-violet-500/5 transition-all duration-200">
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
        <h3 className="text-[15px] font-semibold text-slate-900 truncate group-hover:text-violet-700 transition-colors">
          {portfolio.title || "Untitled Portfolio"}
        </h3>
        {host && (
          <a
            href={viewUrl || "#"}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mt-1 flex items-center gap-1 text-[12px] text-slate-500 hover:text-violet-600 truncate transition-colors"
          >
            <span className="truncate font-mono">{host}</span>
            <ExternalLink className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        )}
        <p className="text-[11px] text-slate-400 mt-2">Updated {formatRelativeTime(portfolio.updatedAt)}</p>
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100 text-slate-500">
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
            className="flex-1 h-8 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-semibold transition-colors"
          >
            Edit
          </button>
          {viewUrl && (
            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-8 px-3 rounded-lg border border-slate-200 hover:border-violet-200 text-slate-600 hover:text-violet-700 text-[12px] font-medium flex items-center transition-colors"
            >
              View
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
