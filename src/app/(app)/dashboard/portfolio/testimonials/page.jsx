'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, MessageSquare, Star } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { SectionPageLayout, StepSection, EntryCard, MessageBanner, inputClass, labelClass } from "../SectionPageLayout";
import { ImageUpload } from "@/components/ui/ImageUpload";

const TIPS = [
  "Ask clients or colleagues you've worked closely with.",
  "Include the person's full name, role, and company.",
  "Short, specific testimonials are more credible.",
  "5-star ratings help build social proof quickly.",
];

const newEntry = () => ({ id: Date.now() + Math.random(), name: "", role: "", company: "", avatar: "", message: "", rating: 5 });

function validate(item) {
  const e = {};
  if (!item.name?.trim())    e.name    = "Name is required";
  if (!item.message?.trim()) e.message = "Message is required";
  return e;
}
function hasErr(e) { return Object.keys(e).length > 0; }

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-red-500 dark:text-red-400">{msg}</p>;
}

function TestimonialPreview({ entry }) {
  const empty = !entry?.name && !entry?.message;
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
      <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white mb-4">Testimonial Preview</h3>
      {empty ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 mb-3">
            <MessageSquare className="w-5 h-5" />
          </div>
          <p className="text-[12px] text-slate-400 dark:text-slate-500">Fill in the form to see a preview</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entry.rating && (
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map((i) => (
                <Star key={i} className={`w-3.5 h-3.5 ${i <= entry.rating ? "text-amber-400 fill-amber-400" : "text-slate-300 dark:text-slate-600"}`} />
              ))}
            </div>
          )}
          {entry.message && <p className="text-[12px] text-slate-600 dark:text-slate-400 italic line-clamp-3">&ldquo;{entry.message}&rdquo;</p>}
          <div className="flex items-center gap-2.5">
            {entry.avatar && (
              <img src={entry.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-slate-900 dark:text-white">{entry.name || "—"}</p>
              {(entry.role || entry.company) && (
                <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                  {entry.role}{entry.role && entry.company ? " @ " : ""}{entry.company}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TestimonialEntry({ entry, index, errors, showErrors, onChange, onRemove, isOnly, portfolioId, onError }) {
  const set = (f, v) => onChange({ ...entry, [f]: v });
  const step1Done = !!entry.name;
  const step2Done = !!entry.message;

  return (
    <EntryCard label={entry.name || (isOnly ? "Your Testimonial" : `Testimonial #${index + 1}`)} icon={MessageSquare} isOnly={isOnly} onRemove={onRemove}>
      {/* Step 1 — Person Details */}
      <StepSection number={1} title="Person Details" completed={step1Done}>
        <div className="mb-4">
          <ImageUpload
            portfolioId={portfolioId}
            value={entry.avatar}
            onChange={(url) => set("avatar", url)}
            kind="testimonial-avatar"
            label="Photo"
            shape="circle"
            hint="A headshot adds credibility — up to 5MB."
            onError={onError}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className={labelClass}>Full Name <span className="text-red-400">*</span></label>
            <input type="text" value={entry.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Sarah Johnson"
              className={`${inputClass} ${showErrors && errors?.name ? "border-red-400" : ""}`} />
            {showErrors && <FieldError msg={errors?.name} />}
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Role / Title</label>
            <input type="text" value={entry.role || ""} onChange={(e) => set("role", e.target.value)} placeholder="e.g. Product Manager" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Company</label>
            <input type="text" value={entry.company || ""} onChange={(e) => set("company", e.target.value)} placeholder="e.g. Acme Inc." className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Rating</label>
            <div className="flex items-center gap-2 h-10">
              {[1,2,3,4,5].map((star) => (
                <button key={star} type="button" onClick={() => set("rating", star)}
                  className={`transition-transform hover:scale-110 ${star <= (entry.rating || 5) ? "text-amber-400" : "text-slate-300 dark:text-slate-600"}`}>
                  <Star className={`w-6 h-6 ${star <= (entry.rating || 5) ? "fill-current" : ""}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </StepSection>

      {/* Step 2 — Testimonial Content */}
      <StepSection number={2} title="Testimonial Content" completed={step2Done}>
        <div className="space-y-1.5">
          <label className={labelClass}>Message <span className="text-red-400">*</span></label>
          <div className="relative">
            <textarea rows={4} value={entry.message || ""} onChange={(e) => set("message", e.target.value)}
              placeholder="What did they say about working with you? Keep it authentic and specific…"
              maxLength={500}
              className={`${inputClass} resize-none min-h-[120px] ${showErrors && errors?.message ? "border-red-400" : ""}`} />
            <span className="absolute bottom-2.5 right-3 text-[11px] text-slate-400 dark:text-slate-500 pointer-events-none">
              {(entry.message || "").length}/500
            </span>
          </div>
          {showErrors && <FieldError msg={errors?.message} />}
        </div>
      </StepSection>
    </EntryCard>
  );
}

function NoPortfolioPrompt() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
      <div className="w-20 h-20 rounded-3xl bg-violet-500/10 flex items-center justify-center mb-5 text-violet-500">
        <MessageSquare className="w-10 h-10" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No portfolio yet</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm text-sm">Create your first portfolio to start editing Testimonials.</p>
      <Link href="/" className="h-10 px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors">Create Portfolio</Link>
    </motion.div>
  );
}

export default function TestimonialsPage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [items,     setItems]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [message,   setMessage]   = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);

  const allErrors = items.map(validate);
  const isValid   = allErrors.every((e) => !hasErr(e));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/testimonials`);
      if (res.ok) {
        const data = await res.json();
        setItems((Array.isArray(data.testimonials) ? data.testimonials : []).map((e) => ({ ...e, id: e._id || e.id || Date.now() + Math.random() })));
      }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSubmitted(true);
    if (!isValid) { setMessage({ text: "Please fix the errors before saving.", type: "error" }); return; }
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/testimonials`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(items.map(({ id, ...r }) => r)),
      });
      const data = await res.json();
      if (data?.success) { setMessage({ text: "Testimonials saved.", type: "success" }); setSubmitted(false); showToast?.("Testimonials updated.", "success"); }
      else setMessage({ text: data?.error || "Save failed.", type: "error" });
    } catch { setMessage({ text: "Something went wrong.", type: "error" }); }
    finally  { setSaving(false); }
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading testimonials…" />;
  if (!primaryPortfolio) return <NoPortfolioPrompt />;

  return (
    <form onSubmit={handleSave}>
      <SectionPageLayout
        title="Testimonials"
        description="Let others speak for the quality of your work."
        icon={<MessageSquare className="w-7 h-7" />}
        preview={<TestimonialPreview entry={items[items.length - 1] ?? null} />}
        tips={TIPS}
        tipsTitle="Tips for Testimonials"
        saving={saving}
      >
        <div className="space-y-5">
          <AnimatePresence initial={false}>
            {items.length === 0 ? (
              <motion.div key="empty" initial={{ opacity:0 }} animate={{ opacity:1 }}
                className="flex flex-col items-center justify-center py-16 rounded-2xl border-2 border-dashed border-slate-200 dark:border-white/[0.07] text-center">
                <MessageSquare className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-4" />
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">No testimonials yet</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Social proof builds trust with potential clients.</p>
                <button type="button" onClick={() => setItems([newEntry()])}
                  className="h-9 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors">Add your first testimonial</button>
              </motion.div>
            ) : items.map((item, idx) => (
              <motion.div key={item.id} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, scale:0.97, transition:{ duration:0.15 } }}>
                <TestimonialEntry entry={item} index={idx} errors={allErrors[idx]} showErrors={submitted} isOnly={items.length === 1}
                  portfolioId={primaryPortfolio?.id} onError={(msg, type) => showToast?.(msg, type)}
                  onChange={(u) => setItems((p) => p.map((x) => x.id === item.id ? u : x))}
                  onRemove={() => setItems((p) => p.filter((x) => x.id !== item.id))} />
              </motion.div>
            ))}
          </AnimatePresence>

          {message.text && <MessageBanner text={message.text} type={message.type} />}

          <button type="button" onClick={() => setItems((p) => [...p, newEntry()])}
            className="w-full flex items-center justify-center gap-2 h-11 rounded-xl border-2 border-dashed border-slate-200 dark:border-white/[0.09] text-sm font-medium text-slate-500 dark:text-slate-400 hover:border-violet-400 dark:hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-500/5 transition-all">
            <Plus className="w-4 h-4" /> Add Another Testimonial
          </button>
        </div>
      </SectionPageLayout>
    </form>
  );
}
