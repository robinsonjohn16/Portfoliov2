"use client";

import { useMemo } from "react";
import { normalizeTemplateCustomizationFields } from "@/lib/template-customization";
import { dashInput, dashLabel } from "@/components/dashboard/ui";

function groupFields(fields) {
  return fields.reduce((groups, field) => {
    const group = field.group || "Theme";
    if (!groups[group]) groups[group] = [];
    groups[group].push(field);
    return groups;
  }, {});
}

function toPickerHex(value) {
  const raw = String(value || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
    const [, r, g, b] = raw;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return "#000000";
}

function FieldControl({ field, value, onChange, inputClassName = "" }) {
  const commonInputClassName = inputClassName || dashInput;
  const stringValue = value ?? field.defaultValue ?? "";

  if (field.type === "color") {
    const pickerHex = toPickerHex(stringValue || field.defaultValue);
    return (
      <div className="flex min-w-0 items-center gap-2.5">
        <label
          className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-[11px] border border-black/10 shadow-sm ring-1 ring-black/5 dark:border-white/20"
          title={field.label || "Pick color"}
        >
          <span
            className="absolute inset-0"
            style={{ backgroundColor: pickerHex }}
            aria-hidden
          />
          <input
            type="color"
            value={pickerHex}
            onChange={(event) => onChange(field.key, event.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label={field.label || "Pick color"}
          />
        </label>
        <input
          type="text"
          value={stringValue}
          onChange={(event) => onChange(field.key, event.target.value)}
          placeholder={field.placeholder || "#000000"}
          className={`${commonInputClassName} min-w-0 flex-1 font-mono text-[12.5px] tracking-wide`}
        />
      </div>
    );
  }

  if (field.type === "boolean") {
    const on = Boolean(value);
    return (
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={field.label || "Toggle"}
        onClick={() => onChange(field.key, !on)}
        className={`builder-switch shrink-0 ${on ? "is-on" : ""}`}
      />
    );
  }

  if (field.type === "select" && field.options.length) {
    return (
      <select
        value={stringValue}
        onChange={(event) => onChange(field.key, event.target.value)}
        className={commonInputClassName}
      >
        {field.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === "range" || (field.min != null && field.max != null && field.type === "number" && field.step)) {
    const min = Number(field.min ?? 0);
    const max = Number(field.max ?? 100);
    const num = Number(stringValue || field.defaultValue || min);
    const progress = max === min ? 0 : ((num - min) / (max - min)) * 100;
    return (
      <div className="space-y-2">
        <input
          type="range"
          min={min}
          max={max}
          step={field.step ?? 1}
          value={num}
          onChange={(event) => onChange(field.key, Number(event.target.value))}
          className="builder-range w-full"
          style={{ "--range-progress": `${progress}%` }}
        />
      </div>
    );
  }

  return (
    <input
      type={field.type === "url" ? "url" : field.type === "number" ? "number" : "text"}
      value={stringValue}
      onChange={(event) =>
        onChange(field.key, field.type === "number" ? event.target.valueAsNumber : event.target.value)
      }
      placeholder={field.placeholder || ""}
      min={field.min}
      max={field.max}
      step={field.step}
      className={commonInputClassName}
    />
  );
}

export default function TemplateCustomizationFields({
  fields,
  values,
  onChange,
  title = "Customization",
  description = "",
  containerClassName = "",
  inputClassName = "",
  /** 1 = always stacked (side panels). 2 = responsive 2-col on wide viewports. */
  columns = 2,
}) {
  const normalizedFields = useMemo(
    () =>
      normalizeTemplateCustomizationFields(fields, {}, {
        inferMissingFromDefaults: false,
      }),
    [fields]
  );

  const groupedFields = useMemo(
    () => groupFields(normalizedFields),
    [normalizedFields]
  );

  const gridClass =
    columns === 1
      ? "grid grid-cols-1 gap-3.5"
      : "grid grid-cols-1 md:grid-cols-2 gap-4";

  return (
    <div className={containerClassName}>
      {title ? (
        <h3 className="text-[15px] font-bold text-ink mb-1">{title}</h3>
      ) : null}
      {description ? (
        <p className="text-[13px] text-muted mb-4">{description}</p>
      ) : null}

      <div className="space-y-5">
        {Object.entries(groupedFields).map(([group, groupItems]) => (
          <div key={group} className="space-y-3">
            <h4 className={dashLabel}>{group}</h4>
            <div className={gridClass}>
              {groupItems.map((field) => (
                <div
                  key={field.key}
                  className={
                    field.type === "boolean"
                      ? "builder-well !rounded-[14px] px-3.5 py-3 flex items-center justify-between gap-3 min-w-0"
                      : "space-y-1.5 min-w-0"
                  }
                >
                  <div className="min-w-0 flex-1">
                    <label
                      className={
                        field.type === "boolean"
                          ? "block text-[13px] font-medium text-ink leading-snug"
                          : dashLabel
                      }
                      title={field.label}
                    >
                      {field.label}
                    </label>
                    {field.description ? (
                      <p className="text-[11.5px] text-muted mt-0.5 leading-relaxed">{field.description}</p>
                    ) : null}
                  </div>
                  <FieldControl
                    field={field}
                    value={values?.[field.key]}
                    onChange={onChange}
                    inputClassName={inputClassName}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
