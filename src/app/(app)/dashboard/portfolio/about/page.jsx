'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Icon } from "@iconify/react";
import { Plus, X, Trash2, User, Brain, FileText } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { IconPicker } from "@/components/ui/IconPicker";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import {
  SectionPageLayout,
  StepSection,
  MessageBanner,
  inputClass,
  labelClass,
} from "../SectionPageLayout";
import { validateSkill, hasErrors } from "@/lib/validations/frontend";

const DEFAULT_ABOUT = { summary: "", description: "", highlights: [], yearsOfExperience: "" };
const SKILL_LEVELS  = ["Beginner", "Intermediate", "Advanced", "Expert"];
const LEVEL_COLORS  = {
  Beginner:     "bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400",
  Intermediate: "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  Advanced:     "bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400",
  Expert:       "bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400",
};
const TIPS = [
  "Keep your summary punchy — 1-2 sentences max.",
  "Use the full description to tell your professional story.",
  "Highlights are great for quick wins and achievements.",
  "Add skills with proficiency levels to stand out.",
];

const newSkill = () => ({ name: "", level: "Intermediate", category: "", icon: "", id: Date.now() + Math.random() });

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-red-500 dark:text-red-400">{msg}</p>;
}

function AboutPreview({ about, skills }) {
  const empty = !about.summary && !about.description && skills.length === 0;
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
      <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white mb-4">Profile Preview</h3>
      {empty ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 mb-3">
            <User className="w-5 h-5" />
          </div>
          <p className="text-[12px] text-slate-400 dark:text-slate-500">Fill in the form to see a preview</p>
        </div>
      ) : (
        <div className="space-y-3">
          {about.summary && (
            <p className="text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3 italic">
              &ldquo;{about.summary}&rdquo;
            </p>
          )}
          {about.yearsOfExperience && (
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400 text-[11px] font-semibold">
                {about.yearsOfExperience}+ yrs
              </span>
              <span className="text-[11px] text-slate-400">experience</span>
            </div>
          )}
          {(about.highlights || []).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {about.highlights.slice(0, 3).map((h, i) => (
                <span key={i} className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 text-[11px]">{h}</span>
              ))}
            </div>
          )}
          {skills.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06]">
              <p className="text-[11px] text-slate-400 mb-1.5">{skills.length} skill{skills.length !== 1 ? "s" : ""} added</p>
              <div className="flex flex-wrap gap-1.5">
                {skills.slice(0, 4).map((s, i) => (
                  <span key={i} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${LEVEL_COLORS[s.level] || LEVEL_COLORS.Intermediate}`}>
                    {s.icon && <Icon icon={s.icon} width={12} height={12} />}
                    {s.name || "Skill"}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function NoPortfolioPrompt() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
      <div className="w-20 h-20 rounded-3xl bg-violet-500/10 flex items-center justify-center mb-5 text-violet-500">
        <FileText className="w-10 h-10" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No portfolio yet</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm text-sm">Create your first portfolio to edit About & Skills.</p>
      <Link href="/" className="h-10 px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors">
        Create Portfolio
      </Link>
    </motion.div>
  );
}

export default function AboutAndSkillsPage() {
  const { primaryPortfolio, showToast } = useDashboard();
  const [about,          setAbout]          = useState(DEFAULT_ABOUT);
  const [skills,         setSkills]         = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [saving,         setSaving]         = useState(false);
  const [message,        setMessage]        = useState({ text: "", type: "" });
  const [highlightInput, setHighlightInput] = useState("");
  const [submitted,      setSubmitted]      = useState(false);

  const skillErrors = skills.map(validateSkill);
  const isValid     = skillErrors.every((e) => !hasErrors(e));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const [aRes, sRes] = await Promise.all([
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/about`),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/skills`),
      ]);
      if (aRes.ok) { const d = await aRes.json(); setAbout({ ...DEFAULT_ABOUT, ...(d.about || {}) }); }
      if (sRes.ok) { const d = await sRes.json(); setSkills((Array.isArray(d.skills) ? d.skills : []).map((s) => ({ ...s, id: s._id || s.id || Date.now() + Math.random() }))); }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSubmitted(true);
    if (!isValid) { setMessage({ text: "Please fix skill errors before saving.", type: "error" }); return; }
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const [aRes, sRes] = await Promise.all([
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/about`, {
          method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(about),
        }),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/skills`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(skills.map(({ id, ...rest }) => rest)),
        }),
      ]);
      const [aData, sData] = await Promise.all([aRes.json(), sRes.json()]);
      if (aData?.success && sData?.success) {
        setMessage({ text: "About & Skills saved.", type: "success" });
        setSubmitted(false);
        showToast?.("About & Skills updated.", "success");
      } else {
        setMessage({ text: aData?.error || sData?.error || "Save failed.", type: "error" });
      }
    } catch { setMessage({ text: "Something went wrong.", type: "error" }); }
    finally  { setSaving(false); }
  };

  const addHighlight = () => {
    const v = highlightInput.trim();
    if (!v) return;
    setAbout((p) => ({ ...p, highlights: [...(p.highlights || []), v] }));
    setHighlightInput("");
  };

  if (!primaryPortfolio && !loading) return <NoPortfolioPrompt />;
  if (loading) return <LoadingPage message="Loading your profile…" />;

  const step1Done = !!about.summary;
  const step2Done = !!about.yearsOfExperience;
  const step3Done = skills.length > 0 && skills.every((s) => s.name);

  return (
    <form onSubmit={handleSave}>
      <SectionPageLayout
        title="About & Skills"
        description="Craft your professional narrative and showcase your expertise."
        icon={<User className="w-7 h-7" />}
        preview={<AboutPreview about={about} skills={skills} />}
        tips={TIPS}
        tipsTitle="Tips for Your Profile"
        saving={saving}
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-6 md:p-7 space-y-8">

            {/* Step 1 — Professional Summary */}
            <StepSection number={1} title="Professional Summary" completed={step1Done}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-2 space-y-5">
                  <div>
                    <label className={labelClass}>Summary</label>
                    <textarea rows={3} value={about.summary || ""}
                      onChange={(e) => setAbout((p) => ({ ...p, summary: e.target.value }))}
                      placeholder="e.g. Full-stack engineer with 5+ years building scalable products…"
                      className={`${inputClass} resize-none min-h-[90px]`} />
                    <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">A concise one-liner for your hero section.</p>
                  </div>
                  <div>
                    <label className={labelClass}>Full Description</label>
                    <textarea rows={5} value={about.description || ""}
                      onChange={(e) => setAbout((p) => ({ ...p, description: e.target.value }))}
                      placeholder="Longer bio shown in the About section…"
                      className={`${inputClass} resize-none min-h-[140px]`} />
                  </div>
                </div>
                <div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06]">
                    <label className={labelClass}>Key Highlights</label>
                    <div className="flex flex-wrap gap-1.5 mb-3 min-h-[28px]">
                      <AnimatePresence>
                        {(about.highlights || []).map((h, i) => (
                          <motion.span key={`${h}-${i}`} initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0, scale:0.9 }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-500/20 rounded-full text-[11px] font-medium">
                            {h}
                            <button type="button" onClick={() => setAbout((p) => ({ ...p, highlights: p.highlights.filter((_, j) => j !== i) }))}
                              className="ml-0.5 opacity-50 hover:opacity-100"><X className="w-3 h-3" /></button>
                          </motion.span>
                        ))}
                      </AnimatePresence>
                      {!(about.highlights || []).length && <span className="text-[11px] text-slate-400 dark:text-slate-500 italic">No highlights yet</span>}
                    </div>
                    <div className="flex gap-1.5">
                      <input type="text" value={highlightInput} onChange={(e) => setHighlightInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addHighlight(); } }}
                        placeholder="Add highlight…" className={`${inputClass} text-[12px] py-1.5 flex-1`} />
                      <button type="button" onClick={addHighlight}
                        className="h-9 px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-semibold shrink-0 transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </StepSection>

            <div className="border-t border-slate-100 dark:border-white/[0.06]" />

            {/* Step 2 — Years of Experience */}
            <StepSection number={2} title="Years of Experience" completed={step2Done}>
              <div className="max-w-[200px]">
                <label className={labelClass}>Years of Experience</label>
                <input type="number" min={0} max={60} value={about.yearsOfExperience || ""}
                  onChange={(e) => setAbout((p) => ({ ...p, yearsOfExperience: e.target.value }))}
                  placeholder="e.g. 5" className={inputClass} />
                <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">Displayed as a stat on some templates.</p>
              </div>
            </StepSection>

            <div className="border-t border-slate-100 dark:border-white/[0.06]" />

            {/* Step 3 — Skills */}
            <StepSection number={3} title="Skills & Expertise" completed={step3Done}>
              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {skills.length === 0 ? (
                    <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
                      className="flex flex-col items-center justify-center py-10 rounded-xl border-2 border-dashed border-slate-200 dark:border-white/[0.07] text-center">
                      <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-500 mb-3">
                        <Brain className="w-5 h-5" />
                      </div>
                      <p className="text-[13px] font-semibold text-slate-800 dark:text-white mb-0.5">No skills yet</p>
                      <p className="text-[12px] text-slate-400 dark:text-slate-500 mb-4">Showcase your technical and soft skills.</p>
                      <button type="button" onClick={() => setSkills([newSkill()])}
                        className="h-9 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-semibold transition-colors">
                        Add your first skill
                      </button>
                    </motion.div>
                  ) : (
                    <div className="space-y-3">
                      {skills.map((skill, idx) => (
                        <motion.div key={skill.id} initial={{ opacity:0, y:-6 }} animate={{ opacity:1, y:0 }}
                          exit={{ opacity:0, scale:0.96, transition:{ duration:0.15 } }}
                          className={`grid grid-cols-1 md:grid-cols-[auto_1fr_150px_150px_auto] gap-3 items-end p-4 rounded-xl border transition-all ${
                            submitted && skillErrors[idx]?.name
                              ? "border-red-400 bg-red-50/30 dark:bg-red-950/10"
                              : "border-slate-200 dark:border-white/[0.07] bg-slate-50/50 dark:bg-white/[0.02] hover:border-violet-300 dark:hover:border-violet-500/30"
                          }`}>
                          <div>
                            <IconPicker
                              value={skill.icon || ""}
                              onChange={(icon) => setSkills((p) => p.map((s) => s.id === skill.id ? { ...s, icon } : s))}
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5 block">Skill Name</label>
                            <input type="text" value={skill.name}
                              onChange={(e) => setSkills((p) => p.map((s) => s.id === skill.id ? { ...s, name: e.target.value } : s))}
                              placeholder="e.g. React.js"
                              className={`${inputClass} ${submitted && skillErrors[idx]?.name ? "border-red-400" : ""}`} />
                            {submitted && skillErrors[idx]?.name && <FieldError msg={skillErrors[idx].name} />}
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5 block">Proficiency</label>
                            <select value={skill.level}
                              onChange={(e) => setSkills((p) => p.map((s) => s.id === skill.id ? { ...s, level: e.target.value } : s))}
                              className={inputClass}>
                              {SKILL_LEVELS.map((l) => <option key={l}>{l}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5 block">Category</label>
                            <input type="text" value={skill.category || ""}
                              onChange={(e) => setSkills((p) => p.map((s) => s.id === skill.id ? { ...s, category: e.target.value } : s))}
                              placeholder="e.g. Frontend" className={inputClass} />
                          </div>
                          <button type="button"
                            onClick={() => setSkills((p) => p.filter((s) => s.id !== skill.id))}
                            className="h-10 w-10 rounded-xl flex items-center justify-center border border-slate-200 dark:border-white/[0.08] text-slate-400 hover:text-red-500 hover:border-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all shrink-0">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </AnimatePresence>
                {skills.length > 0 && (
                  <button type="button" onClick={() => setSkills((p) => [...p, newSkill()])}
                    className="w-full flex items-center justify-center gap-2 h-10 rounded-xl border-2 border-dashed border-slate-200 dark:border-white/[0.07] text-[13px] font-medium text-slate-500 dark:text-slate-400 hover:border-violet-400 dark:hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-500/5 transition-all">
                    <Plus className="w-4 h-4" /> Add Another Skill
                  </button>
                )}
              </div>
            </StepSection>
          </div>

          {message.text && <MessageBanner text={message.text} type={message.type} />}
        </div>
      </SectionPageLayout>
    </form>
  );
}
