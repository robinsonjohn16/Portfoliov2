'use client';

import { IconPicker } from "@/components/ui/IconPicker";
import { useAutoIcon } from "@/hooks/useAutoIcon";

/**
 * Icon picker with optional auto-suggest from a text label (company name, skill, etc.).
 */
export function AutoIconField({
  label = "Icon",
  value = "",
  iconManual = false,
  suggestFrom = "",
  onChange,
  hint = "Auto-matched from name — pick to override.",
  preset = "general",
}) {
  useAutoIcon({
    label: suggestFrom,
    iconManual,
    onSuggest: (icon) => onChange?.({ icon, iconManual: false }),
    enabled: Boolean(suggestFrom?.trim()),
  });

  return (
    <div>
      <IconPicker
        label={label}
        preset={preset}
        value={value || ""}
        onChange={(icon, meta) =>
          onChange?.({ icon, iconManual: meta?.manual ? true : !!icon })
        }
      />
      {hint && (
        <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500 leading-snug">{hint}</p>
      )}
    </div>
  );
}
