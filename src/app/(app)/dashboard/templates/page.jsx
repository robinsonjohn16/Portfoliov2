'use client';

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowRight, LayoutGrid } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { getTemplateById } from "@/lib/templates";
import { useDashboard } from "../DashboardContext";
import { DashPageHeader, dashBtnPrimary } from "@/components/dashboard/ui";

const FILTERS = ["All", "Design", "Engineering", "Photography", "Writing", "Freelance"];

const THUMBS = [
  "linear-gradient(150deg,#e8ebfd,#f6f7ff)",
  "linear-gradient(150deg,#fdeedd,#fff8f0)",
  "linear-gradient(150deg,#f6e6fb,#fdf6ff)",
  "linear-gradient(150deg,#e3f5ef,#f4fbf8)",
  "linear-gradient(150deg,#e6e8f1,#f6f7fb)",
  "linear-gradient(150deg,#fdeaee,#fff6f8)",
];

const TEMPLATE_META = {
  elegance: {
    desc: "Editorial • Premium • Professional",
    category: "Design",
    badge: "Free",
    thumb: THUMBS[0],
  },
};

const FALLBACK_TEMPLATES = [
  { _id: "elegance", name: "Elegance", machineName: "elegance", image: "/templates/covers/elegance.jpg", order: 0 },
];

function getMeta(mn, index = 0) {
  return (
    TEMPLATE_META[mn] || {
      desc: "Portfolio template",
      category: "Design",
      badge: "Free",
      thumb: THUMBS[index % THUMBS.length],
    }
  );
}

