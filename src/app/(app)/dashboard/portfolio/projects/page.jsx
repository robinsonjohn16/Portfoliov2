'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, FolderOpen, Globe, Github, X, Star } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { SectionPageLayout, StepSection, EntryCard, MessageBanner, inputClass, labelClass } from "../SectionPageLayout";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { validateProject, hasErrors } from "@/lib/validations/frontend";

const TIPS = [
  "Highlight your best 3–5 projects — quality over quantity.",
  "Include a live demo link whenever possible.",
  "List the key technologies used in each project.",
  "Mark your best projects as Featured to highlight them.",
];

const newEntry = () => ({
  id: Date.now() + Math.random(),
  title: "", description: "", thumbnail: "", technologies: [], liveUrl: "", githubUrl: "", featured: false,
});

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-red-500 dark:text-red-400">{msg}</p>;
}

function ProjectPreview({ entry }) {
  const empty = !entry?.title;
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
      <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white mb-4">Your Project Preview</h3>
      {empty ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 mb-3">
            <FolderOpen className="w-5 h-5" />
          </div>
          <p className="text-[12px] text-slate-400 dark:text-slate-500">Fill in the form to see a preview</p>
        </div>
      ) : (
        <div className="space-y-2">
          {entry.thumbnail && (
            <img src={entry.thumbnail} alt="" className="w-full h-28 object-cover rounded-lg border border-slate-200 dark:border-white/[0.08]" />
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
              <FolderOpen className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-slate-900 dark:text-white">{entry.title}</p>
              {entry.featured && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  <Star className="w-2.5 h-2.5 fill-current" /> Featured
                </span>
              )}
            </div>
          </div>
          {entry.description && <p className="text-[12px] text-slate-500 dark:text-slate-400 line-clamp-2">{entry.description}</p>}
          {(entry.technologies || []).length > 0 && (
            <div className="flex flex-wrap gap-1">
              {entry.technologies.slice(0, 4).map((t, i) => (
                <span key={i} className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 text-[11px]">{t}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ProjectEntry({ entry, index, errors, showErrors, onChange, onRemove, isOnly, portfolioId, onError }) {
  const [techInput, setTechInput] = useState("");
  const set = (field, val) => onChange({ ...entry, [field]: val });
  const step1Done = !!entry.title;
  const step2Done = !!(entry.liveUrl || entry.githubUrl);

  const addTech = () => {
    const v = techInput.trim();
    if (!v) return;
    set("technologies", [...(entry.technologies || []), v]);
    setTechInput("");
  };

  return (
    <EntryCard
      label={entry.title || (isOnly ? "Your Project" : `Project #${index + 1}`)}
      icon={FolderOpen}
      isOnly={isOnly}
      onRemove={onRemove}
    >
      {/* Step 1 — Project Details */}
      <StepSection number={1} title="Project Details" completed={step1Done}>
        <div className="space-y-4">
          <ImageUpload
            portfolioId={portfolioId}
            value={entry.thumbnail}
            onChange={(url) => set("thumbnail", url)}
            kind="project-thumbnail"
            label="Project Thumbnail"
            hint="PNG, JPG, or WebP — up to 5MB."
            onError={onError}
          />
          <div className="space-y-1.5">
            <label className={labelClass}>Project Title <span className="text-red-400">*</span></label>
            <input type="text" value={entry.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. E-commerce Dashboard"
              className={`${inputClass} ${showErrors && errors?.title ? "border-red-400" : ""}`} />
            {showErrors && <FieldError msg={errors?.title} />}
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Description</label>
            <textarea rows={3} value={entry.description || ""}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Describe what this project does and the problem it solves…"
              className={`${inputClass} resize-none min-h-[90px]`} />
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input type="checkbox" checked={!!entry.featured}
                  onChange={(e) => set("featured", e.target.checked)} className="sr-only" />
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                  entry.featured ? "bg-amber-500 border-amber-500" : "border-slate-300 dark:border-white/[0.15] bg-white dark:bg-[#111128] group-hover:border-amber-400"
                }`}>
                  {entry.featured && <Star className="w-2.5 h-2.5 text-white fill-white" />}
                </div>
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300 select-none">Mark as Featured</span>
            </label>
          </div>
        </div>
      </StepSection>

      {/* Step 2 — Links */}
      <StepSection number={2} title="Links & URLs" completed={step2Done}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className={`${labelClass} flex items-center gap-1.5`}><Globe className="w-3.5 h-3.5" /> Live Demo URL</label>
            <input type="url" value={entry.liveUrl || ""}
              onChange={(e) => set("liveUrl", e.target.value)}
              placeholder="https://your-project.com" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label className={`${labelClass} flex items-center gap-1.5`}><Github className="w-3.5 h-3.5" /> GitHub Repository</label>
            <input type="url" value={entry.githubUrl || ""}
              onChange={(e) => set("githubUrl", e.target.value)}
              placeholder="https://github.com/you/repo" className={inputClass} />
          </div>
        </div>
      </StepSection>

      {/* Step 3 — Technologies */}
      <StepSection number={3} title="Technologies & Tags">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {(entry.technologies || []).map((t, i) => (
                <motion.span key={`${t}-${i}`} initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0, scale:0.9 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-500/20 text-[12px] font-medium">
                  {t}
                  <button type="button" onClick={() => set("technologies", entry.technologies.filter((_, j) => j !== i))}
                    className="opacity-50 hover:opacity-100"><X className="w-3 h-3" /></button>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          <div className="flex gap-2">
            <input type="text" value={techInput} onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTech(); } }}
              placeholder="e.g. React, Node.js, PostgreSQL"
              className={`${inputClass} flex-1`} />
            <button type="button" onClick={addTech}
              className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 text-[13px] font-semibold hover:bg-violet-50 hover:border-violet-300 dark:hover:bg-violet-500/10 dark:hover:border-violet-500/40 transition-all shrink-0 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>
      </StepSection>
    </EntryCard>
  );
}

function NoPortfolioPrompt() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
      <div className="w-20 h-20 rounded-3xl bg-violet-500/10 flex items-center justify-center mb-5 text-violet-500">
        <FolderOpen className="w-10 h-10" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No portfolio yet</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm text-sm">Create your first portfolio to start editing Projects.</p>
      <Link href="/" className="h-10 px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors">Create Portfolio</Link>
    </motion.div>
  );
}

export default function ProjectsPage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [items,     setItems]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [message,   setMessage]   = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);

  const allErrors = items.map(validateProject);
  const isValid   = allErrors.every((e) => !hasErrors(e));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/projects`);
      if (res.ok) {
        const data = await res.json();
        setItems((Array.isArray(data.projects) ? data.projects : []).map((e) => ({ ...e, id: e._id || e.id || Date.now() + Math.random() })));
      }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSubmitted(true);
    if (!isValid) { setMessage({ text: "Please fix the errors above before saving.", type: "error" }); return; }
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/projects`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(items.map(({ id, ...rest }) => rest)),
      });
      const data = await res.json();
      if (data?.success) { setMessage({ text: "Projects saved.", type: "success" }); setSubmitted(false); showToast?.("Projects updated.", "success"); }
      else setMessage({ text: data?.error || "Save failed.", type: "error" });
    } catch { setMessage({ text: "Something went wrong.", type: "error" }); }
    finally  { setSaving(false); }
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading your projects…" />;
  if (!primaryPortfolio) return <NoPortfolioPrompt />;

  return (
    <form onSubmit={handleSave}>
      <SectionPageLayout
        title="Projects"
        description="Showcase the work you're most proud of."
        icon={<FolderOpen className="w-7 h-7" />}
        preview={<ProjectPreview entry={items[items.length - 1] ?? null} />}
        tips={TIPS}
        tipsTitle="Tips for Your Projects"
        saving={saving}
      >
        <div className="space-y-5">
          <AnimatePresence initial={false}>
            {items.length === 0 ? (
              <motion.div key="empty" initial={{ opacity:0 }} animate={{ opacity:1 }}
                className="flex flex-col items-center justify-center py-16 rounded-2xl border-2 border-dashed border-slate-200 dark:border-white/[0.07] text-center">
                <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-500 mb-4"><FolderOpen className="w-6 h-6" /></div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">No projects yet</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Add your best work to impress visitors.</p>
                <button type="button" onClick={() => setItems([newEntry()])}
                  className="h-9 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors">Add your first project</button>
              </motion.div>
            ) : items.map((item, idx) => (
              <motion.div key={item.id} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, scale:0.97, transition:{ duration:0.15 } }}>
                <ProjectEntry entry={item} index={idx} errors={allErrors[idx]} showErrors={submitted} isOnly={items.length === 1}
                  portfolioId={primaryPortfolio?.id} onError={(msg, type) => showToast?.(msg, type)}
                  onChange={(u) => setItems((p) => p.map((x) => x.id === item.id ? u : x))}
                  onRemove={() => setItems((p) => p.filter((x) => x.id !== item.id))} />
              </motion.div>
            ))}
          </AnimatePresence>

          {message.text && <MessageBanner text={message.text} type={message.type} />}

          <button type="button" onClick={() => setItems((p) => [...p, newEntry()])}
            className="w-full flex items-center justify-center gap-2 h-11 rounded-xl border-2 border-dashed border-slate-200 dark:border-white/[0.09] text-sm font-medium text-slate-500 dark:text-slate-400 hover:border-violet-400 dark:hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-500/5 transition-all">
            <Plus className="w-4 h-4" /> Add Another Project
          </button>
        </div>
      </SectionPageLayout>
    </form>
  );
}
