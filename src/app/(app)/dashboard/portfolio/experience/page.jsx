'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, Briefcase, MapPin, X } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import {
  SectionPageLayout,
  StepSection,
  EntryCard,
  MessageBanner,
  inputClass,
  labelClass,
} from "../SectionPageLayout";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { validateExperience, hasErrors } from "@/lib/validations/frontend";

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Volunteer"];
const TIPS = [
  "Use action verbs: Led, Built, Improved, Delivered.",
  "Quantify achievements: 'Increased performance by 40%'.",
  "List your most recent position first.",
  "Focus on impact, not just responsibilities.",
];

const newEntry = () => ({
  id: Date.now() + Math.random(),
  company: "", role: "", logo: "", location: "", type: "Full-time",
  description: "", achievements: [], startDate: "", endDate: "", currentlyWorking: false,
});

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-red-500 dark:text-red-400">{msg}</p>;
}

function ExperiencePreview({ entry }) {
  const empty = !entry?.company && !entry?.role;
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
      <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white mb-4">Your Experience Preview</h3>
      {empty ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 mb-3">
            <Briefcase className="w-5 h-5" />
          </div>
          <p className="text-[12px] text-slate-400 dark:text-slate-500">Fill in the form to see a preview</p>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 dark:bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0 overflow-hidden">
            {entry.logo ? (
              <img src={entry.logo} alt="" className="w-full h-full object-cover" />
            ) : (
              <Briefcase className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900 dark:text-white text-sm">{entry.role || "Your Role"}</p>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">{entry.company || "Company"}</p>
            {entry.location && (
              <p className="text-[12px] text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-1">
                <MapPin className="w-3 h-3" />{entry.location}
              </p>
            )}
            {(entry.startDate || entry.currentlyWorking) && (
              <p className="text-[12px] text-slate-400 dark:text-slate-500 mt-1">
                {entry.startDate || "—"} – {entry.currentlyWorking ? "Present" : (entry.endDate || "—")}
              </p>
            )}
            {entry.type && (
              <span className="mt-2 inline-block px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400 text-[11px] font-semibold">
                {entry.type}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ExperienceEntry({ entry, index, errors, showErrors, onChange, onRemove, isOnly, portfolioId, onError }) {
  const [achInput, setAchInput] = useState("");
  const set = (field, val) => onChange({ ...entry, [field]: val });

  const step1Done = !!entry.company && !!entry.role;
  const step2Done = !!entry.startDate;

  const addAch = () => {
    const v = achInput.trim();
    if (!v) return;
    set("achievements", [...(entry.achievements || []), v]);
    setAchInput("");
  };

  return (
    <EntryCard
      label={entry.role ? `${entry.role}${entry.company ? ` @ ${entry.company}` : ""}` : (isOnly ? "Your Position" : `Position #${index + 1}`)}
      icon={Briefcase}
      isOnly={isOnly}
      onRemove={onRemove}
    >
      {/* Step 1 — Company Details */}
      <StepSection number={1} title="Company Details" completed={step1Done}>
        <div className="mb-4">
          <ImageUpload
            portfolioId={portfolioId}
            value={entry.logo}
            onChange={(url) => set("logo", url)}
            kind="experience-logo"
            label="Company Logo"
            hint="PNG, JPG, or SVG — up to 5MB."
            onError={onError}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className={labelClass}>Company <span className="text-red-400">*</span></label>
            <input type="text" value={entry.company}
              onChange={(e) => set("company", e.target.value)}
              placeholder="e.g. Acme Inc."
              className={`${inputClass} ${showErrors && errors?.company ? "border-red-400" : ""}`} />
            {showErrors && <FieldError msg={errors?.company} />}
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Role / Title <span className="text-red-400">*</span></label>
            <input type="text" value={entry.role}
              onChange={(e) => set("role", e.target.value)}
              placeholder="e.g. Senior Engineer"
              className={`${inputClass} ${showErrors && errors?.role ? "border-red-400" : ""}`} />
            {showErrors && <FieldError msg={errors?.role} />}
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Location</label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input type="text" value={entry.location || ""}
                onChange={(e) => set("location", e.target.value)}
                placeholder="e.g. Remote / New York"
                className={`${inputClass} pl-10`} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Employment Type</label>
            <select value={entry.type || "Full-time"} onChange={(e) => set("type", e.target.value)} className={inputClass}>
              {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>
      </StepSection>

      {/* Step 2 — Duration */}
      <StepSection number={2} title="Duration" completed={step2Done}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className={labelClass}>Start Date</label>
            <MonthPicker value={entry.startDate || ""} onChange={(v) => set("startDate", v)} placeholder="Select start date" />
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>End Date</label>
            <MonthPicker value={entry.endDate || ""} onChange={(v) => set("endDate", v)} placeholder="Select end date" disabled={entry.currentlyWorking} />
          </div>
        </div>
        <label className="flex items-center gap-3 mt-3 cursor-pointer group">
          <div className="relative">
            <input type="checkbox" checked={!!entry.currentlyWorking}
              onChange={(e) => { set("currentlyWorking", e.target.checked); if (e.target.checked) set("endDate", ""); }}
              className="sr-only" />
            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
              entry.currentlyWorking ? "bg-violet-600 border-violet-600" : "border-slate-300 dark:border-white/[0.15] bg-white dark:bg-[#111128] group-hover:border-violet-400"
            }`}>
              {entry.currentlyWorking && (
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12">
                  <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
          </div>
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 select-none">I&apos;m currently working here</span>
        </label>
      </StepSection>

      {/* Step 3 — Role Details */}
      <StepSection number={3} title="Role Details">
        <div className="space-y-1.5">
          <label className={labelClass}>Description</label>
          <textarea rows={3} value={entry.description || ""}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Summarize your core responsibilities and impact…"
            className={`${inputClass} resize-none min-h-[90px]`} />
        </div>
        <div className="space-y-3">
          <label className={labelClass}>Key Achievements</label>
          <div className="space-y-2">
            <AnimatePresence>
              {(entry.achievements || []).map((a, i) => (
                <motion.div key={`${a}-${i}`} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, scale:0.95 }}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.07] text-sm group/ach">
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" />
                  <span className="flex-1 text-slate-700 dark:text-slate-300 leading-relaxed">{a}</span>
                  <button type="button" onClick={() => set("achievements", entry.achievements.filter((_, j) => j !== i))}
                    className="opacity-0 group-hover/ach:opacity-100 p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-all">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="flex gap-2">
            <input type="text" value={achInput} onChange={(e) => setAchInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addAch(); } }}
              placeholder="e.g. Increased performance by 40%"
              className={`${inputClass} flex-1`} />
            <button type="button" onClick={addAch}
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
        <Briefcase className="w-10 h-10" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No portfolio yet</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm text-sm">Create your first portfolio to start editing your Experience.</p>
      <Link href="/" className="h-10 px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors">Create Portfolio</Link>
    </motion.div>
  );
}

export default function ExperiencePage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [items,     setItems]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [message,   setMessage]   = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);

  const allErrors = items.map(validateExperience);
  const isValid   = allErrors.every((e) => !hasErrors(e));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/experience`);
      if (res.ok) {
        const data = await res.json();
        setItems((Array.isArray(data.experience) ? data.experience : []).map((e) => ({ ...e, id: e._id || e.id || Date.now() + Math.random() })));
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
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/experience`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(items.map(({ id, ...rest }) => rest)),
      });
      const data = await res.json();
      if (data?.success) { setMessage({ text: "Experience saved.", type: "success" }); setSubmitted(false); showToast?.("Experience updated.", "success"); }
      else setMessage({ text: data?.error || "Save failed.", type: "error" });
    } catch { setMessage({ text: "Something went wrong.", type: "error" }); }
    finally  { setSaving(false); }
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading your experience…" />;
  if (!primaryPortfolio) return <NoPortfolioPrompt />;

  const previewEntry = items[items.length - 1] ?? null;

  return (
    <form onSubmit={handleSave}>
      <SectionPageLayout
        title="Work Experience"
        description="Tell the story of your professional growth and career milestones."
        icon={<Briefcase className="w-7 h-7" />}
        preview={<ExperiencePreview entry={previewEntry} />}
        tips={TIPS}
        tipsTitle="Tips for Your Experience"
        saving={saving}
      >
        <div className="space-y-5">
          <AnimatePresence initial={false}>
            {items.length === 0 ? (
              <motion.div key="empty" initial={{ opacity:0 }} animate={{ opacity:1 }}
                className="flex flex-col items-center justify-center py-16 rounded-2xl border-2 border-dashed border-slate-200 dark:border-white/[0.07] text-center">
                <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-500 mb-4">
                  <Briefcase className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">No experience listed</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Add your work history to show your professional journey.</p>
                <button type="button" onClick={() => setItems([newEntry()])}
                  className="h-9 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors">
                  Add your first role
                </button>
              </motion.div>
            ) : (
              items.map((item, idx) => (
                <motion.div key={item.id} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
                  exit={{ opacity:0, scale:0.97, transition:{ duration:0.15 } }}>
                  <ExperienceEntry
                    entry={item} index={idx} errors={allErrors[idx]}
                    showErrors={submitted} isOnly={items.length === 1}
                    portfolioId={primaryPortfolio?.id}
                    onError={(msg, type) => showToast?.(msg, type)}
                    onChange={(u) => setItems((p) => p.map((x) => x.id === item.id ? u : x))}
                    onRemove={() => setItems((p) => p.filter((x) => x.id !== item.id))}
                  />
                </motion.div>
              ))
            )}
          </AnimatePresence>

          {message.text && <MessageBanner text={message.text} type={message.type} />}

          <button type="button" onClick={() => setItems((p) => [...p, newEntry()])}
            className="w-full flex items-center justify-center gap-2 h-11 rounded-xl border-2 border-dashed border-slate-200 dark:border-white/[0.09] text-sm font-medium text-slate-500 dark:text-slate-400 hover:border-violet-400 dark:hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-500/5 transition-all">
            <Plus className="w-4 h-4" /> Add Another Position
          </button>
        </div>
      </SectionPageLayout>
    </form>
  );
}
