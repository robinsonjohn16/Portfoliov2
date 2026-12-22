'use client';

import { useEffect, useRef } from "react";
import { suggestIconForLabel } from "@/lib/icon-suggest";

/**
 * Auto-suggest an icon when `label` changes, unless the user manually picked one.
 */
export function useAutoIcon({ label, iconManual, onSuggest, enabled = true }) {
  const lastLabelRef = useRef("");

  useEffect(() => {
    if (!enabled || iconManual) return;

    const trimmed = String(label || "").trim();
    if (!trimmed || trimmed === lastLabelRef.current) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      const suggested = await suggestIconForLabel(trimmed);
      // Label changed while looking up — onSuggest would write over newer typing
      if (cancelled) return;
      if (suggested) {
        lastLabelRef.current = trimmed;
        onSuggest(suggested);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [label, iconManual, onSuggest, enabled]);
}
