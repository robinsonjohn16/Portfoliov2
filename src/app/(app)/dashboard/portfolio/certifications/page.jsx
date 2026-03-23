'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, Award, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { SectionPageLayout, SectionCard, MessageBanner, SaveBar, inputClass, labelClass } from "../SectionPageLayout";
import { validateCertification, validateAchievement, hasErrors } from "@/lib/validations/frontend";

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-red-500 dark:text-red-400">{msg}</p>;
}

const newCert = () => ({
  id: Date.now() + Math.random(),
  title: "",
  issuer: "",
  issueDate: "",
  expiryDate: "",
  credentialUrl: "",
});

const newAchievement = () => ({
  id: Date.now() + Math.random(),
  title: "",
  organization: "",
  description: "",
  date: "",
});

function NoPortfolioPrompt() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6"
    >
      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mb-6 border border-accent/10 shadow-inner">
        <Award className="w-12 h-12 text-accent" />
      </div>
      <h2 className="text-2xl font-bold text-ink mb-2">No portfolio yet</h2>
      <p className="text-muted mb-8 max-w-sm text-base">Create your first portfolio to edit Certifications and Achievements.</p>
      <Link href="/">
        <Button className="h-12 px-8 rounded-xl font-semibold shadow-md">Create Portfolio</Button>
      </Link>
    </motion.div>
  );
}

