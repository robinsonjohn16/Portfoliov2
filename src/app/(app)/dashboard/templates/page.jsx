'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { LayoutTemplate, Check, Moon, Loader2, Pencil, ArrowRight } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { Button } from "@/components/ui/Button";
import { useDashboard } from "../DashboardContext";

const FALLBACK_TEMPLATES = [
  { _id: "elegance", name: "Elegance", machineName: "elegance", description: "Clean, professional layout with hero and sections. Perfect for developers and creatives.", image: "", isDarkMode: false, order: 0 },
  { _id: "minimal", name: "Minimal", machineName: "minimal", description: "Minimalist single-page portfolio. Less is more.", image: "", isDarkMode: false, order: 1 },
];

// Visual theme per template for preview mockup (when no image)
const TEMPLATE_THEMES = {
  elegance: "from-amber-50 via-stone-100 to-amber-50/80 dark:from-stone-800 dark:via-stone-900 dark:to-amber-950/30",
  minimal: "from-stone-100 via-white to-stone-100 dark:from-stone-900 dark:via-stone-950 dark:to-stone-900",
};

function TemplateCard({ template, isCurrent, isSwitching, onUse, onEdit, portfolioId }) {
  const machineName = (template.machineName || template.name || template._id || "").toString().trim().toLowerCase();
  const theme = TEMPLATE_THEMES[machineName] || "from-stone-100 to-stone-200 dark:from-stone-800 dark:to-stone-900";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`group relative rounded-3xl border-2 overflow-hidden bg-white dark:bg-stone-950 transition-all duration-300 ${
        isCurrent
          ? "border-indigo-500 dark:border-indigo-500 shadow-lg shadow-indigo-500/15 dark:shadow-indigo-500/10"
          : "border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 hover:shadow-xl hover:shadow-stone-900/10 dark:hover:shadow-black/20"
      }`}
    >
      {/* Selected ribbon */}
      {isCurrent && (
        <div className="absolute top-0 right-0 z-10">
          <div className="bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-bl-xl flex items-center gap-1.5 shadow-md">
            <Check className="w-3.5 h-3.5" /> In use
          </div>
        </div>
      )}

      {/* Preview: full-height image scrolls on hover; placeholder when no image */}
      <div className={`relative aspect-[4/3] bg-gradient-to-br ${theme} flex items-center justify-center overflow-hidden`}>
        {template.image ? (
          <img
            src={template.image}
            alt=""
            className="absolute inset-x-0 top-0 w-full min-h-full h-[220%] object-cover object-top transition-transform duration-[2.5s] ease-in-out translate-y-0 group-hover:translate-y-[-45%]"
          />
        ) : (
          <>
            <div className="absolute inset-0 opacity-30 group-hover:opacity-40 transition-opacity">
              <div className="absolute top-6 left-6 right-6 h-2 rounded-full bg-stone-300/50 dark:bg-stone-600/50" />
              <div className="absolute top-14 left-6 w-24 h-3 rounded-full bg-stone-300/50 dark:bg-stone-600/50" />
              <div className="absolute top-14 left-36 w-32 h-3 rounded-full bg-stone-200/50 dark:bg-stone-700/50" />
              <div className="absolute top-28 left-6 right-6 space-y-2">
                <div className="h-2 rounded-full bg-stone-200/60 dark:bg-stone-700/60 w-full" />
                <div className="h-2 rounded-full bg-stone-200/60 dark:bg-stone-700/60 w-4/5" />
                <div className="h-2 rounded-full bg-stone-200/60 dark:bg-stone-700/60 w-3/5" />
              </div>
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-16 h-16 rounded-2xl bg-stone-300/40 dark:bg-stone-600/40 border-2 border-dashed border-stone-300 dark:border-stone-600 flex items-center justify-center">
                <LayoutTemplate className="w-7 h-7 text-stone-400 dark:text-stone-500" />
              </div>
            </div>
            <LayoutTemplate className="w-14 h-14 text-stone-300/60 dark:text-stone-600/60 group-hover:scale-110 transition-transform duration-300" />
          </>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <h3 className="font-display text-xl font-bold text-stone-900 dark:text-stone-50 tracking-tight">
            {template.name || machineName}
          </h3>
          {template.isDarkMode && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium text-stone-500 dark:text-stone-400" title="Dark mode">
              <Moon className="w-3 h-3" />
            </span>
          )}
        </div>
        <p className="text-sm text-stone-500 dark:text-stone-400 mb-5 line-clamp-2 min-h-[2.5rem]">
          {template.description || "A beautiful portfolio template."}
        </p>

        {isCurrent ? (
          <Button
            variant="outline"
            className="w-full h-11 rounded-xl font-semibold border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-900"
            onClick={() => portfolioId && onEdit(portfolioId)}
          >
            <Pencil className="w-4 h-4 mr-2" />
            Edit portfolio
          </Button>
        ) : (
          <Button
            className="w-full h-11 rounded-xl font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-stone-200 border-0 group/btn"
            onClick={() => onUse(template)}
            disabled={isSwitching}
          >
            {isSwitching ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Use this template
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-0.5 transition-transform" />
              </>
            )}
          </Button>
        )}
      </div>
    </motion.article>
  );
}

