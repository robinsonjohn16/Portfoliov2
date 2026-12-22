'use client';

/**
 * Credentials — glass Content page for certifications + achievements.
 * Publications and testimonials live on their own Content pages.
 */

import { Suspense, useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Award, Trophy, Globe, Plus } from "lucide-react";
import Link from "next/link";
import { LoadingPage } from "@/components/ui/Loading";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { SavedCover } from "@/components/ui/SavedMedia";
import { useDashboard } from "../../DashboardContext";
import { MessageBanner, SaveBar, inputClass, labelClass } from "../SectionPageLayout";
import { dashBtnPrimary, dashBtnSecondary, dashBtnCardEdit, dashBtnCardRemove } from "@/components/dashboard/ui";
import {
  validateCertification,
  validateAchievement,
  hasErrors,
} from "@/lib/validations/frontend";

const CARD_TINTS = [
  { tint: "bg-[#eef0fe] dark:bg-accent/15", ink: "text-[#5b6ef5]" },
  { tint: "bg-[#fff2e4] dark:bg-amber-500/15", ink: "text-[#e08234] dark:text-amber-300" },
  { tint: "bg-[#e6f8f1] dark:bg-emerald-500/15", ink: "text-[#22a37c] dark:text-emerald-300" },
  { tint: "bg-[#f6e6fb] dark:bg-purple-500/15", ink: "text-[#a45fc4] dark:text-purple-300" },
];

const emptyCert = () => ({
  id: null, title: "", issuer: "", logo: "", credentialUrl: "",
  issueDate: "", expiryDate: "", order: 0,
});
const emptyAch = () => ({
  id: null, title: "", organization: "", date: "", description: "", order: 0,
});

function emptyForKind(kind) {
  return kind === "ach" ? emptyAch() : emptyCert();
}

function validateKind(kind, form) {
  if (kind === "ach") return validateAchievement(form);
  const e = validateCertification(form);
  if (!form.issuer?.trim()) e.issuer = "Issuer is required";
  return e;
}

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

function ListCard({ selected, tint, media, title, subtitle, meta, onEdit, onRemove }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className={`builder-card !rounded-[22px] p-[22px_24px] flex gap-[18px] items-start border-2 transition-colors ${
        selected ? "!border-accent" : "!border-transparent dark:!border-white/10"
      }`}
    >
      <div className={`w-12 h-12 rounded-2xl ${tint.tint} grid place-items-center text-[12px] font-bold ${tint.ink} shrink-0 overflow-hidden`}>
        {media}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[16px] font-bold text-ink truncate">{title}</div>
        {subtitle && <div className="text-[13px] text-muted mt-1 truncate">{subtitle}</div>}
        {meta && <div className="text-[12px] text-[#a2a8c6] mt-1.5">{meta}</div>}
      </div>
      <div className="flex flex-col gap-2 shrink-0">
        <button type="button" onClick={onEdit} className={dashBtnCardEdit}>
          Edit
        </button>
        <button type="button" onClick={onRemove} className={dashBtnCardRemove}>
          Remove
        </button>
      </div>
    </motion.div>
  );
}

function DashedAdd({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-center gap-2 h-11 rounded-[14px] border-2 border-dashed border-border dark:border-white/[0.09] text-[13px] font-medium text-muted hover:border-accent hover:text-accent transition-all"
    >
      <Plus className="w-4 h-4" /> {label}
    </button>
  );
}

const LOAD_FAILED_MESSAGE = "Couldn't load your credentials. Reload the page before making changes.";

