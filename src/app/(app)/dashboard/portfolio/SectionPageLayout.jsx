'use client';

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Eye, Save, ArrowRight, CheckCircle2, Lightbulb, Headphones } from "lucide-react";
import Link from "next/link";

// ─── Shared style tokens ──────────────────────────────────────────────────────

export const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#111128] text-slate-900 dark:text-white text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:focus:ring-violet-500/25 focus:border-violet-400 dark:focus:border-violet-500/50 transition";

export const labelClass =
  "block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5";

// ─── Top action bar (sticky) ──────────────────────────────────────────────────

function SectionTopBar({ onBack, onPreview, onSaveDraft, submitLabel, saving }) {
  const router = useRouter();
  const handleBack = onBack ?? (() => router.back());

  return (
    <div className="sticky top-0 z-20 flex items-center justify-between px-4 md:px-8 h-[56px] border-b border-slate-200 dark:border-white/[0.07] bg-[#f8f7fc] dark:bg-[#07071a] shrink-0 backdrop-blur-sm">
      <button
        type="button"
        onClick={handleBack}
        className="flex items-center gap-2 text-[13px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Back to Sections
      </button>

      <div className="flex items-center gap-2">
        {onPreview && (
          <button
            type="button"
            onClick={onPreview}
            className="flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
        )}
        {onSaveDraft && (
          <button
            type="button"
            onClick={onSaveDraft}
            className="flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/[0.09] text-[13px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            Save as Draft
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-1.5 h-9 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[13px] font-semibold shadow-md shadow-violet-500/20 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {saving
            ? <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            : <ArrowRight className="w-4 h-4" />}
          {saving ? "Saving…" : (submitLabel ?? "Save & Continue")}
        </button>
      </div>
    </div>
  );
}

// ─── Numbered step section ─────────────────────────────────────────────────────

export function StepSection({ number, title, completed = false, children }) {
  return (
    <div className="space-y-5">
      {title && (
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {/* Purple dot */}
            <div className="w-2.5 h-2.5 rounded-full bg-violet-600 shrink-0" />
            <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white truncate">
              {number != null ? `${number}. ` : ""}{title}
            </h3>
          </div>
          {/* Circle check on right */}
          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
            completed
              ? "border-emerald-500 bg-emerald-500"
              : "border-slate-300 dark:border-white/[0.18]"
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

// ─── Entry card wrapper (used per-item in list pages) ─────────────────────────

export function EntryCard({ label, icon: Icon, onRemove, isOnly, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28]">
      <div className="flex items-center justify-between px-5 py-3.5 rounded-t-2xl border-b border-slate-100 dark:border-white/[0.06] bg-slate-50/60 dark:bg-white/[0.02]">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-300 truncate">{label}</span>
        </div>
        {!isOnly && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="flex items-center gap-1.5 text-[12px] font-medium text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            Remove
          </button>
        )}
      </div>
      <div className="p-5 md:p-6 space-y-7">{children}</div>
    </div>
  );
}

// ─── Right-rail cards ─────────────────────────────────────────────────────────

export function TipsCard({ title = "Tips", tips = [] }) {
  if (!tips.length) return null;
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
          <Lightbulb className="w-4 h-4" />
        </div>
        <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white">{title}</h3>
      </div>
      <ul className="space-y-3">
        {tips.map((tip, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <div className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            </div>
            <p className="text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed">{tip}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NeedHelpCard() {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5 relative overflow-hidden">
      <div className="relative z-10 pr-12">
        <h4 className="text-[14px] font-semibold text-slate-900 dark:text-white mb-1">Need Help?</h4>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed">
          Visit our help center to learn how to create a strong section.
        </p>
        <Link
          href="/help"
          className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-violet-600 dark:text-violet-400 hover:gap-2.5 transition-all"
        >
          Go to Help Center <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      {/* Headphones illustration */}
      <div className="absolute right-3 bottom-3 w-16 h-16 pointer-events-none opacity-80 dark:opacity-60">
        <div className="w-full h-full rounded-2xl bg-violet-500/10 dark:bg-violet-500/20 flex items-center justify-center">
          <Headphones className="w-8 h-8 text-violet-500 dark:text-violet-400" />
        </div>
      </div>
    </div>
  );
}

// ─── Main layout ──────────────────────────────────────────────────────────────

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
  children,
}) {
  return (
    <div className="-m-4 md:-m-6 lg:-m-8 min-h-full flex flex-col bg-[#f8f7fc] dark:bg-[#07071a]">
      <SectionTopBar
        onBack={onBack}
        onPreview={onPreview}
        onSaveDraft={onSaveDraft}
        submitLabel={submitLabel}
        saving={saving}
      />

      <div className="flex-1 px-4 md:px-8 py-8">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-4 mb-8"
        >
          {icon && (
            <div className="w-14 h-14 rounded-2xl bg-violet-600/15 dark:bg-violet-500/15 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0 shadow-sm">
              {icon}
            </div>
          )}
          <div>
            <h1 className="text-[24px] font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
              {title}
            </h1>
            {description && (
              <p className="text-slate-500 dark:text-slate-400 mt-0.5 text-[14px]">{description}</p>
            )}
          </div>
        </motion.div>

        {/* Two-column grid */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6 items-start">
          <div>{children}</div>
          <div className="space-y-4 xl:sticky xl:top-[80px]">
            {preview}
            <TipsCard title={tipsTitle} tips={tips} />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Backwards-compatible exports ─────────────────────────────────────────────

export function SectionCard({ title, description, action, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] overflow-hidden ${className}`}>
      {(title || description || action) && (
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between flex-wrap gap-3">
          <div>
            {title && <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">{title}</h2>}
            {description && <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function MessageBanner({ text, type = "success" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-[13px] font-medium border ${
        type === "success"
          ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20"
          : "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-100 dark:border-rose-500/20"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${type === "success" ? "bg-emerald-500" : "bg-rose-500"}`} />
      {text}
    </motion.div>
  );
}

export function SaveBar({ saving, saveLabel = "Save changes" }) {
  return (
    <div className="flex justify-end pt-2">
      <button
        type="submit"
        disabled={saving}
        className="h-10 px-5 rounded-xl font-semibold text-sm bg-violet-600 hover:bg-violet-700 text-white transition-colors shadow-sm shadow-violet-500/25 disabled:opacity-60 flex items-center gap-2"
      >
        {saving && <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
        {saving ? "Saving…" : saveLabel}
      </button>
    </div>
  );
}
