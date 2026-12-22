'use client';

/**
 * Testimonials — glass Content page (list + sticky form).
 */

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquare, Plus, Star } from "lucide-react";
import Link from "next/link";
import { LoadingPage } from "@/components/ui/Loading";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { SavedCover } from "@/components/ui/SavedMedia";
import { useDashboard } from "../../DashboardContext";
import { MessageBanner, SaveBar, inputClass, labelClass } from "../SectionPageLayout";
import { dashBtnPrimary, dashBtnSecondary, dashBtnCardEdit, dashBtnCardRemove } from "@/components/dashboard/ui";
import { validateTestimonial, hasErrors } from "@/lib/validations/frontend";

const CARD_TINTS = [
  { tint: "bg-[#eef0fe] dark:bg-accent/15", ink: "text-[#5b6ef5]" },
  { tint: "bg-[#fff2e4] dark:bg-amber-500/15", ink: "text-[#e08234] dark:text-amber-300" },
  { tint: "bg-[#e6f8f1] dark:bg-emerald-500/15", ink: "text-[#22a37c] dark:text-emerald-300" },
  { tint: "bg-[#f6e6fb] dark:bg-purple-500/15", ink: "text-[#a45fc4] dark:text-purple-300" },
];

const emptyForm = () => ({
  id: null,
  name: "",
  role: "",
  company: "",
  avatar: "",
  message: "",
  rating: 5,
  order: 0,
});

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-danger">{msg}</p>;
}

function Stars({ value, onChange }) {
  const rating = value || 5;
  return (
    <div className="flex items-center gap-2 h-10">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange?.(star)}
          className={`transition-transform hover:scale-110 ${
            star <= rating ? "text-amber-400" : "text-[#c3c8de] dark:text-white/25"
          }`}
        >
          <Star className={`w-6 h-6 ${star <= rating ? "fill-current" : ""}`} />
        </button>
      ))}
    </div>
  );
}

const LOAD_FAILED_MESSAGE = "Couldn't load your testimonials. Reload the page before making changes.";

export default function TestimonialsPage() {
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

  const formErrors = validateTestimonial(form);
  const setF = (field, val) => setForm((f) => ({ ...f, [field]: val }));
  const isEditing = editingId != null;

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    let loaded = false;
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/testimonials`);
      if (res.ok) {
        const data = await res.json();
        setItems(
          (Array.isArray(data.testimonials) ? data.testimonials : []).map((e) => ({
            ...emptyForm(),
            ...e,
            id: e._id || e.id || Date.now() + Math.random(),
            rating: e.rating ?? 5,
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
    if (hasErrors(validateTestimonial(form))) return;
    if (editingId == null) {
      const created = { ...form, id: Date.now() + Math.random() };
      setItems((p) => [...p, created]);
      startEdit(created);
    } else {
      setItems((p) => p.map((x) => (x.id === editingId ? { ...form, id: editingId } : x)));
    }
    setSubmitted(false);
    setMessage({ text: "Testimonial updated in list — click Save all to persist.", type: "success" });
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (loadFailed) {
      setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
      return;
    }
    let nextItems = items;
    if (form.name?.trim() || form.message?.trim()) {
      if (hasErrors(validateTestimonial(form))) {
        setSubmitted(true);
        setMessage({ text: "Fix the form before saving.", type: "error" });
        return;
      }
      nextItems = editingId == null
        ? [...items, { ...form, id: Date.now() + Math.random() }]
        : items.map((x) => (x.id === editingId ? { ...form, id: editingId } : x));
    }

    const invalid = nextItems.find((item) => hasErrors(validateTestimonial(item)));
    if (invalid) {
      setMessage({ text: "Every testimonial needs a name and message.", type: "error" });
      return;
    }

    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/testimonials`, {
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
        setMessage({ text: "Testimonials saved.", type: "success" });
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

  if (loadingPortfolios || loading) return <LoadingPage message="Loading testimonials…" />;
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
                <MessageSquare className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-ink mb-1">No testimonials yet</h4>
              <p className="text-xs text-muted mb-4">Client and colleague reviews that build trust.</p>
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
                        src={entry.avatar}
                        className="w-full h-full object-cover"
                        alt=""
                        fallback={(entry.name || "?").charAt(0).toUpperCase()}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[16px] font-bold text-ink truncate">{entry.name || "Untitled"}</div>
                      <div className="text-[13px] text-muted mt-1 truncate">
                        {[entry.role, entry.company].filter(Boolean).join(" · ") || "No role"}
                      </div>
                      {entry.message && (
                        <div className="text-[12px] text-[#a2a8c6] mt-1.5 line-clamp-2">
                          &ldquo;{entry.message}&rdquo;
                        </div>
                      )}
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
            <Plus className="w-4 h-4" /> Add testimonial
          </button>
        </div>

        <aside className="builder-card p-[22px_24px] sticky top-[22px] flex flex-col gap-3.5 xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto hide-scrollbar">
          <div className="flex items-center">
            <div className="text-[15px] font-bold text-ink flex-1">{isEditing ? "Edit testimonial" : "New testimonial"}</div>
            {isEditing && (
              <button type="button" onClick={startNew} className="text-[12px] font-bold text-accent">New instead</button>
            )}
          </div>

          <ImageUpload
            portfolioId={primaryPortfolio.id}
            value={form.avatar}
            onChange={(url) => setF("avatar", url)}
            kind="testimonial-avatar"
            label="Photo"
            shape="circle"
            hint="A headshot adds credibility — up to 2MB."
            onError={(msg, type) => showToast?.(msg, type)}
          />
          <div>
            <label className={labelClass}>Full name <span className="text-danger">*</span></label>
            <input
              value={form.name}
              onChange={(e) => setF("name", e.target.value)}
              placeholder="e.g. Sarah Johnson"
              className={`${inputClass} ${submitted && formErrors?.name ? "!border-danger" : ""}`}
            />
            {submitted && <FieldError msg={formErrors?.name} />}
          </div>
          <div className="flex gap-2.5">
            <div className="flex-1 min-w-0">
              <label className={labelClass}>Role / Title</label>
              <input value={form.role || ""} onChange={(e) => setF("role", e.target.value)} placeholder="e.g. Product Manager" className={inputClass} />
            </div>
            <div className="flex-1 min-w-0">
              <label className={labelClass}>Company</label>
              <input value={form.company || ""} onChange={(e) => setF("company", e.target.value)} placeholder="e.g. Acme Inc." className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Rating</label>
            <Stars value={form.rating} onChange={(v) => setF("rating", v)} />
          </div>
          <div>
            <label className={labelClass}>Message <span className="text-danger">*</span></label>
            <textarea
              rows={4}
              value={form.message || ""}
              onChange={(e) => setF("message", e.target.value)}
              placeholder="What they said about working with you…"
              className={`${inputClass} !h-auto py-3 resize-vertical ${submitted && formErrors?.message ? "!border-danger" : ""}`}
            />
            {submitted && <FieldError msg={formErrors?.message} />}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={commitForm}
              className={`${dashBtnPrimary} flex-1 !h-[46px] !rounded-[14px] !bg-[#5b6ef5] hover:!bg-[#4f61e8] !shadow-none`}
            >
              {isEditing ? "Update testimonial" : "Add testimonial"}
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
