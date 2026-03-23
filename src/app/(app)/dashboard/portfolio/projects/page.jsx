'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, FolderOpen, ChevronDown, ChevronUp, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { SectionPageLayout, SectionCard, MessageBanner, SaveBar, inputClass, labelClass } from "../SectionPageLayout";
import { validateProject, hasErrors } from "@/lib/validations/frontend";

const newEntry = () => ({
  id: Date.now() + Math.random(),
  title: "", description: "", technologies: [], liveUrl: "", githubUrl: "", featured: false,
});

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-red-500 dark:text-red-400">{msg}</p>;
}

function NoPortfolioPrompt() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mb-6 border border-accent/10 shadow-inner">
        <FolderOpen className="w-12 h-12 text-accent" />
      </div>
      <h2 className="text-2xl font-bold text-ink mb-2">No portfolio yet</h2>
      <p className="text-muted mb-8 max-w-sm text-base">Create your first portfolio to start editing your Projects.</p>
      <Link href="/"><Button className="h-12 px-8 rounded-xl font-semibold shadow-md">Create Portfolio</Button></Link>
    </motion.div>
  );
}

function ProjectsCard({ entry, errors = {}, showErrors, onChange, onRemove }) {
  const [open, setOpen] = useState(true);
  const [techInput, setTechInput] = useState("");
  const set = (field, val) => onChange({ ...entry, [field]: val });
  const cardHasError = showErrors && hasErrors(errors);

  const addTech = () => {
    const v = techInput.trim();
    if (!v) return;
    set("technologies", [...(entry.technologies || []), v]);
    setTechInput("");
  };

  const removeTech = (i) => {
    set("technologies", (entry.technologies || []).filter((_, idx) => idx !== i));
  };

  return (
    <div className={`rounded-xl border overflow-hidden ${cardHasError ? "border-red-400 dark:border-red-500" : "border-border bg-subtle/30"}`}>
      <div className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-subtle/60 transition" onClick={() => setOpen((v) => !v)}>
        <div>
          <p className={`font-medium text-sm ${cardHasError ? "text-red-600 dark:text-red-400" : "text-ink"}`}>
            {entry.title || "New Project"}
            {cardHasError && <span className="ml-2 text-xs font-normal text-red-500">· fix required fields</span>}
          </p>
          <p className="text-xs text-muted mt-0.5 truncate max-w-[200px]">{entry.liveUrl || entry.githubUrl || "—"}</p>
        </div>
        <div className="flex items-center gap-2">
          {entry.featured && <span className="text-[10px] font-bold uppercase text-accent">Featured</span>}
          <button type="button" onClick={(e) => { e.stopPropagation(); onRemove(); }} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition">
            <Trash2 className="w-4 h-4" />
          </button>
          {open ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} style={{ overflow: "hidden" }}>
            <div className="px-5 pb-5 space-y-4 border-t border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Title <span className="text-red-500 ml-0.5">*</span></label>
                  <input type="text" value={entry.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. E-commerce Platform"
                    className={`${inputClass} ${showErrors && errors.title ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`} />
                  {showErrors && <FieldError msg={errors.title} />}
                </div>
                <div>
                  <label className={labelClass}>Live URL</label>
                  <input type="url" value={entry.liveUrl || ""} onChange={(e) => set("liveUrl", e.target.value)} placeholder="https://…" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>GitHub URL</label>
                  <input type="url" value={entry.githubUrl || ""} onChange={(e) => set("githubUrl", e.target.value)} placeholder="https://github.com/…" className={inputClass} />
                </div>
                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-muted">
                    <input type="checkbox" checked={!!entry.featured} onChange={(e) => set("featured", e.target.checked)} className="accent-[var(--color-accent)]" />
                    Featured project
                  </label>
                </div>
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea rows={3} value={entry.description || ""} onChange={(e) => set("description", e.target.value)} placeholder="What the project does…" className={`${inputClass} resize-none`} />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-2">Technologies</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {(entry.technologies || []).map((t, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-accent/10 text-accent rounded-full text-xs font-medium">
                      {t}
                      <button type="button" onClick={() => removeTech(i)} className="hover:opacity-70"><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input type="text" value={techInput} onChange={(e) => setTechInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTech(); } }} placeholder="Add technology…" className={`${inputClass} flex-1`} />
                  <Button type="button" variant="outline" size="sm" onClick={addTech} className="rounded-xl"><Plus className="w-4 h-4" /></Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProjectsPage() {
  const { primaryPortfolio, showToast } = useDashboard();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);

  const allErrors = items.map(validateProject);
  const isValid = allErrors.every((e) => !hasErrors(e));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/projects`);
      if (res.ok) {
        const data = await res.json();
        const raw = Array.isArray(data.projects) ? data.projects : [];
        setItems(raw.map((e) => ({ ...e, id: e._id || e.id || Date.now() + Math.random() })));
      }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (!isValid) {
      setMessage({ text: "Please fix the errors above before saving.", type: "error" });
      return;
    }
    setSaving(true);
    setMessage({ text: "", type: "" });
    const payload = items.map(({ id, ...rest }) => rest);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/projects`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data?.success) {
        setMessage({ text: "Projects saved.", type: "success" });
        setSubmitted(false);
        showToast?.("Projects updated.", "success");
      } else {
        setMessage({ text: data?.error || "Save failed.", type: "error" });
      }
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (!primaryPortfolio && !loading) return <NoPortfolioPrompt />;
  if (loading) return <LoadingPage message="Loading projects…" />;

  return (
    <SectionPageLayout title="Projects" description="Portfolio projects with links and technologies.">
      <form onSubmit={handleSave} className="space-y-6">
        <SectionCard
          title="Projects"
          description={`${items.length} project${items.length !== 1 ? "s" : ""} added.`}
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => setItems((p) => [newEntry(), ...p])} className="rounded-xl">
              <Plus className="w-4 h-4 mr-1.5" /> Add Project
            </Button>
          }
        >
          <div className="space-y-3">
            {items.length === 0 && <p className="text-sm text-muted text-center py-6 rounded-xl bg-subtle/30 border border-dashed border-border">No projects yet. Click &quot;Add Project&quot; to get started.</p>}
            <AnimatePresence initial={false}>
              {items.map((item, idx) => (
                <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                  <ProjectsCard
                    entry={item}
                    errors={allErrors[idx]}
                    showErrors={submitted}
                    onChange={(updated) => setItems((p) => p.map((x) => x.id === item.id ? updated : x))}
                    onRemove={() => setItems((p) => p.filter((x) => x.id !== item.id))}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </SectionCard>
        {message.text && <MessageBanner text={message.text} type={message.type} />}
        <SaveBar saving={saving} saveLabel="Save Projects" />
      </form>
    </SectionPageLayout>
  );
}
