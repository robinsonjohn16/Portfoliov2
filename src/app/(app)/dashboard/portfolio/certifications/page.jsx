'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Award, Globe, Trophy } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { SectionPageLayout, StepSection, EntryCard, MessageBanner, inputClass, labelClass } from "../SectionPageLayout";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { validateCertification, validateAchievement, hasErrors } from "@/lib/validations/frontend";

const TIPS = [
  "Include the full official certification name.",
  "Add credential URLs so visitors can verify them.",
  "List your most recent or relevant certifications first.",
  "Include achievements and awards alongside certifications.",
];

const newCert = () => ({ id: Date.now() + Math.random(), title: "", issuer: "", logo: "", issueDate: "", expiryDate: "", credentialUrl: "" });
const newAch  = () => ({ id: Date.now() + Math.random(), title: "", organization: "", description: "", date: "" });

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-red-500 dark:text-red-400">{msg}</p>;
}

function CertPreview({ cert } ) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
      <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white mb-4">Certificate Preview</h3>
      {!cert?.title ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 mb-3">
            <Award className="w-5 h-5" />
          </div>
          <p className="text-[12px] text-slate-400 dark:text-slate-500">Fill in the form to see a preview</p>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 dark:bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0 overflow-hidden">
            {cert.logo ? (
              <img src={cert.logo} alt="" className="w-full h-full object-cover" />
            ) : (
              <Award className="w-5 h-5" />
            )}
          </div>
          <div>
            <p className="text-[13px] font-semibold text-slate-900 dark:text-white">{cert.title}</p>
            {cert.issuer && <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">{cert.issuer}</p>}
            {cert.issueDate && <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Issued {cert.issueDate}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

function CertEntry({ entry, index, errors, showErrors, onChange, onRemove, isOnly, portfolioId, onError }) {
  const set = (f, v) => onChange({ ...entry, [f]: v });
  const step1Done = !!entry.title && !!entry.issuer;
  const step2Done = !!entry.issueDate;

  return (
    <EntryCard label={entry.title || (isOnly ? "Your Certificate" : `Certificate #${index + 1}`)} icon={Award} isOnly={isOnly} onRemove={onRemove}>
      <StepSection number={1} title="Certificate Details" completed={step1Done}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <ImageUpload
              portfolioId={portfolioId}
              value={entry.logo}
              onChange={(url) => set("logo", url)}
              kind="certification-logo"
              label="Issuer Logo"
              hint="PNG, JPG, or SVG — up to 5MB."
              onError={onError}
            />
          </div>
          <div className="md:col-span-2 space-y-1.5">
            <label className={labelClass}>Certificate Title <span className="text-red-400">*</span></label>
            <input type="text" value={entry.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. AWS Solutions Architect"
              className={`${inputClass} ${showErrors && errors?.title ? "border-red-400" : ""}`} />
            {showErrors && <FieldError msg={errors?.title} />}
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Issuing Organization <span className="text-red-400">*</span></label>
            <input type="text" value={entry.issuer || ""} onChange={(e) => set("issuer", e.target.value)} placeholder="e.g. Amazon Web Services"
              className={`${inputClass} ${showErrors && errors?.issuer ? "border-red-400" : ""}`} />
            {showErrors && <FieldError msg={errors?.issuer} />}
          </div>
          <div className="space-y-1.5">
            <label className={`${labelClass} flex items-center gap-1.5`}><Globe className="w-3.5 h-3.5" /> Credential URL</label>
            <input type="url" value={entry.credentialUrl || ""} onChange={(e) => set("credentialUrl", e.target.value)}
              placeholder="https://verify.example.com/cert" className={inputClass} />
          </div>
        </div>
      </StepSection>
      <StepSection number={2} title="Dates" completed={step2Done}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className={labelClass}>Issue Date</label>
            <MonthPicker value={entry.issueDate || ""} onChange={(v) => set("issueDate", v)} placeholder="Select issue date" />
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Expiry Date <span className="text-slate-400 dark:text-slate-500 font-normal">(if applicable)</span></label>
            <MonthPicker value={entry.expiryDate || ""} onChange={(v) => set("expiryDate", v)} placeholder="No expiry" />
          </div>
        </div>
      </StepSection>
    </EntryCard>
  );
}

function AchEntry({ entry, index, onChange, onRemove, isOnly }) {
  const set = (f, v) => onChange({ ...entry, [f]: v });
  return (
    <EntryCard label={entry.title || (isOnly ? "Your Achievement" : `Achievement #${index + 1}`)} icon={Trophy} isOnly={isOnly} onRemove={onRemove}>
      <StepSection number={1} title="Achievement Details">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label className={labelClass}>Achievement Title <span className="text-red-400">*</span></label>
            <input type="text" value={entry.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Best Paper Award" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Organization</label>
            <input type="text" value={entry.organization || ""} onChange={(e) => set("organization", e.target.value)} placeholder="e.g. IEEE Conference" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Date</label>
            <MonthPicker value={entry.date || ""} onChange={(v) => set("date", v)} placeholder="Select date" />
          </div>
          <div className="md:col-span-2 space-y-1.5">
            <label className={labelClass}>Description <span className="text-slate-400 dark:text-slate-500 font-normal">(optional)</span></label>
            <textarea rows={2} value={entry.description || ""} onChange={(e) => set("description", e.target.value)} placeholder="Brief description of this achievement…"
              className={`${inputClass} resize-none`} />
          </div>
        </div>
      </StepSection>
    </EntryCard>
  );
}

function NoPortfolioPrompt() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
      <div className="w-20 h-20 rounded-3xl bg-violet-500/10 flex items-center justify-center mb-5 text-violet-500"><Award className="w-10 h-10" /></div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No portfolio yet</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm text-sm">Create your first portfolio to edit Certifications.</p>
      <Link href="/" className="h-10 px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors">Create Portfolio</Link>
    </motion.div>
  );
}

export default function CertificationsPage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [certs,     setCerts]     = useState([]);
  const [achs,      setAchs]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [message,   setMessage]   = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);

  const certErrors = certs.map(validateCertification);
  const achErrors  = achs.map(validateAchievement);
  const isValid    = [...certErrors, ...achErrors].every((e) => !hasErrors(e));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/certifications`);
      if (res.ok) {
        const data = await res.json();
        setCerts((Array.isArray(data.certifications) ? data.certifications : []).map((e) => ({ ...e, id: e._id || e.id || Date.now() + Math.random() })));
        setAchs((Array.isArray(data.achievements) ? data.achievements : []).map((e) => ({ ...e, id: e._id || e.id || Date.now() + Math.random() })));
      }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSubmitted(true);
    if (!isValid) { setMessage({ text: "Please fix the errors before saving.", type: "error" }); return; }
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/certifications`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certifications: certs.map(({ id, ...r }) => r),
          achievements:   achs.map(({ id, ...r }) => r),
        }),
      });
      const data = await res.json();
      if (data?.success) { setMessage({ text: "Certifications saved.", type: "success" }); setSubmitted(false); showToast?.("Certifications updated.", "success"); }
      else setMessage({ text: data?.error || "Save failed.", type: "error" });
    } catch { setMessage({ text: "Something went wrong.", type: "error" }); }
    finally  { setSaving(false); }
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading certifications…" />;
  if (!primaryPortfolio) return <NoPortfolioPrompt />;

  return (
    <form onSubmit={handleSave}>
      <SectionPageLayout
        title="Certifications & Achievements"
        description="Show your credentials, licenses, and notable accomplishments."
        icon={<Award className="w-7 h-7" />}
        preview={<CertPreview cert={certs[certs.length - 1] ?? null} />}
        tips={TIPS}
        tipsTitle="Tips for Certifications"
        saving={saving}
      >
        <div className="space-y-5">
          {/* Certifications */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Certifications</h2>
              <button type="button" onClick={() => setCerts((p) => [...p, newCert()])}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-semibold transition-colors">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <AnimatePresence initial={false}>
              {certs.length === 0 ? (
                <motion.div key="empty-c" initial={{ opacity:0 }} animate={{ opacity:1 }}
                  className="flex flex-col items-center justify-center py-10 rounded-2xl border-2 border-dashed border-slate-200 dark:border-white/[0.07] text-center">
                  <Award className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-3" />
                  <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-3">No certifications yet</p>
                  <button type="button" onClick={() => setCerts([newCert()])}
                    className="h-9 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-semibold transition-colors">Add first certificate</button>
                </motion.div>
              ) : certs.map((item, idx) => (
                <motion.div key={item.id} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, scale:0.97, transition:{ duration:0.15 } }}>
                  <CertEntry entry={item} index={idx} errors={certErrors[idx]} showErrors={submitted} isOnly={certs.length === 1}
                    portfolioId={primaryPortfolio?.id} onError={(msg, type) => showToast?.(msg, type)}
                    onChange={(u) => setCerts((p) => p.map((x) => x.id === item.id ? u : x))}
                    onRemove={() => setCerts((p) => p.filter((x) => x.id !== item.id))} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Achievements */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Achievements & Awards</h2>
              <button type="button" onClick={() => setAchs((p) => [...p, newAch()])}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[12px] font-semibold transition-colors">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <AnimatePresence initial={false}>
              {achs.length === 0 ? (
                <motion.div key="empty-a" initial={{ opacity:0 }} animate={{ opacity:1 }}
                  className="flex flex-col items-center justify-center py-10 rounded-2xl border-2 border-dashed border-slate-200 dark:border-white/[0.07] text-center">
                  <Trophy className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-3" />
                  <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-3">No achievements yet</p>
                  <button type="button" onClick={() => setAchs([newAch()])}
                    className="h-9 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[12px] font-semibold transition-colors">Add first achievement</button>
                </motion.div>
              ) : achs.map((item, idx) => (
                <motion.div key={item.id} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, scale:0.97, transition:{ duration:0.15 } }}>
                  <AchEntry entry={item} index={idx} isOnly={achs.length === 1}
                    onChange={(u) => setAchs((p) => p.map((x) => x.id === item.id ? u : x))}
                    onRemove={() => setAchs((p) => p.filter((x) => x.id !== item.id))} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {message.text && <MessageBanner text={message.text} type={message.type} />}
        </div>
      </SectionPageLayout>
    </form>
  );
}
