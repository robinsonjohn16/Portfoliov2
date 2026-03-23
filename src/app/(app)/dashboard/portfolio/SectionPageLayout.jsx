'use client';

import { motion } from "motion/react";

const inputClass = "w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-ink text-sm placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition";
const labelClass = "block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5";
const cardHeaderClass = "px-5 py-3 border-b border-border bg-subtle/50";
const cardTitleClass = "text-base font-semibold text-ink";
const cardDescClass = "text-sm text-muted mt-0.5";

export function SectionPageLayout({ title, description, children }) {
  return (
    <div className="space-y-5 pb-10 w-full max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-surface to-subtle/50 px-5 py-5 shadow-sm dark:to-subtle/30"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-accent/10 dark:bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <h1 className="text-2xl md:text-3xl font-bold text-ink tracking-tight">{title}</h1>
          {description && <p className="text-muted mt-1.5 text-sm max-w-2xl">{description}</p>}
        </div>
      </motion.div>
      {children}
    </div>
  );
}

export function SectionCard({ title, description, action, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-border bg-surface shadow-sm overflow-hidden ${className}`}>
      <div className={`${cardHeaderClass} flex items-center justify-between flex-wrap gap-3`}>
        <div>
          <h2 className={cardTitleClass}>{title}</h2>
          {description && <p className={cardDescClass}>{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function MessageBanner({ text, type = "success" }) {
  const isSuccess = type === "success";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-center gap-3 px-5 py-4 rounded-xl text-sm font-medium border ${
        isSuccess
          ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
          : "bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800"
      }`}
    >
      {isSuccess ? (
        <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
          <span className="text-emerald-600 dark:text-emerald-400">✓</span>
        </span>
      ) : (
        <span className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
          <span className="text-red-600 dark:text-red-400">!</span>
        </span>
      )}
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
        className="h-12 px-8 rounded-xl font-semibold bg-accent hover:bg-accent-hover text-white border-0 shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
      >
        {saving ? (
          <>
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            Saving…
          </>
        ) : (
          saveLabel
        )}
      </button>
    </div>
  );
}

export { inputClass, labelClass, cardHeaderClass, cardTitleClass, cardDescClass };
