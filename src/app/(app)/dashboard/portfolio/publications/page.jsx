'use client';

/**
 * Publications — glass Content page (list + sticky form).
 */

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Globe, Plus } from "lucide-react";
import Link from "next/link";
import { LoadingPage } from "@/components/ui/Loading";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { SavedCover } from "@/components/ui/SavedMedia";
import { useDashboard } from "../../DashboardContext";
import { MessageBanner, SaveBar, inputClass, labelClass } from "../SectionPageLayout";
import { dashBtnPrimary, dashBtnSecondary, dashBtnCardEdit, dashBtnCardRemove } from "@/components/dashboard/ui";
import { validatePublication, hasErrors } from "@/lib/validations/frontend";

const CARD_TINTS = [
  { tint: "bg-[#eef0fe] dark:bg-accent/15", ink: "text-[#5b6ef5]" },
  { tint: "bg-[#fff2e4] dark:bg-amber-500/15", ink: "text-[#e08234] dark:text-amber-300" },
  { tint: "bg-[#e6f8f1] dark:bg-emerald-500/15", ink: "text-[#22a37c] dark:text-emerald-300" },
  { tint: "bg-[#f6e6fb] dark:bg-purple-500/15", ink: "text-[#a45fc4] dark:text-purple-300" },
];

const emptyForm = () => ({
  id: null,
  title: "",
  publisher: "",
  author: "",
  url: "",
  date: "",
  description: "",
  thumbnail: "",
  order: 0,
});