export default function TemplatesPage() {
  const router = useRouter();
  const { primaryPortfolio, fetchPortfolios, showToast } = useDashboard();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [switchingId, setSwitchingId] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/templates");
        const data = await res.json();
        if (res.ok && Array.isArray(data.templates) && data.templates.length > 0) {
          setTemplates(data.templates);
        } else {
          setTemplates(FALLBACK_TEMPLATES);
        }
      } catch {
        setTemplates(FALLBACK_TEMPLATES);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const currentMachineName = (primaryPortfolio?.machineName || "elegance").toString().trim().toLowerCase();

  async function handleUseTemplate(template) {
    const machineName = (template.machineName || template.name || template._id || "").toString().trim().toLowerCase();
    if (!machineName) return;
    if (!primaryPortfolio) {
      showToast("Create a portfolio first.", "error");
      router.push("/dashboard/overview");
      return;
    }
    if (currentMachineName === machineName) {
      showToast("This template is already in use.", "success");
      return;
    }
    setSwitchingId(machineName);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/meta`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: template._id ?? machineName }),
      });
      const data = await res.json();
      if (res.ok) {
        await fetchPortfolios();
        showToast(`Switched to "${template.name || machineName}".`, "success");
        router.push(`/edit?id=${primaryPortfolio.id}`);
      } else {
        showToast(data.error || "Failed to switch template.", "error");
      }
    } catch {
      showToast("Something went wrong.", "error");
    } finally {
      setSwitchingId(null);
    }
  }

  function handleEdit(portfolioId) {
    router.push(`/edit?id=${portfolioId}`);
  }

  return (
    <div className="pb-12 w-full">
      {/* Hero */}
      <div className="mb-12 text-center max-w-2xl mx-auto">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400 mb-3"
        >
          Pick your look
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="font-display text-4xl md:text-5xl font-bold text-stone-900 dark:text-stone-50 tracking-tight mb-4"
        >
          Choose your template
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="text-stone-500 dark:text-stone-400 text-lg"
        >
          Each template is a starting point. Select one and customize it in the editor—you can switch anytime.
        </motion.p>
      </div>

      {loading ? (
        <LoadingPage message="Loading templates…" />
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {templates.map((template, i) => {
            const machineName = (template.machineName || template.name || template._id || "").toString().trim().toLowerCase();
            return (
              <TemplateCard
                key={template._id || machineName}
                template={template}
                isCurrent={currentMachineName === machineName}
                isSwitching={switchingId === machineName}
                onUse={handleUseTemplate}
                onEdit={handleEdit}
                portfolioId={primaryPortfolio?.id}
              />
            );
          })}
        </motion.div>
      )}

      {!primaryPortfolio && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 rounded-2xl border-2 border-dashed border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/30 p-8 text-center max-w-md mx-auto"
        >
          <p className="font-semibold text-amber-900 dark:text-amber-100 mb-1">No portfolio yet</p>
          <p className="text-sm text-amber-800/80 dark:text-amber-200/80 mb-6">
            Create a portfolio from the overview, then come back to pick a template.
          </p>
          <Button
            className="bg-amber-600 hover:bg-amber-500 text-white border-0 rounded-xl font-semibold"
            onClick={() => router.push("/dashboard/overview")}
          >
            Go to Overview
          </Button>
        </motion.div>
      )}
    </div>
  );
}