function TemplateThumb({ template, machineName, index }) {
  const meta = getMeta(machineName, index);
  if (template.image) {
    return (
      <img
        src={template.image}
        alt={template.name}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover object-top"
      />
    );
  }
  return (
    <div className="absolute inset-0" style={{ background: meta.thumb }}>
      <div className="absolute inset-0 grid place-items-center">
        <div className="w-[74%] rounded-[10px] bg-white/92 dark:bg-white/90 p-3.5 shadow-[0_10px_24px_rgba(31,36,80,0.12)]">
          <div className="h-[9px] w-[52%] rounded-[3px] bg-[#2b3163]" />
          <div className="h-1.5 w-[76%] rounded-[3px] bg-[#c9cde2] mt-2" />
          <div className="flex gap-1.5 mt-3">
            <div className="flex-1 h-[30px] rounded-md bg-[#e8eaf6]" />
            <div className="flex-1 h-[30px] rounded-md bg-[#e8eaf6]" />
            <div className="flex-1 h-[30px] rounded-md bg-[#e8eaf6]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function TemplateCard({ template, index, isCurrent, isSelected, isSwitching, onSelect, onUse }) {
  const mn = (template.machineName || template._id || "").toLowerCase();
  const meta = getMeta(mn, index);
  const isPro = meta.badge === "Pro";
  const active = isCurrent || isSelected;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(template)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(template);
        }
      }}
      className={`builder-card !rounded-[22px] p-3.5 cursor-pointer transition-transform duration-200 hover:-translate-y-[3px] border-2 ${
        active
          ? "!border-accent shadow-[0_14px_32px_rgba(43,108,255,0.16)] dark:shadow-[0_14px_32px_rgba(0,0,0,0.28)]"
          : "!border-white/95 dark:!border-white/[0.09]"
      }`}
    >
      <div className="relative h-[178px] rounded-2xl overflow-hidden bg-subtle dark:bg-white/[0.04]">
        <TemplateThumb template={template} machineName={mn} index={index} />
        <span
          className={`absolute top-3 right-3 text-[10.5px] font-bold rounded-lg px-[9px] py-[5px] ${
            isPro
              ? "bg-[#2b3163] dark:bg-accent text-white"
              : "bg-white/70 dark:bg-white/[0.14] backdrop-blur-md border border-white/60 dark:border-white/20 text-[#4a5178] dark:text-ink"
          }`}
        >
          {isCurrent ? "Active" : meta.badge}
        </span>
        {getTemplateById(mn) && (
          <a
            href={`/demo?t=${mn}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            aria-label={`See a live sample of ${template.name}`}
            className="absolute bottom-3 left-3 inline-flex items-center min-h-11 px-4 rounded-xl bg-[#111]/85 text-white text-[13px] font-bold"
          >
            See live
          </a>
        )}
      </div>

      <div className="flex items-center gap-2.5 px-1.5 pt-3.5 pb-1">
        <div className="flex-1 min-w-0">
          <div className="text-[15px] font-bold text-ink truncate">{template.name}</div>
          <div className="text-[12px] text-muted font-medium mt-[3px] truncate">{meta.desc}</div>
        </div>
        {isCurrent ? (
          <span className="shrink-0 text-[12px] font-bold text-accent bg-accent-soft dark:bg-accent-muted rounded-[10px] px-[13px] py-2">
            Current
          </span>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUse(template);
            }}
            disabled={isSwitching}
            className="shrink-0 text-[12px] font-bold text-ink bg-subtle dark:bg-white/[0.08] hover:bg-accent-soft dark:hover:bg-accent-muted hover:text-accent rounded-[10px] px-[13px] py-2 transition-colors disabled:opacity-50"
          >
            {isSwitching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Use"}
          </button>
        )}
      </div>
    </article>
  );
}

export default function TemplatesPage() {
  const router = useRouter();
  const { user, primaryPortfolio, fetchPortfolios, showToast } = useDashboard();

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [switchingId, setSwitchingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const isAdmin = user?.role === "admin";
  const currentMN = (primaryPortfolio?.machineName || "elegance").toLowerCase();
  const currentTemplateId = primaryPortfolio?.templateId
    ? String(primaryPortfolio.templateId)
    : "";

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/templates");
      const data = await res.json();
      const list =
        res.ok && Array.isArray(data.templates) && data.templates.length
          ? data.templates
          : FALLBACK_TEMPLATES;
      setTemplates(list);
    } catch {
      setTemplates(FALLBACK_TEMPLATES);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  useEffect(() => {
    if (!templates.length || selected) return;
    const current = templates.find((t) => {
      const tid = t._id != null ? String(t._id) : "";
      if (currentTemplateId && tid) return tid === currentTemplateId;
      return (t.machineName || t._id || "").toLowerCase() === currentMN;
    });
    setSelected(current || templates[0]);
  }, [templates, currentMN, currentTemplateId, selected]);

  const filtered = templates.filter((t) => {
    if (filter === "All") return true;
    const mn = (t.machineName || t._id || "").toLowerCase();
    return getMeta(mn).category === filter;
  });

  async function applyTemplate(template) {
    const t = template || selected;
    if (!t) return;
    const mn = (t.machineName || t._id || "").toLowerCase();
    const templateId = t._id != null ? String(t._id) : mn;
    if (!primaryPortfolio) {
      showToast("Create a portfolio first.", "error");
      return;
    }
    if (currentMN === mn || String(primaryPortfolio.templateId || "") === templateId) {
      showToast("Already in use.", "success");
      return;
    }
    setSwitchingId(mn);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/meta`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        const applied = (d.portfolio?.machineName || "").toLowerCase();
        if (applied && applied !== mn) {
          showToast(`Switch failed — still on "${applied}".`, "error");
          return;
        }
        await fetchPortfolios();
        showToast(`Switched to "${t.name}".`, "success");
        router.push(`/dashboard/editor?id=${primaryPortfolio.id}`);
      } else {
        showToast(d.error || "Failed to switch.", "error");
      }
    } catch {
      showToast("Something went wrong.", "error");
    } finally {
      setSwitchingId(null);
    }
  }

  function handleUse(template) {
    setSelected(template);
    applyTemplate(template);
  }

  return (
    <div className="flex flex-col gap-5 pb-10">
      <DashPageHeader
        className="mb-0"
        actions={
          <div className="builder-tabs">
            {FILTERS.map((label) => {
              const on = filter === label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setFilter(label)}
                  className={on ? "builder-tab builder-tab-active" : "builder-tab"}
                >
                  {label}
                </button>
              );
            })}
          </div>
        }
      />

      {loading ? (
        <LoadingPage message="Loading templates…" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((t, i) => {
              const mn = (t.machineName || t._id || "").toLowerCase();
              const tid = t._id != null ? String(t._id) : "";
              const selMn = (selected?.machineName || selected?._id || "").toLowerCase();
              const isCurrent =
                (currentTemplateId && tid && currentTemplateId === tid) ||
                (!currentTemplateId && currentMN === mn);
              return (
                <TemplateCard
                  key={t._id || mn}
                  template={t}
                  index={i}
                  isCurrent={isCurrent}
                  isSelected={selMn === mn}
                  isSwitching={switchingId === mn}
                  onSelect={setSelected}
                  onUse={handleUse}
                />
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="builder-card p-10 flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-accent-soft dark:bg-accent-muted grid place-items-center mb-3">
                <LayoutGrid className="w-6 h-6 text-accent" />
              </div>
              <p className="text-[15px] font-bold text-ink mb-1">No templates in this filter</p>
              <p className="text-[13px] text-muted mb-4">Try another category or view all.</p>
              <button type="button" onClick={() => setFilter("All")} className={dashBtnPrimary}>
                View all
              </button>
            </div>
          )}

          {!primaryPortfolio && (
            <div className="builder-card p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 border border-amber-500/20 bg-amber-50/80 dark:bg-amber-500/5">
              <div className="flex-1">
                <p className="text-amber-900 dark:text-amber-200 font-semibold mb-0.5">No portfolio yet</p>
                <p className="text-amber-700 dark:text-amber-400/70 text-[13px]">
                  Create a portfolio first, then choose a template.
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.push("/dashboard/overview")}
                className={dashBtnPrimary}
              >
                Get started
              </button>
            </div>
          )}
        </>
      )}

      {isAdmin && (
        <Link
          href="/dashboard/admin/templates"
          className="builder-card p-5 flex items-center justify-between gap-4 hover:border-accent/30 transition-colors group"
        >
          <div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-[7px] text-[10.5px] font-bold bg-accent-soft text-accent mb-1">
              Admin
            </span>
            <p className="text-[15px] font-bold text-ink mt-1">Template customization setup</p>
            <p className="text-[13px] text-muted mt-1">
              Import defaultCustomization and customizationFields from AI Studio manifest JSON.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-accent shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      )}
    </div>
  );
}
