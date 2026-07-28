"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

/**
 * Glass select — native <select> option popups can't be themed (OS paints them white).
 */
export default function MkGlassSelect({
  id,
  name,
  value,
  options,
  onChange,
  required = false,
  "aria-label": ariaLabel,
}) {
  const autoId = useId();
  const fieldId = id || autoId;
  const listId = `${fieldId}-list`;
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() =>
    Math.max(0, options.indexOf(value))
  );

  useEffect(() => {
    if (!open) return;
    setActive(Math.max(0, options.indexOf(value)));

    const onDoc = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, options, value]);

  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  const pick = (next) => {
    onChange?.({ target: { name, value: next } });
    setOpen(false);
  };

  const onTriggerKey = (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen(true);
    }
  };

  const onListKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(options.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(options[active]);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(options.length - 1);
    }
  };

  return (
    <div className={`mk-select${open ? " is-open" : ""}`} ref={rootRef}>
      {/* Keep native value for form submit / required */}
      <input type="hidden" name={name} value={value} required={required} />
      <button
        type="button"
        id={fieldId}
        className="mk-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onTriggerKey}
      >
        <span>{value}</span>
        <ChevronDown size={15} strokeWidth={2.25} aria-hidden="true" />
      </button>
      {open ? (
        <ul
          id={listId}
          className="mk-select-menu"
          role="listbox"
          tabIndex={-1}
          aria-activedescendant={`${fieldId}-opt-${active}`}
          onKeyDown={onListKey}
          ref={listRef}
        >
          {options.map((opt, i) => {
            const selected = opt === value;
            return (
              <li
                key={opt}
                id={`${fieldId}-opt-${i}`}
                role="option"
                aria-selected={selected}
                className={`mk-select-option${selected ? " is-selected" : ""}${i === active ? " is-active" : ""}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(opt)}
              >
                <span>{opt}</span>
                {selected ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
