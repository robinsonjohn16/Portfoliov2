'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, GraduationCap, MapPin, Calendar, Award } from "lucide-react";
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
import { validateEducation, hasErrors } from "@/lib/validations/frontend";

const TIPS = [
  "Include relevant coursework and projects that match your career goals.",
  "Mention academic achievements, honors, or awards.",
  "Keep it concise and focus on what adds value to your profile.",
  "List your education in reverse chronological order.",
];

const newEntry = () => ({
  id: Date.now() + Math.random(),
  institution: "",
  logo: "",
  degree: "",
  field: "",
  location: "",
  startDate: "",
  endDate: "",
  currentlyStudying: false,
  grade: "",
  description: "",
});

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-red-500 dark:text-red-400 ml-0.5">{msg}</p>;
}

// Right-rail live preview card
function EducationPreview({ entry }) {
  const empty = !entry?.institution && !entry?.degree;
  return (
    <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
      <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white mb-4">
        Your Education Preview
      </h3>
      {empty ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 mb-3">
            <GraduationCap className="w-5 h-5" />
          </div>
          <p className="text-[12px] text-slate-400 dark:text-slate-500">Fill in the form to see a preview</p>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 dark:bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0 overflow-hidden">
            {entry.logo ? (
              <img src={entry.logo} alt="" className="w-full h-full object-cover" />
            ) : (
              <GraduationCap className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900 dark:text-white text-sm truncate">
              {entry.institution || "Your University"}
            </p>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
              {[entry.degree, entry.field ? `in ${entry.field}` : ""].filter(Boolean).join(" ") || "—"}
            </p>
            {entry.location && (
              <p className="text-[12px] text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-1.5">
                <MapPin className="w-3 h-3 shrink-0" />
                {entry.location}
              </p>
            )}
            {(entry.startDate || entry.endDate || entry.currentlyStudying) && (
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <p className="text-[12px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3 shrink-0" />
                  {entry.startDate || "—"} – {entry.currentlyStudying ? "Present" : (entry.endDate || "—")}
                </p>
                {entry.grade && (
                  <span className="px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400 text-[11px] font-semibold">
                    {entry.grade}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Single education entry — one card with flat field groups
function EducationEntry({ entry, index, errors, showErrors, onChange, onRemove, isOnly, portfolioId, onError }) {
  const set = (field, val) => onChange({ ...entry, [field]: val });

  const step1Done = !!entry.institution;
  const step2Done = !!entry.startDate;

  return (
    <EntryCard
      label={entry.institution || (isOnly ? "Your Education" : `Education #${index + 1}`)}
      icon={GraduationCap}
      isOnly={isOnly}
      onRemove={onRemove}
    >
        {/* Step 1 — Institution Details */}
        <StepSection number={1} title="Institution Details" completed={step1Done}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <ImageUpload
                portfolioId={portfolioId}
                value={entry.logo}
                onChange={(url) => set("logo", url)}
                kind="education-logo"
                label="Institution Logo"
                hint="PNG, JPG, or SVG — up to 5MB."
                onError={onError}
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className={labelClass}>
                School / University <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={entry.institution}
                onChange={(e) => set("institution", e.target.value)}
                placeholder="e.g. Stanford University"
                className={`${inputClass} ${showErrors && errors?.institution ? "border-red-400 dark:border-red-500/60" : ""}`}
              />
              {showErrors && <FieldError msg={errors?.institution} />}
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Degree / Qualification</label>
              <input
                type="text"
                value={entry.degree}
                onChange={(e) => set("degree", e.target.value)}
                placeholder="e.g. Bachelor of Science"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Field of Study</label>
              <input
                type="text"
                value={entry.field || ""}
                onChange={(e) => set("field", e.target.value)}
                placeholder="e.g. Computer Science"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className={labelClass}>Location</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                <input
                  type="text"
                  value={entry.location || ""}
                  onChange={(e) => set("location", e.target.value)}
                  placeholder="e.g. Stanford, California, USA"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>
          </div>
        </StepSection>

        {/* Step 2 — Duration */}
        <StepSection number={2} title="Duration" completed={step2Done}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={labelClass}>Start Date</label>
              <MonthPicker
                value={entry.startDate || ""}
                onChange={(val) => set("startDate", val)}
                placeholder="Select start date"
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>End Date (or Expected)</label>
              <MonthPicker
                value={entry.endDate || ""}
                onChange={(val) => set("endDate", val)}
                placeholder="Select end date"
                disabled={entry.currentlyStudying}
              />
            </div>
          </div>

          <label className="flex items-center gap-3 mt-4 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={!!entry.currentlyStudying}
                onChange={(e) => {
                  set("currentlyStudying", e.target.checked);
                  if (e.target.checked) set("endDate", "");
                }}
                className="sr-only"
              />
              <div
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                  entry.currentlyStudying
                    ? "bg-violet-600 border-violet-600"
                    : "border-slate-300 dark:border-white/[0.15] bg-white dark:bg-[#111128] group-hover:border-violet-400"
                }`}
              >
                {entry.currentlyStudying && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 select-none">
              I&apos;m currently studying here
            </span>
          </label>
        </StepSection>

        {/* Step 3 — Additional Details */}
        <StepSection number={3} title="Additional Details">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="space-y-1.5">
              <label className={labelClass}>Grade / GPA <span className="text-slate-400 dark:text-slate-500 font-normal">(optional)</span></label>
              <div className="relative">
                <Award className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                <input
                  type="text"
                  value={entry.grade || ""}
                  onChange={(e) => set("grade", e.target.value)}
                  placeholder="e.g. 3.8 / 4.0 or First Class"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Description <span className="text-slate-400 dark:text-slate-500 font-normal">(optional)</span></label>
            <div className="relative">
              <textarea
                rows={4}
                value={entry.description || ""}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Relevant coursework, honors, achievements, or activities…"
                maxLength={500}
                className={`${inputClass} resize-none`}
              />
              <span className="absolute bottom-2.5 right-3 text-[11px] text-slate-400 dark:text-slate-500 pointer-events-none">
                {(entry.description || "").length}/500
              </span>
            </div>
          </div>
        </StepSection>
    </EntryCard>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function NoPortfolioPrompt() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6"
    >
      <div className="w-20 h-20 rounded-3xl bg-violet-500/10 flex items-center justify-center mb-5 text-violet-500">
        <GraduationCap className="w-10 h-10" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No portfolio yet</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm text-sm">
        Create your first portfolio to start editing your education.
      </p>
      <Link
        href="/"
        className="h-10 px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors shadow-sm"
      >
        Create Portfolio
      </Link>
    </motion.div>
  );
}

export default function EducationPage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);

  const allErrors = items.map(validateEducation);
  const isValid = allErrors.every((e) => !hasErrors(e));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/education`);
      if (res.ok) {
        const data = await res.json();
        const raw = Array.isArray(data.education) ? data.education : [];
        setItems(raw.map((e) => ({ ...e, id: e._id || e.id || Date.now() + Math.random() })));
      }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setSubmitted(true);
    if (!isValid) {
      setMessage({ text: "Please fix the errors above before saving.", type: "error" });
      return;
    }
    setSaving(true);
    setMessage({ text: "", type: "" });
    const payload = items.map(({ id, ...rest }) => rest);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/education`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data?.success) {
        setMessage({ text: "Education saved successfully.", type: "success" });
        setSubmitted(false);
        showToast?.("Education updated.", "success");
      } else {
        setMessage({ text: data?.error || "Save failed.", type: "error" });
      }
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading your education…" />;
  if (!primaryPortfolio) return <NoPortfolioPrompt />;

  // Show the first (or most recently edited) entry in the preview
  const previewEntry = items[items.length - 1] ?? null;

  return (
    <form onSubmit={handleSubmit}>
      <SectionPageLayout
        title="Add Education"
        description="Add your educational background and achievements."
        icon={<GraduationCap className="w-7 h-7" />}
        preview={<EducationPreview entry={previewEntry} />}
        tips={TIPS}
        tipsTitle="Tips to Highlight Your Education"
        submitLabel="Save & Continue"
        saving={saving}
      >
        <div className="space-y-10">
          <AnimatePresence initial={false}>
            {items.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-16 px-4 rounded-xl border-2 border-dashed border-slate-200 dark:border-white/[0.07] text-center"
              >
                <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-500 mb-4">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                  No education listed yet
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[220px] mb-4">
                  Add your degrees, certifications, or courses.
                </p>
                <button
                  type="button"
                  onClick={() => setItems([newEntry()])}
                  className="h-9 px-4 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors"
                >
                  Add your first entry
                </button>
              </motion.div>
            ) : (
              items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                >
                  <EducationEntry
                    entry={item}
                    index={idx}
                    errors={allErrors[idx]}
                    showErrors={submitted}
                    isOnly={items.length === 1}
                    portfolioId={primaryPortfolio?.id}
                    onError={(msg, type) => showToast?.(msg, type)}
                    onChange={(updated) =>
                      setItems((p) => p.map((x) => (x.id === item.id ? updated : x)))
                    }
                    onRemove={() => setItems((p) => p.filter((x) => x.id !== item.id))}
                  />
                </motion.div>
              ))
            )}
          </AnimatePresence>

          {message.text && <MessageBanner text={message.text} type={message.type} />}

          {/* Add another */}
          <button
            type="button"
            onClick={() => setItems((p) => [...p, newEntry()])}
            className="w-full flex items-center justify-center gap-2 h-11 rounded-xl border-2 border-dashed border-slate-200 dark:border-white/[0.09] text-sm font-medium text-slate-500 dark:text-slate-400 hover:border-violet-400 dark:hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-500/5 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Another Education
          </button>
        </div>
      </SectionPageLayout>
    </form>
  );
}
