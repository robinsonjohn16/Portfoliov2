'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, X, FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { SectionPageLayout, SectionCard, MessageBanner, SaveBar, inputClass, labelClass } from "../SectionPageLayout";
import { validateSkill, hasErrors } from "@/lib/validations/frontend";

const DEFAULT_ABOUT = { summary: "", description: "", highlights: [], yearsOfExperience: "" };
const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert"];
const newSkill = () => ({ name: "", level: "Intermediate", category: "", id: Date.now() + Math.random() });

function NoPortfolioPrompt() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6"
    >
      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mb-6 border border-accent/10 shadow-inner">
        <FileText className="w-12 h-12 text-accent" />
      </div>
      <h2 className="text-2xl font-bold text-ink mb-2">No portfolio yet</h2>
      <p className="text-muted mb-8 max-w-sm text-base">Create your first portfolio to edit About and Skills.</p>
      <Link href="/">
        <Button className="h-12 px-8 rounded-xl font-semibold shadow-md">Create Portfolio</Button>
      </Link>
    </motion.div>
  );
}

export default function AboutAndSkillsPage() {
  const { primaryPortfolio, showToast } = useDashboard();
  const [about, setAbout] = useState(DEFAULT_ABOUT);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [highlightInput, setHighlightInput] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const skillErrors = skills.map(validateSkill);
  const isValid = skillErrors.every((e) => !hasErrors(e));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) {
      setLoading(false);
      return;
    }
    try {
      const [aboutRes, skillsRes] = await Promise.all([
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/about`),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/skills`),
      ]);
      if (aboutRes.ok) {
        const data = await aboutRes.json();
        setAbout({ ...DEFAULT_ABOUT, ...(data.about || {}) });
      }
      if (skillsRes.ok) {
        const data = await skillsRes.json();
        const raw = Array.isArray(data.skills) ? data.skills : [];
        setSkills(raw.map((s) => ({ ...s, id: s._id || s.id || Date.now() + Math.random() })));
      }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addHighlight = () => {
    const val = highlightInput.trim();
    if (!val) return;
    setAbout((p) => ({ ...p, highlights: [...(p.highlights || []), val] }));
    setHighlightInput("");
  };
  const removeHighlight = (i) => {
    setAbout((p) => ({ ...p, highlights: (p.highlights || []).filter((_, idx) => idx !== i) }));
  };

  const addSkill = () => setSkills((p) => [...p, newSkill()]);
  const removeSkill = (id) => setSkills((p) => p.filter((s) => s.id !== id));
  const updateSkill = (id, field, value) =>
    setSkills((p) => p.map((s) => (s.id === id ? { ...s, [field]: value } : s)));

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (!isValid) {
      setMessage({ text: "Please fill in all required skill names before saving.", type: "error" });
      return;
    }
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const [aboutRes, skillsRes] = await Promise.all([
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/about`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(about),
        }),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/skills`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(skills.map(({ id, ...rest }) => rest)),
        }),
      ]);
      const aboutData = await aboutRes.json();
      const skillsData = await skillsRes.json();
      const aboutOk = aboutData?.success;
      const skillsOk = skillsData?.success;
      if (aboutOk && skillsOk) {
        setMessage({ text: "About and Skills saved.", type: "success" });
        setSubmitted(false);
        showToast?.("About & Skills updated.", "success");
      } else if (aboutOk) {
        setMessage({ text: "About saved. Skills failed: " + (skillsData?.error || "Save failed."), type: "error" });
      } else if (skillsOk) {
        setMessage({ text: "Skills saved. About failed: " + (aboutData?.error || "Save failed."), type: "error" });
      } else {
        setMessage({ text: aboutData?.error || skillsData?.error || "Save failed.", type: "error" });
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
      title="About & Skills"
      description="Your professional summary, highlights, and skills for your portfolio."
    >
      <form onSubmit={handleSave} className="space-y-5">
        <SectionCard title="Professional Summary" description="A short intro and highlights shown on your portfolio.">
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Summary</label>
              <textarea
                rows={3}
                value={about.summary || ""}
                onChange={(e) => setAbout((p) => ({ ...p, summary: e.target.value }))}
                placeholder="e.g. Full-stack engineer with 5+ years building scalable products…"
                className={`${inputClass} resize-none`}
              />
            </div>
            <div>
              <label className={labelClass}>Full Description</label>
              <textarea
                rows={5}
                value={about.description || ""}
                onChange={(e) => setAbout((p) => ({ ...p, description: e.target.value }))}
                placeholder="Longer bio shown in the About section…"
                className={`${inputClass} resize-none`}
              />
            </div>
            <div>
              <label className={labelClass}>Years of Experience</label>
              <input
                type="number"
                min={0}
                value={about.yearsOfExperience || ""}
                onChange={(e) => setAbout((p) => ({ ...p, yearsOfExperience: e.target.value }))}
                placeholder="e.g. 5"
                className={`${inputClass} w-32`}
              />
            </div>
            <div>
              <label className={labelClass}>Highlights</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {(about.highlights || []).map((h, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent/10 text-accent border border-accent/20 rounded-full text-sm font-medium"
                  >
                    {h}
                    <button type="button" onClick={() => removeHighlight(i)} className="ml-0.5 hover:opacity-70 rounded-full p-0.5">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={highlightInput}
                  onChange={(e) => setHighlightInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addHighlight();
                    }
                  }}
                  placeholder="e.g. Open Source Contributor"
                  className={`${inputClass} flex-1`}
                />
                <Button type="button" variant="outline" onClick={addHighlight} className="shrink-0 rounded-xl">
                  <Plus className="w-4 h-4 mr-1.5" /> Add
                </Button>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Skills"
          description={`${skills.length} skill${skills.length !== 1 ? "s" : ""} added.`}
          action={
            <Button type="button" variant="outline" size="sm" onClick={addSkill} className="rounded-xl">
              <Plus className="w-4 h-4 mr-1.5" /> Add Skill
            </Button>
          }
        >
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {skills.length === 0 && (
                <p className="text-sm text-muted text-center py-6 rounded-xl bg-subtle/30 border border-dashed border-border">
                  No skills yet. Click &quot;Add Skill&quot; to get started.
                </p>
              )}
              {skills.map((skill, idx) => (
                <motion.div
                  key={skill.id}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  className={`grid grid-cols-1 sm:grid-cols-[1fr_140px_140px_auto] gap-3 items-start p-4 rounded-xl border bg-subtle/30 ${submitted && skillErrors[idx]?.name ? "border-red-400 dark:border-red-500" : "border-border"}`}
                >
                  <div>
                    <input
                      type="text"
                      value={skill.name}
                      onChange={(e) => updateSkill(skill.id, "name", e.target.value)}
                      placeholder="Skill name *"
                      className={`${inputClass} ${submitted && skillErrors[idx]?.name ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`}
                    />
                    {submitted && skillErrors[idx]?.name && (
                      <p className="mt-1 text-xs text-red-500 dark:text-red-400">{skillErrors[idx].name}</p>
                    )}
                  </div>
                  <select
                    value={skill.level}
                    onChange={(e) => updateSkill(skill.id, "level", e.target.value)}
                    className={inputClass}
                  >
                    {SKILL_LEVELS.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={skill.category || ""}
                    onChange={(e) => updateSkill(skill.id, "category", e.target.value)}
                    placeholder="Category (optional)"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => removeSkill(skill.id)}
                    className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </SectionCard>

        {message.text && <MessageBanner text={message.text} type={message.type} />}
        <SaveBar saving={saving} saveLabel="Save About & Skills" />
      </form>
    </SectionPageLayout>
  );
}
