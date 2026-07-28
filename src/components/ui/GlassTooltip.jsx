"use client";

import { useId, useRef, useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { HelpCircle } from "lucide-react";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

/**
 * Glass-styled tooltip. Wrap any trigger, or use `icon` mode for a help affordance.
 *
 * @param {{ content: React.ReactNode, children?: React.ReactNode, side?: 'top'|'bottom'|'left'|'right', delay?: number, className?: string, icon?: boolean, label?: string }} props
 */
export default function GlassTooltip({
  content,
  children,
  side = "top",
  delay = 180,
  className = "",
  icon = false,
  label = "More info",
}) {
  const tipId = useId();
  const triggerRef = useRef(null);
  const tipRef = useRef(null);
  const timerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, ready: false });

  useEffect(() => {
    setMounted(true);
    return () => clearTimeout(timerRef.current);
  }, []);

  const place = useCallback(() => {
    const el = triggerRef.current;
    const tip = tipRef.current;
    if (!el || !tip) return;
    const r = el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const gap = 10;
    let top = 0;
    let left = 0;
    if (side === "bottom") {
      top = r.bottom + gap;
      left = r.left + r.width / 2 - t.width / 2;
    } else if (side === "left") {
      top = r.top + r.height / 2 - t.height / 2;
      left = r.left - t.width - gap;
    } else if (side === "right") {
      top = r.top + r.height / 2 - t.height / 2;
      left = r.right + gap;
    } else {
      top = r.top - t.height - gap;
      left = r.left + r.width / 2 - t.width / 2;
    }
    setCoords({
      top: clamp(top, 8, window.innerHeight - t.height - 8),
      left: clamp(left, 8, window.innerWidth - t.width - 8),
      ready: true,
    });
  }, [side]);

  useEffect(() => {
    if (!open) return;
    place();
    const onScroll = () => place();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [open, place, content]);

  const show = () => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    clearTimeout(timerRef.current);
    setOpen(false);
    setCoords((c) => ({ ...c, ready: false }));
  };

  const trigger = icon ? (
    <button
      ref={triggerRef}
      type="button"
      className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-muted hover:text-accent hover:bg-white/55 dark:hover:bg-white/[0.08] transition-colors shrink-0 ${className}`}
      aria-label={label}
      aria-describedby={open ? tipId : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      <HelpCircle className="w-3.5 h-3.5" strokeWidth={2.25} />
    </button>
  ) : (
    <span
      ref={triggerRef}
      className={`inline-flex ${className}`}
      aria-describedby={open ? tipId : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocusCapture={show}
      onBlurCapture={hide}
    >
      {children}
    </span>
  );

  return (
    <>
      {trigger}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={tipRef}
                id={tipId}
                role="tooltip"
                initial={{ opacity: 0, y: side === "bottom" ? -4 : 4, scale: 0.97 }}
                animate={{ opacity: coords.ready ? 1 : 0, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.16 }}
                className="builder-glass-scope pointer-events-none fixed z-[10050] max-w-[240px] px-3 py-2 rounded-[14px] tour-iphone-glass text-[12px] font-medium text-ink leading-snug"
                style={{ top: coords.top, left: coords.left }}
              >
                {content}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