function CredentialsInner() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Old combined-page deep links → dedicated pages
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "publications") router.replace("/dashboard/portfolio/publications");
    else if (tab === "testimonials") router.replace("/dashboard/portfolio/testimonials");
  }, [searchParams, router]);

  const [certs, setCerts] = useState([]);
  const [achs, setAchs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);
  const [editKind, setEditKind] = useState("cert");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyCert());

  const formErrors = validateKind(editKind, form);
  const setF = (field, val) => setForm((f) => ({ ...f, [field]: val }));
  const isEditing = editingId != null;

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    const id = primaryPortfolio.id;
    let loaded = false;
    try {
      const [cRes, aRes] = await Promise.all([
        fetch(`/api/portfolios/${id}/sections/certifications`),
        fetch(`/api/portfolios/${id}/sections/achievements`),
      ]);
      if (cRes.ok) {
        const data = await cRes.json();
        setCerts((Array.isArray(data.certifications) ? data.certifications : []).map((e) => ({
          ...emptyCert(), ...e, id: e._id || e.id || Date.now() + Math.random(),
        })));
      }
      if (aRes.ok) {
        const data = await aRes.json();
        setAchs((Array.isArray(data.achievements) ? data.achievements : []).map((e) => ({
          ...emptyAch(), ...e, id: e._id || e.id || Date.now() + Math.random(),
        })));
      }
      loaded = cRes.ok && aRes.ok;
    } catch (_) {}
    // Saving replaces the whole section, so an empty list from a failed load must not be saved
    setLoadFailed(!loaded);
    if (!loaded) setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const startNew = (kind = "cert") => {
    setEditKind(kind);
    setEditingId(null);
    setForm(emptyForKind(kind));
    setSubmitted(false);
  };

  const startEdit = (kind, entry) => {
    setEditKind(kind);
    setEditingId(entry.id);
    setForm({ ...emptyForKind(kind), ...entry });
    setSubmitted(false);
  };

  const removeEntry = (kind, id) => {
    if (kind === "cert") setCerts((p) => p.filter((x) => x.id !== id));
    else setAchs((p) => p.filter((x) => x.id !== id));
    if (editingId === id && editKind === kind) startNew(kind);
  };

  const commitForm = () => {
    setSubmitted(true);
    if (hasErrors(validateKind(editKind, form))) return;
    const created = editingId == null
      ? { ...form, id: Date.now() + Math.random() }
      : { ...form, id: editingId };

    if (editKind === "cert") {
      setCerts((p) => (editingId == null ? [...p, created] : p.map((x) => (x.id === editingId ? created : x))));
    } else {
      setAchs((p) => (editingId == null ? [...p, created] : p.map((x) => (x.id === editingId ? created : x))));
    }

    if (editingId == null) startEdit(editKind, created);
    setSubmitted(false);
    setMessage({ text: "Updated in list — click Save all to persist.", type: "success" });
  };

  const applyOpenForm = () => {
    if (!form.title?.trim()) return { certs, achs };
    if (hasErrors(validateKind(editKind, form))) {
      setSubmitted(true);
      setMessage({ text: "Fix the form before saving.", type: "error" });
      return null;
    }
    const created = editingId == null
      ? { ...form, id: Date.now() + Math.random() }
      : { ...form, id: editingId };
    const next = {
      certs: editKind === "cert"
        ? (editingId == null ? [...certs, created] : certs.map((x) => (x.id === editingId ? created : x)))
        : certs,
      achs: editKind === "ach"
        ? (editingId == null ? [...achs, created] : achs.map((x) => (x.id === editingId ? created : x)))
        : achs,
    };
    return next;
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (loadFailed) {
      setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
      return;
    }
    const next = applyOpenForm();
    if (!next) return;

    if (next.certs.find((item) => hasErrors(validateKind("cert", item)))) {
      setMessage({ text: "Every certification needs a title and issuer.", type: "error" });
      return;
    }
    if (next.achs.find((item) => hasErrors(validateAchievement(item)))) {
      setMessage({ text: "Every achievement needs a title.", type: "error" });
      return;
    }

    setSaving(true);
    setMessage({ text: "", type: "" });
    const id = primaryPortfolio.id;
    const strip = (list) => list.map(({ id: _i, ...rest }, index) => ({
      ...rest,
      order: rest.order ?? index,
    }));

    try {
      const results = await Promise.all([
        fetch(`/api/portfolios/${id}/sections/certifications`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(strip(next.certs)),
        }),
        fetch(`/api/portfolios/${id}/sections/achievements`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(strip(next.achs)),
        }),
      ]);
      const payloads = await Promise.all(results.map((r) => r.json()));
      if (payloads.every((d) => d?.success)) {
        setCerts(next.certs);
        setAchs(next.achs);
        setMessage({ text: "Credentials saved.", type: "success" });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        startNew();
      } else {
        setMessage({
          text: payloads.find((d) => !d?.success)?.error || "Save failed.",
          type: "error",
        });
      }
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading credentials…" />;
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
          <h3 className="text-[14px] font-bold text-ink px-0.5">Certifications</h3>
          {certs.length === 0 ? (
            <div className="builder-card flex flex-col items-center justify-center py-12 text-center px-6">
              <div className="w-12 h-12 rounded-[16px] bg-accent-soft flex items-center justify-center text-accent mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-ink mb-1">No certifications yet</h4>
              <p className="text-xs text-muted mb-4">Use the form to add a license or certificate.</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {certs.map((entry, index) => {
                const tint = CARD_TINTS[index % CARD_TINTS.length];
                return (
                  <ListCard
                    key={entry.id}
                    selected={editKind === "cert" && editingId === entry.id}
                    tint={tint}
                    media={
                      entry.logo ? (
                        <SavedCover src={entry.logo} className="w-full h-full object-cover" alt="" />
                      ) : (
                        abbr(entry.title)
                      )
                    }
                    title={entry.title || "Untitled certification"}
                    subtitle={entry.issuer || "No issuer"}
                    meta={[entry.issueDate && `Issued ${entry.issueDate}`, entry.expiryDate && `Expires ${entry.expiryDate}`]
                      .filter(Boolean).join(" · ") || null}
                    onEdit={() => startEdit("cert", entry)}
                    onRemove={() => removeEntry("cert", entry.id)}
                  />
                );
              })}
            </AnimatePresence>
          )}
          <DashedAdd label="Add certification" onClick={() => startNew("cert")} />

          <h3 className="text-[14px] font-bold text-ink px-0.5 pt-2">Achievements</h3>
          {achs.length === 0 ? (
            <div className="builder-card flex flex-col items-center justify-center py-12 text-center px-6">
              <div className="w-12 h-12 rounded-[16px] bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-500 mb-4">
                <Trophy className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-ink mb-1">No achievements yet</h4>
              <p className="text-xs text-muted mb-4">Awards and recognitions show alongside credentials.</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {achs.map((entry, index) => {
                const tint = CARD_TINTS[(index + 1) % CARD_TINTS.length];
                return (
                  <ListCard
                    key={entry.id}
                    selected={editKind === "ach" && editingId === entry.id}
                    tint={tint}
                    media={abbr(entry.title)}
                    title={entry.title || "Untitled achievement"}
                    subtitle={entry.organization || "No organization"}
                    meta={entry.date || null}
                    onEdit={() => startEdit("ach", entry)}
                    onRemove={() => removeEntry("ach", entry.id)}
                  />
                );
              })}
            </AnimatePresence>
          )}
          <DashedAdd label="Add achievement" onClick={() => startNew("ach")} />
        </div>

        <aside className="builder-card p-[22px_24px] sticky top-[22px] flex flex-col gap-3.5 xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto hide-scrollbar">
          <div className="flex items-center">
            <div className="text-[15px] font-bold text-ink flex-1">
              {editKind === "cert"
                ? (isEditing ? "Edit certification" : "New certification")
                : (isEditing ? "Edit achievement" : "New achievement")}
            </div>
            {isEditing && (
              <button type="button" onClick={() => startNew(editKind)} className="text-[12px] font-bold text-accent">
                New instead
              </button>
            )}
          </div>

          {editKind === "cert" && (
            <>
              <ImageUpload
                portfolioId={primaryPortfolio.id}
                value={form.logo}
                onChange={(url) => setF("logo", url)}
                kind="certification-logo"
                label="Issuer Logo"
                hint="PNG, JPG, or SVG — up to 2MB."
                autoLookupFrom={form.issuer}
                onError={(msg, type) => showToast?.(msg, type)}
              />
              <div>
                <label className={labelClass}>Certificate title <span className="text-danger">*</span></label>
                <input
                  value={form.title}
                  onChange={(e) => setF("title", e.target.value)}
                  placeholder="e.g. AWS Solutions Architect"
                  className={`${inputClass} ${submitted && formErrors?.title ? "!border-danger" : ""}`}
                />
                {submitted && <FieldError msg={formErrors?.title} />}
              </div>
              <div>
                <label className={labelClass}>Issuing organization <span className="text-danger">*</span></label>
                <input
                  value={form.issuer || ""}
                  onChange={(e) => setF("issuer", e.target.value)}
                  placeholder="e.g. Amazon Web Services"
                  className={`${inputClass} ${submitted && formErrors?.issuer ? "!border-danger" : ""}`}
                />
                {submitted && <FieldError msg={formErrors?.issuer} />}
              </div>
              <div>
                <label className={`${labelClass} flex items-center gap-1.5`}>
                  <Globe className="w-3.5 h-3.5" /> Credential URL
                </label>
                <input
                  value={form.credentialUrl || ""}
                  onChange={(e) => setF("credentialUrl", e.target.value)}
                  placeholder="https://verify.example.com/cert"
                  className={inputClass}
                />
              </div>
              <div className="flex gap-2.5">
                <div className="flex-1 min-w-0">
                  <label className={labelClass}>Issue date</label>
                  <MonthPicker value={form.issueDate || ""} onChange={(v) => setF("issueDate", v)} placeholder="Select date" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className={labelClass}>Expiry</label>
                  <MonthPicker value={form.expiryDate || ""} onChange={(v) => setF("expiryDate", v)} placeholder="No expiry" />
                </div>
              </div>
            </>
          )}

          {editKind === "ach" && (
            <>
              <div>
                <label className={labelClass}>Achievement title <span className="text-danger">*</span></label>
                <input
                  value={form.title}
                  onChange={(e) => setF("title", e.target.value)}
                  placeholder="e.g. Best Paper Award"
                  className={`${inputClass} ${submitted && formErrors?.title ? "!border-danger" : ""}`}
                />
                {submitted && <FieldError msg={formErrors?.title} />}
              </div>
              <div>
                <label className={labelClass}>Organization</label>
                <input
                  value={form.organization || ""}
                  onChange={(e) => setF("organization", e.target.value)}
                  placeholder="e.g. IEEE Conference"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Date</label>
                <MonthPicker value={form.date || ""} onChange={(v) => setF("date", v)} placeholder="Select date" />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={3}
                  value={form.description || ""}
                  onChange={(e) => setF("description", e.target.value)}
                  placeholder="Brief description…"
                  className={`${inputClass} !h-auto py-3 resize-vertical`}
                />
              </div>
            </>
          )}

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={commitForm}
              className={`${dashBtnPrimary} flex-1 !h-[46px] !rounded-[14px] !bg-[#5b6ef5] hover:!bg-[#4f61e8] !shadow-none`}
            >
              {editKind === "cert"
                ? (isEditing ? "Update certification" : "Add certification")
                : (isEditing ? "Update achievement" : "Add achievement")}
            </button>
            {isEditing && (
              <button type="button" onClick={() => startNew(editKind)} className={`${dashBtnSecondary} !h-[46px] !px-[18px] !rounded-[14px]`}>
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

export default function CredentialsPage() {
  return (
    <Suspense fallback={<LoadingPage message="Loading credentials…" />}>
      <CredentialsInner />
    </Suspense>
  );
}
