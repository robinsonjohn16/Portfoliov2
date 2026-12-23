'use client';

import { useState } from "react";
import { Send, CheckCircle2, AlertTriangle, Paperclip, X } from "lucide-react";

const FIELD_INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-black/20 text-slate-900 dark:text-white text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-violet-400 transition";

function FieldInput({ field, value, onChange, error }) {
  const baseProps = {
    id: field.id,
    name: field.id,
    required: field.required,
    className: `${FIELD_INPUT_CLASS} ${error ? "border-rose-400 dark:border-rose-500/50 focus:ring-rose-400/30" : ""}`,
    placeholder: field.placeholder || "",
  };

  if (field.type === "textarea") {
    return (
      <textarea
        {...baseProps}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        className={`${baseProps.className} resize-y`}
      />
    );
  }

  if (field.type === "select") {
    return (
      <select
        {...baseProps}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={`${baseProps.className} appearance-none`}
      >
        <option value="">Select an option…</option>
        {(field.options ?? []).map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    );
  }

  if (field.type === "radio") {
    return (
      <div className="space-y-2 pt-1">
        {(field.options ?? []).map((opt) => (
          <label key={opt} className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="radio"
              name={field.id}
              value={opt}
              checked={value === opt}
              onChange={() => onChange(opt)}
              className="accent-violet-500"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">{opt}</span>
          </label>
        ))}
      </div>
    );
  }

  if (field.type === "checkbox") {
    const selected = Array.isArray(value) ? value : [];
    const toggle = (opt) => {
      if (selected.includes(opt)) onChange(selected.filter((v) => v !== opt));
      else onChange([...selected, opt]);
    };
    return (
      <div className="space-y-2 pt-1">
        {(field.options ?? []).map((opt) => (
          <label key={opt} className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={selected.includes(opt)}
              onChange={() => toggle(opt)}
              className="accent-violet-500 w-4 h-4"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">{opt}</span>
          </label>
        ))}
      </div>
    );
  }

  if (field.type === "file") {
    const files = Array.isArray(value) ? value : [];
    const handleFiles = (e) => {
      const newFiles = Array.from(e.target.files ?? []);
      onChange([...files, ...newFiles]);
      e.target.value = "";
    };
    const remove = (idx) => onChange(files.filter((_, i) => i !== idx));

    return (
      <div className="space-y-2">
        <label className="flex items-center gap-2 cursor-pointer px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-white/[0.15] bg-slate-50 dark:bg-white/[0.03] hover:border-violet-400 dark:hover:border-violet-500/50 transition-colors text-sm text-slate-500 dark:text-slate-400">
          <Paperclip className="w-4 h-4 text-violet-500 shrink-0" />
          <span>Attach files</span>
          <input type="file" multiple className="hidden" onChange={handleFiles} />
        </label>
        {files.length > 0 && (
          <div className="space-y-1.5">
            {files.map((f, i) => (
              <div key={i} className="flex items-center gap-2 text-[12px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.05] rounded-lg px-3 py-1.5">
                <Paperclip className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="flex-1 truncate">{f.name}</span>
                <span className="text-slate-400 shrink-0">{(f.size / 1024).toFixed(1)} KB</span>
                <button type="button" onClick={() => remove(i)} className="text-slate-400 hover:text-rose-500 transition-colors">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // text, email, phone, number, date, time, url
  return (
    <input
      {...baseProps}
      type={field.type}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export default function ContactFormRenderer({portfolioId, contactForm, submitLabel = "" }) {
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [storageLimitReached, setStorageLimitReached] = useState(false);

  if (!contactForm?.isEnabled || !contactForm?.fields?.length) return null;

  const setValue = (fieldId, val) => {
    setValues((prev) => ({ ...prev, [fieldId]: val }));
    if (errors[fieldId]) setErrors((prev) => ({ ...prev, [fieldId]: null }));
  };

  const validate = () => {
    const errs = {};
    for (const field of contactForm.fields) {
      const val = values[field.id];
      if (field.required) {
        if (val === undefined || val === null || val === "") errs[field.id] = "This field is required.";
        if (Array.isArray(val) && val.length === 0) errs[field.id] = "This field is required.";
      }
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);

    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      for (const field of contactForm.fields) {
        const val = values[field.id];
        if (field.type === "file" && Array.isArray(val)) {
          for (const file of val) fd.append(field.id, file);
        } else if (val !== undefined && val !== null) {
          fd.append(field.id, Array.isArray(val) ? JSON.stringify(val) : String(val));
        }
      }

      const res = await fetch(`/api/portfolios/${portfolioId}/contact-form/submissions`, {
        method: "POST",
        body: fd,
      });

      const data = await res.json();

      if (res.status === 402 && data.error === "storage_limit_reached") {
        setStorageLimitReached(true);
        return;
      }

      if (!res.ok) {
        setServerError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setSubmitted(true);
      window.dispatchEvent(
        new CustomEvent("portfolio:analytics", {
          detail: { event: "form_submit", label: "Contact form" },
        })
      );
    } catch {
      setServerError("Network error. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  };

  if (storageLimitReached) {
    return (
      <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-6 flex flex-col items-center text-center gap-3">
        <AlertTriangle className="w-8 h-8 text-amber-500" />
        <p className="font-semibold text-slate-800 dark:text-white">Form Temporarily Unavailable</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          This portfolio has reached its file storage limit. The owner needs to upgrade their plan to continue receiving submissions.
        </p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-8 flex flex-col items-center text-center gap-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        <p className="font-semibold text-slate-800 dark:text-white text-lg">Message Sent!</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">Thanks for reaching out. You&apos;ll hear back soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {contactForm.fields.map((field) => (
        <div key={field.id}>
          <label htmlFor={field.id} className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            {field.label}
            {field.required && <span className="text-rose-500 ml-0.5">*</span>}
          </label>
          <FieldInput
            field={field}
            value={values[field.id]}
            onChange={(val) => setValue(field.id, val)}
            error={errors[field.id]}
          />
          {errors[field.id] && (
            <p className="mt-1 text-[11px] text-rose-500">{errors[field.id]}</p>
          )}
        </div>
      ))}

      {serverError && (
        <p className="text-[12px] text-rose-500 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />{serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitLabel ? null : <Send className="w-4 h-4" />}
        {submitting ? "Sending…" : submitLabel || "Send Message"}
      </button>
    </form>
  );
}