function abbr(title) {
  const words = (title || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-danger">{msg}</p>;
}

const LOAD_FAILED_MESSAGE = "Couldn't load your publications. Reload the page before making changes.";

export default function PublicationsPage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());

  const formErrors = validatePublication(form);
  const setF = (field, val) => setForm((f) => ({ ...f, [field]: val }));
  const isEditing = editingId != null;

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    let loaded = false;
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/publications`);
      if (res.ok) {
        const data = await res.json();
        setItems(
          (Array.isArray(data.publications) ? data.publications : []).map((e) => ({
            ...emptyForm(),
            ...e,
            id: e._id || e.id || Date.now() + Math.random(),
          }))
        );
        loaded = true;
      }
    } catch (_) {}
    // Saving replaces the whole section, so an empty list from a failed load must not be saved
    setLoadFailed(!loaded);
    if (!loaded) setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const startNew = () => {
    setEditingId(null);
    setForm(emptyForm());
    setSubmitted(false);
  };

  const startEdit = (entry) => {
    setEditingId(entry.id);
    setForm({ ...emptyForm(), ...entry });
    setSubmitted(false);
  };

  const commitForm = () => {
    setSubmitted(true);
    if (hasErrors(validatePublication(form))) return;
    if (editingId == null) {
      const created = { ...form, id: Date.now() + Math.random() };
      setItems((p) => [...p, created]);
      startEdit(created);
    } else {
      setItems((p) => p.map((x) => (x.id === editingId ? { ...form, id: editingId } : x)));
    }
    setSubmitted(false);
    setMessage({ text: "Publication updated in list — click Save all to persist.", type: "success" });
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (loadFailed) {
      setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
      return;
    }
    let nextItems = items;
    if (form.title?.trim()) {
      if (hasErrors(validatePublication(form))) {
        setSubmitted(true);
        setMessage({ text: "Fix the form before saving.", type: "error" });
        return;
      }
      nextItems = editingId == null
        ? [...items, { ...form, id: Date.now() + Math.random() }]
        : items.map((x) => (x.id === editingId ? { ...form, id: editingId } : x));
    }

    const invalid = nextItems.find((item) => hasErrors(validatePublication(item)));
    if (invalid) {
      setMessage({ text: "Every publication needs a title.", type: "error" });
      return;
    }

    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/publications`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          nextItems.map(({ id: _i, ...rest }, index) => ({
            ...rest,
            order: rest.order ?? index,
          }))
        ),
      });
      const data = await res.json();
      if (data?.success) {
        setItems(nextItems);
        setMessage({ text: "Publications saved.", type: "success" });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        startNew();
      } else {
        setMessage({ text: data?.error || "Save failed.", type: "error" });
      }
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading publications…" />;
  if (!primaryPortfolio) {
    return (
      <div className="builder-card p-10 text-center">
        <h2 className="text-xl font-bold text-ink mb-2">No portfolio yet</h2>
        <Link href="/" className={`${dashBtnPrimary} mt-4 inline-flex`}>Create Portfolio</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_330px] gap-5 items-start">
        <div className="flex flex-col gap-[18px]">
          {items.length === 0 ? (
            <div className="builder-card flex flex-col items-center justify-center py-16 text-center px-6">
              <div className="w-12 h-12 rounded-[16px] bg-accent-soft flex items-center justify-center text-accent mb-4">
                <BookOpen className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-ink mb-1">No publications yet</h4>
              <p className="text-xs text-muted mb-4">Articles, papers, and written work.</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {items.map((entry, index) => {
                const tint = CARD_TINTS[index % CARD_TINTS.length];
                const selected = editingId === entry.id;
                return (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className={`builder-card !rounded-[22px] p-[22px_24px] flex gap-[18px] items-start border-2 transition-colors ${
                      selected ? "!border-accent" : "!border-transparent dark:!border-white/10"
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-2xl ${tint.tint} grid place-items-center text-[12px] font-bold ${tint.ink} shrink-0 overflow-hidden`}>
                      <SavedCover
                        src={entry.thumbnail}
                        className="w-full h-full object-cover"
                        alt=""
                        fallback={abbr(entry.title)}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[16px] font-bold text-ink truncate">{entry.title || "Untitled publication"}</div>
                      <div className="text-[13px] text-muted mt-1 truncate">{entry.publisher || entry.author || "No publisher"}</div>
                      {entry.date && <div className="text-[12px] text-[#a2a8c6] mt-1.5">{entry.date}</div>}
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <button type="button" onClick={() => startEdit(entry)} className={dashBtnCardEdit}>
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setItems((p) => p.filter((x) => x.id !== entry.id));
                          if (editingId === entry.id) startNew();
                        }}
                        className={dashBtnCardRemove}
                      >
                        Remove
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
          <button
            type="button"
            onClick={startNew}
            className="w-full flex items-center justify-center gap-2 h-11 rounded-[14px] border-2 border-dashed border-border dark:border-white/[0.09] text-[13px] font-medium text-muted hover:border-accent hover:text-accent transition-all"
          >
            <Plus className="w-4 h-4" /> Add publication
          </button>
        </div>

        <aside className="builder-card p-[22px_24px] sticky top-[22px] flex flex-col gap-3.5 xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto hide-scrollbar">
          <div className="flex items-center">
            <div className="text-[15px] font-bold text-ink flex-1">{isEditing ? "Edit publication" : "New publication"}</div>
            {isEditing && (
              <button type="button" onClick={startNew} className="text-[12px] font-bold text-accent">New instead</button>
            )}
          </div>

          <ImageUpload
            portfolioId={primaryPortfolio.id}
            value={form.thumbnail}
            onChange={(url) => setF("thumbnail", url)}
            kind="image"
            label="Cover image"
            hint="Optional thumbnail — up to 2MB."
            onError={(msg, type) => showToast?.(msg, type)}
          />
          <div>
            <label className={labelClass}>Title <span className="text-danger">*</span></label>
            <input
              value={form.title}
              onChange={(e) => setF("title", e.target.value)}
              placeholder="Article or paper title"
              className={`${inputClass} ${submitted && formErrors?.title ? "!border-danger" : ""}`}
            />
            {submitted && <FieldError msg={formErrors?.title} />}
          </div>
          <div>
            <label className={labelClass}>Publisher / Journal</label>
            <input value={form.publisher || ""} onChange={(e) => setF("publisher", e.target.value)} placeholder="e.g. Medium, IEEE" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Author(s)</label>
            <input value={form.author || ""} onChange={(e) => setF("author", e.target.value)} placeholder="Your name or co-authors" className={inputClass} />
          </div>
          <div>
            <label className={`${labelClass} flex items-center gap-1.5`}>
              <Globe className="w-3.5 h-3.5" /> URL
            </label>
            <input value={form.url || ""} onChange={(e) => setF("url", e.target.value)} placeholder="https://…" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Date published</label>
            <MonthPicker value={form.date || ""} onChange={(v) => setF("date", v)} placeholder="Select date" />
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea
              rows={3}
              value={form.description || ""}
              onChange={(e) => setF("description", e.target.value)}
              placeholder="Brief summary…"
              className={`${inputClass} !h-auto py-3 resize-vertical`}
            />
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={commitForm}
              className={`${dashBtnPrimary} flex-1 !h-[46px] !rounded-[14px] !bg-[#5b6ef5] hover:!bg-[#4f61e8] !shadow-none`}
            >
              {isEditing ? "Update publication" : "Add publication"}
            </button>
            {isEditing && (
              <button type="button" onClick={startNew} className={`${dashBtnSecondary} !h-[46px] !px-[18px] !rounded-[14px]`}>
                Cancel
              </button>
            )}
          </div>
        </aside>
      </div>

      {message.text && <MessageBanner text={message.text} type={message.type} />}
      <SaveBar saving={saving} saved={saved} saveLabel="Save all" />
    </form>
  );
}
