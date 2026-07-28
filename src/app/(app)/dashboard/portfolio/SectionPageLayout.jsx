'use client';

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Eye, Save, ArrowRight, Check, CheckCircle2, Lightbulb } from "lucide-react";
import { dashBtnGhost, dashBtnPrimary, dashBtnSecondary, dashInput, dashLabel } from "@/components/dashboard/ui";

export const inputClass = dashInput;
export const labelClass = dashLabel;

/** Label + optional left icon for glass inputs */
export function IconField({ icon: IconComp, label, required, error, hint, className = "", children }) {
  return (
    <div className={`min-w-0 ${className}`}>
      {label ? (
        <label className={`${labelClass} flex items-center gap-1.5`}>
          {IconComp ? <IconComp className="w-3.5 h-3.5 text-muted" /> : null}
          <span>{label}</span>
          {required ? <span className="text-danger">*</span> : null}
        </label>
      ) : null}
      <div className="relative min-w-0">
        {IconComp ? (
          <IconComp className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none z-[1]" />
        ) : null}
        {children}
      </div>
      {error || null}
      {hint ? <p className="mt-1.5 text-[11px] text-muted leading-relaxed">{hint}</p> : null}
    </div>
  );
}

export function SectionTopBar({ onBack, onPreview, onSaveDraft, submitLabel, saving, saved }) {
  const router = useRouter();
  const handleBack = onBack ?? (() => router.push("/dashboard/portfolio"));

  return (
    <div className="sticky top-0 z-20 flex items-center justify-between gap-3 mb-5 -mx-0 py-2">
      <button
        type="button"
        onClick={handleBack}
        className={`${dashBtnGhost} !h-10 !min-h-10 !px-3 group`}
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Back
      </button>

      <div className="flex items-center gap-2">
        {onPreview && (
          <button type="button" onClick={onPreview} className={`${dashBtnGhost} !h-10 !min-h-10`}>
            <Eye className="w-4 h-4" />
            Preview
          </button>
        )}
        {onSaveDraft && (
          <button type="button" onClick={onSaveDraft} className={`${dashBtnSecondary} !h-10 !min-h-10`}>
            <Save className="w-3.5 h-3.5" />
            Save draft
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className={`${dashBtnPrimary} !h-10 !min-h-10 ${saved ? "!bg-emerald-500 !shadow-emerald-500/20" : ""}`}
        >
          {saving
            ? <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            : saved
              ? <Check className="w-4 h-4" />
              : <ArrowRight className="w-4 h-4" />}
          {saving ? "Saving…" : saved ? "Saved" : (submitLabel ?? "Save & Continue")}
        </button>
      </div>
    </div>
  );
}

export function StepSection({ number, title, completed = false, children }) {
  return (
    <div className="space-y-4">
      {title && (
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-2.5 h-2.5 rounded-full bg-accent shrink-0" />
            <h3 className="text-[15px] font-semibold text-ink truncate">
              {number != null ? `${number}. ` : ""}{title}
            </h3>
          </div>
          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
            completed
              ? "border-emerald-500 bg-emerald-500"
              : "border-[#c3c8de] dark:border-white/[0.18]"
          }`}>
            {completed && (
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12">
                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        </div>
      )}
      <div className="space-y-4">{children}</div>
    </div>
  );
}

export function EntryCard({ label, icon: Icon, onRemove, isOnly, children }) {
  return (
    <div className="builder-card overflow-hidden transition-shadow duration-200">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border dark:border-white/[0.06] bg-subtle/70 dark:bg-white/[0.02]">
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <div className="w-8 h-8 rounded-[12px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent shrink-0">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <span className="text-[13px] font-semibold text-ink truncate">{label}</span>
        </div>
        {!isOnly && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="flex items-center gap-1.5 min-h-8 text-[12px] font-medium text-muted hover:text-danger transition-colors"
          >
            Remove
          </button>
        )}
      </div>
      <div className="p-4 md:p-5 space-y-6">{children}</div>
    </div>
  );
}

export function TipsCard({ title = "Tips", tips = [] }) {
  if (!tips.length) return null;
  return (
    <div className="builder-card p-5">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-9 h-9 rounded-[14px] bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
          <Lightbulb className="w-4 h-4" />
        </div>
        <h3 className="text-[14px] font-bold text-ink">{title}</h3>
      </div>
      <ul className="space-y-3">
        {tips.map((tip, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <div className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            </div>
            <p className="text-[13px] text-muted leading-relaxed">{tip}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}


export function SectionPageLayout({
  title,
  description,
  icon,
  preview,
  tips = [],
  tipsTitle = "Tips",
  onBack,
  onPreview,
  onSaveDraft,
  submitLabel = "Save & Continue",
  saving = false,
  saved = false,
  contentLayout = "default", // "default" | "split" (HTML 1.25fr / 1fr) | "drawer" (1fr / 356px)
  children,
}) {
  const gridClass =
    contentLayout === "split"
      ? "grid grid-cols-1 xl:grid-cols-[1.25fr_1fr] gap-5 items-start"
      : contentLayout === "drawer"
        ? "grid grid-cols-1 xl:grid-cols-[1fr_356px] gap-5 items-start"
        : "grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5 items-start";

  return (
    <div className="min-h-full flex flex-col">
      <SectionTopBar
        onBack={onBack}
        onPreview={onPreview}
        onSaveDraft={onSaveDraft}
        submitLabel={submitLabel}
        saving={saving}
        saved={saved}
      />

      {(icon || title || description) && (
        <div className="flex items-center gap-3 mb-5 xl:hidden">
          {icon && (
            <div className="w-11 h-11 rounded-[14px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent shrink-0">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            {title && <h2 className="text-[17px] font-bold text-ink truncate">{title}</h2>}
            {description && <p className="text-muted text-[13px] truncate">{description}</p>}
          </div>
        </div>
      )}

      <div className={gridClass}>
        <div className="min-w-0 space-y-5">{children}</div>
        <div className="space-y-4 xl:sticky xl:top-4">
          {preview}
          <TipsCard title={tipsTitle} tips={tips} />
        </div>
      </div>
    </div>
  );
}

export function SectionCard({ title, description, action, children, className = "" }) {
  return (
    <section className={`builder-card overflow-hidden ${className}`}>
      {(title || description || action) && (
        <div className="px-5 py-3.5 border-b border-border dark:border-white/[0.06] flex items-center justify-between flex-wrap gap-3 bg-subtle/50 dark:bg-white/[0.02]">
          <div>
            {title && <h2 className="text-[15px] font-bold text-ink">{title}</h2>}
            {description && <p className="text-[13px] text-muted mt-0.5">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function MessageBanner({ text, type = "success" }) {
  const [dismissedText, setDismissedText] = useState(null);

  useEffect(() => {
    if (type !== "success") return;
    const t = setTimeout(() => setDismissedText(text), 3500);
    return () => clearTimeout(t);
  }, [text, type]);

  const visible = type !== "success" || dismissedText !== text;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4, transition: { duration: 0.2 } }}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-[14px] text-[13px] font-medium border backdrop-blur-md ${
            type === "success"
              ? "bg-emerald-50/80 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/25"
              : "bg-rose-50/80 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/25"
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${type === "success" ? "bg-emerald-500" : "bg-rose-500"}`} />
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SaveBar({ saving, saved, saveLabel = "Save changes" }) {
  const barRef = useRef(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const form = barRef.current?.closest("form");
    if (!form) return;

    // ponytail: coarse dirty detection — any input/change, or a click on a button
    // or switch inside the form, counts as an edit. Tabs and the save bar itself
    // are excluded. Swap for a baseline-vs-current diff per page if the false
    // positives (e.g. the "Templates" toggle) start to matter.
    const markDirty = (e) => {
      const el = e.target;
      if (el.closest?.(".builder-tab, .builder-savebar")) return;
      if (e.type === "click" && !el.closest?.('button, [role="switch"]')) return;
      setDirty(true);
    };

    form.addEventListener("input", markDirty);
    form.addEventListener("change", markDirty);
    form.addEventListener("click", markDirty);

    return () => {
      form.removeEventListener("input", markDirty);
      form.removeEventListener("change", markDirty);
      form.removeEventListener("click", markDirty);
    };
  }, []);

  // Saved successfully → back to clean.
  useEffect(() => {
    if (saved) setDirty(false);
  }, [saved]);

  const isVisible = dirty || saving || saved;

  return (
    <div ref={barRef} className={`builder-savebar ${isVisible ? "builder-savebar-visible" : ""}`}>
      <button
        type="submit"
        disabled={saving}
        tabIndex={isVisible ? 0 : -1}
        className={`${dashBtnPrimary} ${saved ? "!bg-emerald-500 !shadow-emerald-500/25" : ""}`}
      >
        {saving && <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
        {saving && "Saving…"}
        {!saving && saveLabel}
      </button>
    </div>
  );
}
