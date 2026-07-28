'use client';

import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";

const VARIANTS = {
  success: {
    Icon: CheckCircle2,
    iconClass: "text-emerald-500",
    dot: "bg-emerald-500",
  },
  error: {
    Icon: XCircle,
    iconClass: "text-rose-500",
    dot: "bg-rose-500",
  },
  warning: {
    Icon: AlertTriangle,
    iconClass: "text-amber-500",
    dot: "bg-amber-500",
  },
  info: {
    Icon: Info,
    iconClass: "text-blue-500",
    dot: "bg-blue-500",
  },
};

function ToastItem({ toast, onDismiss }) {
  const variant = VARIANTS[toast.type] ?? VARIANTS.info;
  const Icon = variant.Icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      role="status"
      aria-live="polite"
      className="pointer-events-auto flex items-center gap-2.5 w-full max-w-[320px] pl-3 pr-2 py-2.5 rounded-xl bg-white/95 dark:bg-surface-elevated/95 backdrop-blur-md text-slate-700 dark:text-slate-200 shadow-sm ring-1 ring-slate-200/70 dark:ring-white/[0.08]"
    >
      <Icon className={`w-[18px] h-[18px] shrink-0 ${variant.iconClass}`} />
      <p className="flex-1 text-[13px] font-medium leading-snug">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="shrink-0 p-1 rounded-md text-slate-300 dark:text-slate-500 hover:text-slate-500 dark:hover:text-slate-300 transition-colors"
        aria-label="Dismiss"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

export function Toaster({ toasts, onDismiss }) {
  return (
    <div
      className="fixed bottom-6 right-4 md:right-6 z-[100] flex flex-col gap-2.5 items-end pointer-events-none"
      aria-label="Notifications"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}
