'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, MessageSquare, ChevronDown, ChevronUp, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { SectionPageLayout, SectionCard, MessageBanner, SaveBar, inputClass, labelClass } from "../SectionPageLayout";

const RATING_OPTIONS = [1, 2, 3, 4, 5];
const newEntry = () => ({
  id: Date.now() + Math.random(),
  name: "", role: "", company: "", message: "", rating: null,
});

function validateItem(item) {
  const errors = {};
  if (!item.name?.trim()) errors.name = "Name is required";
  if (!item.message?.trim()) errors.message = "Message is required";
  return errors;
}

function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

function NoPortfolioPrompt() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
        <MessageSquare className="w-8 h-8 text-accent" />
      </div>
      <h2 className="text-xl font-bold text-ink mb-2">No portfolio yet</h2>
      <p className="text-muted mb-6 max-w-sm">Create your first portfolio to start editing your Testimonials.</p>
      <Link href="/"><Button>Create Portfolio</Button></Link>
    </div>
  );
}

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-red-500 dark:text-red-400">{msg}</p>;
}

function TestimonialCard({ entry, errors = {}, onChange, onRemove, showErrors }) {
  const [open, setOpen] = useState(true);
  const set = (field, val) => onChange({ ...entry, [field]: val });
  const cardHasError = showErrors && hasErrors(errors);

  return (
    <div className={`rounded-xl border overflow-hidden ${cardHasError ? "border-red-400 dark:border-red-500" : "border-border bg-subtle/30"}`}>
      <div
        className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-subtle/60 transition"
        onClick={() => setOpen((v) => !v)}
      >
        <div>
          <p className={`font-medium text-sm ${cardHasError ? "text-red-600 dark:text-red-400" : "text-ink"}`}>
            {entry.name || "New Testimonial"}
            {cardHasError && <span className="ml-2 text-xs font-normal text-red-500">· fix required fields</span>}
          </p>
          <p className="text-xs text-muted mt-0.5">{entry.role || "—"} {entry.company ? `@ ${entry.company}` : ""}</p>
        </div>
        <div className="flex items-center gap-2">
          {entry.rating != null && (
            <span className="flex items-center gap-0.5 text-amber-500 text-xs">
              {RATING_OPTIONS.map((r) => (r <= entry.rating ? <Star key={r} className="w-3.5 h-3.5 fill-current" /> : <Star key={r} className="w-3.5 h-3.5" />))}
            </span>
          )}
          <button type="button" onClick={(e) => { e.stopPropagation(); onRemove(); }} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition">
            <Trash2 className="w-4 h-4" />
          </button>
          {open ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} style={{ overflow: "hidden" }}>
            <div className="px-5 pb-5 border-t border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className={labelClass}>
                    Name <span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <input
                    type="text"
                    value={entry.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="e.g. Jane Doe"
                    className={`${inputClass} ${showErrors && errors.name ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`}
                  />
                  {showErrors && <FieldError msg={errors.name} />}
                </div>
                <div>
                  <label className={labelClass}>Role</label>
                  <input type="text" value={entry.role || ""} onChange={(e) => set("role", e.target.value)} placeholder="e.g. Engineering Manager" className={inputClass} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Company</label>
                  <input type="text" value={entry.company || ""} onChange={(e) => set("company", e.target.value)} placeholder="e.g. Acme Inc." className={inputClass} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Rating (1–5)</label>
                  <div className="flex gap-1">
                    {RATING_OPTIONS.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => set("rating", entry.rating === r ? null : r)}
                        className={`p-2 rounded-lg border transition ${entry.rating === r ? "border-amber-400 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400" : "border-border bg-surface text-muted hover:border-amber-300"}`}
                      >
                        <Star className={`w-4 h-4 ${entry.rating !== null && r <= entry.rating ? "fill-current" : ""}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-muted mb-1">
                    Message <span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={entry.message || ""}
                    onChange={(e) => set("message", e.target.value)}
                    placeholder="What they said about you…"
                    className={`w-full px-3 py-2 rounded-lg border bg-surface text-ink text-sm focus:outline-none focus:ring-2 transition resize-none ${
                      showErrors && errors.message
                        ? "border-red-400 focus:border-red-400 focus:ring-red-200"
                        : "border-border focus:ring-accent/30 focus:border-accent"
                    }`}
                  />
                  {showErrors && <FieldError msg={errors.message} />}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function TestimonialsPage() {
  const { primaryPortfolio, showToast } = useDashboard();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);

  const allErrors = items.map(validateItem);
  const isValid = allErrors.every((e) => !hasErrors(e));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/testimonials`);
      if (res.ok) {
        const data = await res.json();
        const raw = Array.isArray(data.testimonials) ? data.testimonials : [];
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
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/testimonials`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data?.success) {
        setMessage({ text: "Testimonials saved.", type: "success" });
        setSubmitted(false);
        showToast?.("Testimonials updated.", "success");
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
  if (loading) return <LoadingPage message="Loading testimonials…" />;

  return (
    <SectionPageLayout title="Testimonials" description="Recommendations and quotes from colleagues or clients.">
      <form onSubmit={handleSave} className="space-y-6">
        <SectionCard
          title="Testimonials"
          description={`${items.length} testimonial${items.length !== 1 ? "s" : ""} added.`}
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => setItems((p) => [newEntry(), ...p])} className="rounded-xl">
              <Plus className="w-4 h-4 mr-1.5" /> Add Testimonial
            </Button>
          }
        >
          <div className="space-y-3">
            {items.length === 0 && <p className="text-sm text-muted text-center py-6 rounded-xl bg-subtle/30 border border-dashed border-border">No testimonials yet. Click &quot;Add Testimonial&quot; to get started.</p>}
            <AnimatePresence initial={false}>
              {items.map((item, idx) => (
                <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                  <TestimonialCard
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
        <SaveBar saving={saving} saveLabel="Save Testimonials" />
      </form>
    </SectionPageLayout>
  );
}
