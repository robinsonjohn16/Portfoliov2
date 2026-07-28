"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { CircleHelp, X } from "lucide-react";
import { dashBtnGhost, dashBtnPrimary, dashBtnSecondary } from "@/components/dashboard/ui";
import { useDashboard } from "@/app/(app)/dashboard/DashboardContext";

const storageKey = (id) => `portfolify_tour_${id}`;

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function rectsOverlap(a, b, pad = 8) {
  return !(
    a.right + pad <= b.left ||
    a.left - pad >= b.right ||
    a.bottom + pad <= b.top ||
    a.top - pad >= b.bottom
  );
}

function getTargetRect(selector) {
  if (!selector || typeof document === "undefined") return null;
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 2 && r.height < 2) return null;
  el.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
  return el.getBoundingClientRect();
}

/** Place card outside the highlight — never clamp into the target. */
function popoverPos(rect, cardW, cardH, preferred = "bottom") {
  const gap = 16;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const margin = 12;

  const candidates = [
    { side: "bottom", top: rect.bottom + gap, left: rect.left + rect.width / 2 - cardW / 2 },
    { side: "top", top: rect.top - cardH - gap, left: rect.left + rect.width / 2 - cardW / 2 },
    { side: "right", top: rect.top + rect.height / 2 - cardH / 2, left: rect.right + gap },
    { side: "left", top: rect.top + rect.height / 2 - cardH / 2, left: rect.left - cardW - gap },
  ];
  candidates.sort((a, b) => (a.side === preferred ? -1 : b.side === preferred ? 1 : 0));

  const target = {
    top: rect.top,
    left: rect.left,
    right: rect.right,
    bottom: rect.bottom,
  };

  let best = null;
  let bestScore = -Infinity;

  for (const c of candidates) {
    const left = clamp(c.left, margin, vw - cardW - margin);
    const top = clamp(c.top, margin, vh - cardH - margin);
    const cardRect = { top, left, right: left + cardW, bottom: top + cardH };
    if (rectsOverlap(cardRect, target)) continue;

    const drift = Math.abs(top - c.top) + Math.abs(left - c.left);
    const score = (c.side === preferred ? 400 : 0) - drift;
    if (score > bestScore) {
      bestScore = score;
      best = { top, left, side: c.side };
    }
  }

  if (best) return best;

  const left = clamp(rect.left + rect.width / 2 - cardW / 2, margin, vw - cardW - margin);
  let top = rect.bottom + gap;
  if (top + cardH > vh - margin) top = Math.max(margin, rect.top - cardH - gap);
  return { top: clamp(top, margin, vh - cardH - margin), left, side: "bottom" };
}

/**
 * Glass product tour. Steps use CSS selectors (prefer `[data-tour="…"]`).
 * Completion is persisted on the user in Mongo (`completedTours`) via DashboardContext.
 */