function CertificationCard({ entry, errors = {}, showErrors, onChange, onRemove }) {
  const [open, setOpen] = useState(true);
  const set = (field, val) => onChange({ ...entry, [field]: val });
  const cardHasError = showErrors && hasErrors(errors);

  return (
    <div className={`rounded-xl border overflow-hidden ${cardHasError ? "border-red-400 dark:border-red-500" : "border-border bg-subtle/30"}`}>
      <div
        className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-subtle/60 transition"
        onClick={() => setOpen((v) => !v)}
      >
        <div>
          <p className={`font-medium text-sm ${cardHasError ? "text-red-600 dark:text-red-400" : "text-ink"}`}>
            {entry.title || "New Certification"}
            {cardHasError && <span className="ml-2 text-xs font-normal text-red-500">· fix required fields</span>}
          </p>
          <p className="text-xs text-muted mt-0.5">{entry.issuer || "—"} · {entry.issueDate || "—"}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {open ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} style={{ overflow: "hidden" }}>
            <div className="px-5 pb-5 border-t border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Title <span className="text-red-500 ml-0.5">*</span></label>
                  <input
                    type="text"
                    value={entry.title}
                    onChange={(e) => set("title", e.target.value)}
                    placeholder="e.g. AWS Solutions Architect"
                    className={`${inputClass} ${showErrors && errors.title ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`}
                  />
                  {showErrors && <FieldError msg={errors.title} />}
                </div>
                <div>
                  <label className={labelClass}>Issuer</label>
                  <input
                    type="text"
                    value={entry.issuer || ""}
                    onChange={(e) => set("issuer", e.target.value)}
                    placeholder="e.g. Amazon Web Services"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Credential URL</label>
                  <input
                    type="url"
                    value={entry.credentialUrl || ""}
                    onChange={(e) => set("credentialUrl", e.target.value)}
                    placeholder="https://…"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Issue Date</label>
                  <input type="month" value={entry.issueDate || ""} onChange={(e) => set("issueDate", e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Expiry Date</label>
                  <input
                    type="month"
                    value={entry.expiryDate || ""}
                    onChange={(e) => set("expiryDate", e.target.value)}
                    placeholder="Leave empty if no expiry"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AchievementCard({ entry, errors = {}, showErrors, onChange, onRemove }) {
  const [open, setOpen] = useState(true);
  const set = (field, val) => onChange({ ...entry, [field]: val });
  const cardHasError = showErrors && hasErrors(errors);

  return (
    <div className={`rounded-xl border overflow-hidden ${cardHasError ? "border-red-400 dark:border-red-500" : "border-border bg-subtle/30"}`}>
      <div
        className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-subtle/60 transition"
        onClick={() => setOpen((v) => !v)}
      >
        <div>
          <p className={`font-medium text-sm ${cardHasError ? "text-red-600 dark:text-red-400" : "text-ink"}`}>
            {entry.title || "New Achievement"}
            {cardHasError && <span className="ml-2 text-xs font-normal text-red-500">· fix required fields</span>}
          </p>
          <p className="text-xs text-muted mt-0.5">{entry.organization || "—"} · {entry.date || "—"}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {open ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} style={{ overflow: "hidden" }}>
            <div className="px-5 pb-5 border-t border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Title <span className="text-red-500 ml-0.5">*</span></label>
                  <input
                    type="text"
                    value={entry.title}
                    onChange={(e) => set("title", e.target.value)}
                    placeholder="e.g. Hackathon Winner"
                    className={`${inputClass} ${showErrors && errors.title ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`}
                  />
                  {showErrors && <FieldError msg={errors.title} />}
                </div>
                <div>
                  <label className={labelClass}>Organization</label>
                  <input
                    type="text"
                    value={entry.organization || ""}
                    onChange={(e) => set("organization", e.target.value)}
                    placeholder="e.g. Tech Conference 2024"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Date</label>
                  <input type="month" value={entry.date || ""} onChange={(e) => set("date", e.target.value)} className={inputClass} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Description</label>
                  <textarea
                    rows={2}
                    value={entry.description || ""}
                    onChange={(e) => set("description", e.target.value)}
                    placeholder="Brief description…"
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CertificationsAndAchievementsPage() {
  const { primaryPortfolio, showToast } = useDashboard();
  const [certifications, setCertifications] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);

  const certErrors = certifications.map(validateCertification);
  const achieveErrors = achievements.map(validateAchievement);
  const isValid = certErrors.every((e) => !hasErrors(e)) && achieveErrors.every((e) => !hasErrors(e));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) {
      setLoading(false);
      return;
    }
    try {
      const [certRes, achieveRes] = await Promise.all([
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/certifications`),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/achievements`),
      ]);
      if (certRes.ok) {
        const data = await certRes.json();
        const raw = Array.isArray(data.certifications) ? data.certifications : [];
        setCertifications(raw.map((e) => ({ ...e, id: e._id || e.id || Date.now() + Math.random() })));
      }
      if (achieveRes.ok) {
        const data = await achieveRes.json();
        const raw = Array.isArray(data.achievements) ? data.achievements : [];
        setAchievements(raw.map((e) => ({ ...e, id: e._id || e.id || Date.now() + Math.random() })));
      }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (!isValid) {
      setMessage({ text: "Please fix the errors above before saving.", type: "error" });
      return;
    }
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const [certRes, achieveRes] = await Promise.all([
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/certifications`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(certifications.map(({ id, ...rest }) => rest)),
        }),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/achievements`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(achievements.map(({ id, ...rest }) => rest)),
        }),
      ]);
      const certData = await certRes.json();
      const achieveData = await achieveRes.json();
      const certOk = certData?.success;
      const achieveOk = achieveData?.success;
      if (certOk && achieveOk) {
        setMessage({ text: "Certifications and Achievements saved.", type: "success" });
        setSubmitted(false);
        showToast?.("Certifications & Achievements updated.", "success");
      } else if (certOk) {
        setMessage({ text: "Certifications saved. Achievements failed: " + (achieveData?.error || "Save failed."), type: "error" });
      } else if (achieveOk) {
        setMessage({ text: "Achievements saved. Certifications failed: " + (certData?.error || "Save failed."), type: "error" });
      } else {
        setMessage({ text: certData?.error || achieveData?.error || "Save failed.", type: "error" });
      }
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (!primaryPortfolio && !loading) return <NoPortfolioPrompt />;
  if (loading) return <LoadingPage message="Loading…" />;

  return (
    <SectionPageLayout
      title="Certifications & Achievements"
      description="Professional certifications, credentials, awards, and milestones."
    >
      <form onSubmit={handleSave} className="space-y-5">
        <SectionCard
          title="Certifications"
          description={`${certifications.length} certification${certifications.length !== 1 ? "s" : ""} added.`}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCertifications((p) => [newCert(), ...p])}
              className="rounded-xl"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Add Certification
            </Button>
          }
        >
          <div className="space-y-3">
            {certifications.length === 0 && (
              <p className="text-sm text-muted text-center py-6 rounded-xl bg-subtle/30 border border-dashed border-border">
                No certifications yet. Click &quot;Add Certification&quot; to get started.
              </p>
            )}
            <AnimatePresence initial={false}>
              {certifications.map((item, idx) => (
                <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                  <CertificationCard
                    entry={item}
                    errors={certErrors[idx]}
                    showErrors={submitted}
                    onChange={(updated) => setCertifications((p) => p.map((x) => (x.id === item.id ? updated : x)))}
                    onRemove={() => setCertifications((p) => p.filter((x) => x.id !== item.id))}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </SectionCard>

        <SectionCard
          title="Achievements"
          description={`${achievements.length} entr${achievements.length === 1 ? "y" : "ies"} added.`}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAchievements((p) => [newAchievement(), ...p])}
              className="rounded-xl"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Add Achievement
            </Button>
          }
        >
          <div className="space-y-3">
            {achievements.length === 0 && (
              <p className="text-sm text-muted text-center py-6 rounded-xl bg-subtle/30 border border-dashed border-border">
                No achievements yet. Click &quot;Add Achievement&quot; to get started.
              </p>
            )}
            <AnimatePresence initial={false}>
              {achievements.map((item, idx) => (
                <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                  <AchievementCard
                    entry={item}
                    errors={achieveErrors[idx]}
                    showErrors={submitted}
                    onChange={(updated) => setAchievements((p) => p.map((x) => (x.id === item.id ? updated : x)))}
                    onRemove={() => setAchievements((p) => p.filter((x) => x.id !== item.id))}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </SectionCard>

        {message.text && <MessageBanner text={message.text} type={message.type} />}
        <SaveBar saving={saving} saveLabel="Save Certifications & Achievements" />
      </form>
    </SectionPageLayout>
  );
}
