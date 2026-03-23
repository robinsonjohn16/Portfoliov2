'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, GraduationCap, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { SectionPageLayout, SectionCard, MessageBanner, SaveBar, inputClass, labelClass } from "../SectionPageLayout";
import { validateEducation, hasErrors } from "@/lib/validations/frontend";

const newEntry = () => ({
  id: Date.now() + Math.random(),
  institution: "", degree: "", field: "", location: "",
  startDate: "", endDate: "", grade: "", description: "",
});

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-red-500 dark:text-red-400">{msg}</p>;
}

function NoPortfolioPrompt() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mb-6 border border-accent/10 shadow-inner">
        <GraduationCap className="w-12 h-12 text-accent" />
      </div>
      <h2 className="text-2xl font-bold text-ink mb-2">No portfolio yet</h2>
      <p className="text-muted mb-8 max-w-sm text-base">Create your first portfolio to start editing your Education.</p>
      <Link href="/"><Button className="h-12 px-8 rounded-xl font-semibold shadow-md">Create Portfolio</Button></Link>
    </motion.div>
  );
}

function EducationCard({ entry, errors = {}, showErrors, onChange, onRemove }) {
  const [open, setOpen] = useState(true);
  const set = (field, val) => onChange({ ...entry, [field]: val });
  const cardHasError = showErrors && hasErrors(errors);

  return (
    <div className={`rounded-xl border overflow-hidden ${cardHasError ? "border-red-400 dark:border-red-500" : "border-border bg-subtle/30"}`}>
      <div className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-subtle/60 transition" onClick={() => setOpen((v) => !v)}>
        <div>
          <p className={`font-medium text-sm ${cardHasError ? "text-red-600 dark:text-red-400" : "text-ink"}`}>
            {entry.degree || "New Entry"} {entry.field ? `in ${entry.field}` : ""}
            {cardHasError && <span className="ml-2 text-xs font-normal text-red-500">· fix required fields</span>}
          </p>
          <p className="text-xs text-muted mt-0.5">{entry.institution || "—"} · {entry.startDate || "–"} → {entry.endDate || "–"}</p>
        </div>
        <div className="flex items-center gap-2">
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
                  <label className={labelClass}>Institution <span className="text-red-500 ml-0.5">*</span></label>
                  <input type="text" value={entry.institution} onChange={(e) => set("institution", e.target.value)} placeholder="e.g. MIT"
                    className={`${inputClass} ${showErrors && errors.institution ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`} />
                  {showErrors && <FieldError msg={errors.institution} />}
                </div>
                <div>
                  <label className={labelClass}>Degree</label>
                  <input type="text" value={entry.degree} onChange={(e) => set("degree", e.target.value)} placeholder="e.g. B.S." className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Field of study</label>
                  <input type="text" value={entry.field || ""} onChange={(e) => set("field", e.target.value)} placeholder="e.g. Computer Science" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Location</label>
                  <input type="text" value={entry.location || ""} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Cambridge, MA" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Start Date</label>
                  <input type="month" value={entry.startDate || ""} onChange={(e) => set("startDate", e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>End Date</label>
                  <input type="month" value={entry.endDate || ""} onChange={(e) => set("endDate", e.target.value)} className={inputClass} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Grade / GPA</label>
                  <input type="text" value={entry.grade || ""} onChange={(e) => set("grade", e.target.value)} placeholder="e.g. 3.8 GPA" className={inputClass} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea rows={3} value={entry.description || ""} onChange={(e) => set("description", e.target.value)} placeholder="Relevant coursework, activities…" className={`${inputClass} resize-none`} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function EducationPage() {
  const { primaryPortfolio, showToast } = useDashboard();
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
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/education`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data?.success) {
        setMessage({ text: "Education saved.", type: "success" });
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

  if (!primaryPortfolio && !loading) return <NoPortfolioPrompt />;
  if (loading) return <LoadingPage message="Loading education…" />;

  return (
    <SectionPageLayout title="Education" description="Degrees, courses, and academic background.">
      <form onSubmit={handleSave} className="space-y-6">
        <SectionCard
          title="Education entries"
          description={`${items.length} entr${items.length === 1 ? "y" : "ies"} added.`}
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => setItems((p) => [newEntry(), ...p])} className="rounded-xl">
              <Plus className="w-4 h-4 mr-1.5" /> Add Entry
            </Button>
          }
        >
          <div className="space-y-3">
            {items.length === 0 && <p className="text-sm text-muted text-center py-6 rounded-xl bg-subtle/30 border border-dashed border-border">No entries yet. Click &quot;Add Entry&quot; to get started.</p>}
            <AnimatePresence initial={false}>
              {items.map((item, idx) => (
                <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                  <EducationCard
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
        <SaveBar saving={saving} saveLabel="Save Education" />
      </form>
    </SectionPageLayout>
  );
}