export function GlassTour({
  id,
  steps = [],
  autoStart = false,
  autoDelay = 900,
  run = false,
  onClose,
}) {
  const { completedTours, markTourComplete } = useDashboard();
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [liveSteps, setLiveSteps] = useState(steps);
  const [mounted, setMounted] = useState(false);
  const [rect, setRect] = useState(null);
  const [card, setCard] = useState({ top: 0, left: 0 });

  const step = liveSteps[index];
  const total = liveSteps.length;
  const profileReady = Array.isArray(completedTours);
  const alreadyDone = profileReady && completedTours.includes(id);

  useEffect(() => setMounted(true), []);

  // Mirror DB → local cache so a flash before profile loads doesn't re-show
  useEffect(() => {
    if (!alreadyDone || !id) return;
    try {
      localStorage.setItem(storageKey(id), "1");
    } catch {}
  }, [alreadyDone, id]);

  const finish = useCallback(() => {
    try {
      localStorage.setItem(storageKey(id), "1");
    } catch {}
    markTourComplete?.(id);
    setActive(false);
    setIndex(0);
    onClose?.();
  }, [id, markTourComplete, onClose]);

  const start = useCallback(() => {
    const available = steps.filter((s) => {
      try {
        return Boolean(document.querySelector(s.selector));
      } catch {
        return false;
      }
    });
    if (!available.length) return;
    setLiveSteps(available);
    setIndex(0);
    setActive(true);
  }, [steps]);

  useEffect(() => {
    if (!run) return;
    start();
  }, [run, start]);

  // Auto-start only after profile load confirms the tour isn't done in DB
  useEffect(() => {
    if (!autoStart || !id || !steps.length || !profileReady || alreadyDone) return;
    try {
      if (localStorage.getItem(storageKey(id))) {
        // Legacy local-only completion → sync up to DB
        markTourComplete?.(id);
        return;
      }
    } catch {}
    const t = setTimeout(start, autoDelay);
    return () => clearTimeout(t);
  }, [autoStart, autoDelay, id, steps.length, start, profileReady, alreadyDone, markTourComplete]);

  useEffect(() => {
    if (!active || !step) return;
    // Remeasure after scroll settles so placement clears the highlight
    let raf = 0;
    let timer = 0;
    const measure = () => {
      const r = getTargetRect(step.selector);
      setRect(r);
      if (r) {
        const cardW = Math.min(320, window.innerWidth - 24);
        const cardH = 180;
        setCard(popoverPos(r, cardW, cardH, step.side || "bottom"));
      }
    };
    measure();
    raf = requestAnimationFrame(measure);
    timer = window.setTimeout(measure, 320);
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
    };
  }, [active, step, index]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      if (e.key === "Escape") finish();
      if (e.key === "ArrowRight" || e.key === "Enter") {
        if (index >= total - 1) finish();
        else setIndex((i) => i + 1);
      }
      if (e.key === "ArrowLeft" && index > 0) setIndex((i) => i - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, finish, index, total]);

  const pad = 8;
  const highlight = useMemo(() => {
    if (!rect) return null;
    return {
      top: Math.max(0, rect.top - pad),
      left: Math.max(0, rect.left - pad),
      width: rect.width + pad * 2,
      height: rect.height + pad * 2,
    };
  }, [rect]);

  if (!mounted || !active || !step) return null;

  return createPortal(
    <div className="builder-glass-scope fixed inset-0 z-[10040]" role="dialog" aria-modal="true" aria-label="Product tour">
      {/* Soft dim only — page stays readable; glass lives on the card */}
      <div
        className="absolute inset-0 bg-slate-900/25 dark:bg-black/40"
        onClick={finish}
        aria-hidden
      />

      {highlight && (
        <motion.div
          key={`ring-${index}`}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute pointer-events-none rounded-[18px] ring-2 ring-accent/70 dark:ring-accent/50"
          style={{
            top: highlight.top,
            left: highlight.left,
            width: highlight.width,
            height: highlight.height,
            boxShadow:
              "0 0 0 9999px rgba(15, 23, 42, 0.28), 0 0 0 4px rgba(91,110,245,0.22), 0 10px 28px rgba(43,52,99,0.12)",
          }}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.97 }}
          transition={{ duration: 0.2 }}
          className="tour-iphone-glass fixed z-[10041] w-[min(320px,calc(100vw-24px))] rounded-[22px] p-4"
          style={{ top: card.top, left: card.left }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-muted">
                Step {index + 1} of {total}
              </p>
              <h3 className="text-[15px] font-bold text-ink mt-0.5 leading-snug">{step.title}</h3>
            </div>
            <button
              type="button"
              onClick={finish}
              className="w-8 h-8 rounded-[10px] grid place-items-center text-muted hover:text-ink hover:bg-subtle transition-colors shrink-0"
              aria-label="Close tour"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[13px] text-muted leading-relaxed mb-4">{step.body}</p>
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={finish} className={`${dashBtnGhost} !h-9 !min-h-9 !px-3 text-[12px]`}>
              Skip
            </button>
            <div className="flex items-center gap-2">
              {index > 0 && (
                <button
                  type="button"
                  onClick={() => setIndex((i) => i - 1)}
                  className={`${dashBtnSecondary} !h-9 !min-h-9 !px-3 text-[12px]`}
                >
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (index >= total - 1) finish();
                  else setIndex((i) => i + 1);
                }}
                className={`${dashBtnPrimary} !h-9 !min-h-9 !px-3.5 text-[12px]`}
              >
                {index >= total - 1 ? "Done" : "Next"}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>,
    document.body
  );
}

/** Compact “Take a tour” control for page headers. */
export function TourTrigger({ onClick, label = "Tour", className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${dashBtnSecondary} !h-9 !min-h-9 !px-3 text-[12px] ${className}`}
    >
      <CircleHelp className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}

export function hasCompletedTour(id, completedTours) {
  if (Array.isArray(completedTours)) return completedTours.includes(id);
  try {
    return Boolean(localStorage.getItem(storageKey(id)));
  } catch {
    return false;
  }
}
