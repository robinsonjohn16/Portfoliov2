'use client';

/**
 * Combined "Profile & skills" screen — matches Builder App HTML:
 * left: photo + identity/contact + bio
 * right: skills chips, experience timeline, education list
 * All app fields retained (logo, languages, achievements, etc.).
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  User, Plus, X, MapPin, Mail, Phone, Globe, FileText, GraduationCap,
} from "lucide-react";
import Link from "next/link";
import { LoadingPage } from "@/components/ui/Loading";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { IconPicker } from "@/components/ui/IconPicker";
import { SavedMedia, SavedCover } from "@/components/ui/SavedMedia";
import { useAutoIcon } from "@/hooks/useAutoIcon";
import { normalizeHighlights, resolveIconFromLabelSync } from "@/lib/icon-suggest";
import { useDashboard } from "../../DashboardContext";
import {
  MessageBanner,
  SaveBar,
  inputClass,
  labelClass,
} from "../SectionPageLayout";
import { dashBtnPrimary, dashBtnSecondary, dashBtnRowEdit, dashBtnRowRemove, dashBtnCardRemove } from "@/components/dashboard/ui";
import { validateExperience, validateEducation, hasErrors } from "@/lib/validations/frontend";

const DEFAULT_PROFILE = {
  name: "", headline: "", tagline: "", avatar: "", logo: "",
  location: "", email: "", phone: "", website: "", resumeUrl: "",
  availability: "", languages: [],
};
const DEFAULT_ABOUT = { summary: "", description: "", aboutImage: "", highlights: [], yearsOfExperience: "" };
const LANGUAGE_LEVELS = ["Basic", "Conversational", "Fluent", "Native"];
const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert"];
const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Volunteer"];

const newLanguage = () => ({ id: Date.now() + Math.random(), name: "", level: "Fluent" });
const newSkill = () => ({ id: Date.now() + Math.random(), name: "", level: "Intermediate", category: "", icon: "" });
const newHighlight = () => ({ id: Date.now() + Math.random(), text: "", icon: "" });
const emptyExp = () => ({
  id: null, company: "", role: "", logo: "", location: "", type: "Full-time",
  description: "", achievements: [], startDate: "", endDate: "", currentlyWorking: false,
});
const emptyEdu = () => ({
  id: null, institution: "", logo: "", degree: "", field: "", location: "",
  startDate: "", endDate: "", currentlyStudying: false, grade: "", description: "", period: "",
});

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-danger">{msg}</p>;
}

function periodLabel(entry) {
  if (!entry?.startDate && !entry?.currentlyWorking) return "Dates TBD";
  return `${entry.startDate || "—"} — ${entry.currentlyWorking ? "now" : (entry.endDate || "—")}`;
}

function eduPeriod(entry) {
  if (!entry?.startDate && !entry?.currentlyStudying) return entry?.period || "";
  return `${entry.startDate || "—"} — ${entry.currentlyStudying ? "Present" : (entry.endDate || "—")}`;
}

const LOAD_FAILED_MESSAGE = "Couldn't load your profile. Reload the page before making changes.";

export default function ProfilePage() {
  const { primaryPortfolio, loadingPortfolios, showToast, user } = useDashboard();
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [about, setAbout] = useState(DEFAULT_ABOUT);
  const [skills, setSkills] = useState([]);
  const [skillDraft, setSkillDraft] = useState("");
  const [skillLevel, setSkillLevel] = useState("Intermediate");
  const [skillCategory, setSkillCategory] = useState("");
  const [skillEditId, setSkillEditId] = useState(null);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);

  const [expOpen, setExpOpen] = useState(null); // id | "new" | null
  const [expForm, setExpForm] = useState(emptyExp());
  const [expSubmitted, setExpSubmitted] = useState(false);
  const [achInput, setAchInput] = useState("");

  const [eduOpen, setEduOpen] = useState(null);
  const [eduForm, setEduForm] = useState(emptyEdu());
  const [eduSubmitted, setEduSubmitted] = useState(false);

  const setP = (field, val) => setProfile((p) => ({ ...p, [field]: val }));
  const setA = (field, val) => setAbout((a) => ({ ...a, [field]: val }));

  const load = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    const id = primaryPortfolio.id;
    let loaded = false;
    const readSection = async (section) => {
      const res = await fetch(`/api/portfolios/${id}/sections/${section}`);
      if (!res.ok) throw new Error(`Failed to load ${section}`);
      return res.json();
    };
    try {
      const [pr, ab, sk, ex, ed] = await Promise.all([
        readSection("profile"),
        readSection("about"),
        readSection("skills"),
        readSection("experience"),
        readSection("education"),
      ]);
      const raw = pr.profile || {};
      setProfile({
        ...DEFAULT_PROFILE,
        ...raw,
        languages: (Array.isArray(raw.languages) ? raw.languages : []).map((l) => ({
          ...l, id: l.id || Date.now() + Math.random(),
        })),
      });
      const rawAbout = ab.about || {};
      setAbout({
        ...DEFAULT_ABOUT,
        ...rawAbout,
        highlights: normalizeHighlights(rawAbout.highlights).map((h) => ({
          ...h, id: Date.now() + Math.random(),
        })),
      });
      setSkills((Array.isArray(sk.skills) ? sk.skills : []).map((s) => ({
        ...s,
        id: s._id || s.id || Date.now() + Math.random(),
        category: s.category || "",
        icon: s.icon || "",
        iconManual: Boolean(s.icon),
      })));
      setExperience((Array.isArray(ex.experience) ? ex.experience : []).map((e) => ({
        ...e, id: e._id || e.id || Date.now() + Math.random(), achievements: e.achievements || [],
      })));
      setEducation((Array.isArray(ed.education) ? ed.education : []).map((e) => ({
        ...e, id: e._id || e.id || Date.now() + Math.random(),
      })));
      loaded = true;
    } catch (_) {}
    // Saving replaces the whole section, so an empty list from a failed load must not be saved
    setLoadFailed(!loaded);
    if (!loaded) setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { load(); }, [load]);

  // Prefill once — otherwise clearing the field to retype it puts the name straight back
  const namePrefilledRef = useRef(false);
  useEffect(() => {
    if (loading || loadFailed || !user?.name || namePrefilledRef.current) return;
    namePrefilledRef.current = true;
    if (!profile.name) {
      setProfile((p) => ({ ...p, name: user.name, email: p.email || user.email || "" }));
    }
  }, [loading, loadFailed, user, profile.name]);

  const addSkill = () => {
    const name = skillDraft.trim();
    if (!name) return;
    const skill = {
      ...newSkill(),
      name,
      level: skillLevel,
      category: skillCategory.trim(),
      iconManual: false,
    };
    setSkills((s) => [...s, skill]);
    setSkillEditId(skill.id);
    setSkillDraft("");
    setSkillCategory("");
  };

  const updateSkill = (id, patch) => {
    setSkills((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const commitExp = () => {
    setExpSubmitted(true);
    if (hasErrors(validateExperience(expForm))) return;
    if (expOpen === "new") {
      setExperience((p) => [...p, { ...expForm, id: Date.now() + Math.random() }]);
    } else {
      setExperience((p) => p.map((x) => (x.id === expOpen ? { ...expForm, id: expOpen } : x)));
    }
    setExpOpen(null);
    setExpForm(emptyExp());
    setExpSubmitted(false);
    setAchInput("");
  };

  const commitEdu = () => {
    setEduSubmitted(true);
    const errs = validateEducation(eduForm);
    if (hasErrors(errs)) return;
    if (eduOpen === "new") {
      setEducation((p) => [...p, { ...eduForm, id: Date.now() + Math.random() }]);
    } else {
      setEducation((p) => p.map((x) => (x.id === eduOpen ? { ...eduForm, id: eduOpen } : x)));
    }
    setEduOpen(null);
    setEduForm(emptyEdu());
    setEduSubmitted(false);
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (loadFailed) {
      setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
      return;
    }
    if (expOpen || eduOpen) {
      setMessage({ text: "Save or cancel the open form first.", type: "error" });
      return;
    }
    if (!profile.name?.trim()) {
      setMessage({ text: "Name is required.", type: "error" });
      return;
    }
    setSaving(true);
    setMessage({ text: "", type: "" });
    const id = primaryPortfolio.id;
    try {
      const profilePayload = {
        ...profile,
        languages: (profile.languages || []).map(({ id: _i, ...r }) => r).filter((l) => l.name?.trim()),
      };
      const aboutPayload = {
        ...about,
        yearsOfExperience:
          about.yearsOfExperience === "" || about.yearsOfExperience == null
            ? null
            : Number(about.yearsOfExperience),
        highlights: normalizeHighlights(about.highlights).map(({ id: _i, iconManual, ...h }) => h),
      };
      const skillsPayload = skills
        .map(({ id: _i, iconManual, ...r }) => {
          const name = r.name?.trim() || "";
          const icon = (r.icon || "").trim() || resolveIconFromLabelSync(name);
          return { ...r, name, icon };
        })
        .filter((s) => s.name);
      const expPayload = experience.map(({ id: _i, ...r }) => r);
      const eduPayload = education.map(({ id: _i, ...r }) => ({
        ...r,
        institution: r.institution || r.school || "",
        endDate: r.currentlyStudying ? "" : r.endDate,
      }));

      const results = await Promise.all([
        fetch(`/api/portfolios/${id}/sections/profile`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(profilePayload),
        }),
        fetch(`/api/portfolios/${id}/sections/about`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(aboutPayload),
        }),
        fetch(`/api/portfolios/${id}/sections/skills`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(skillsPayload),
        }),
        fetch(`/api/portfolios/${id}/sections/experience`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(expPayload),
        }),
        fetch(`/api/portfolios/${id}/sections/education`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(eduPayload),
        }),
      ]);
      const bodies = await Promise.all(results.map((r) => r.json().catch(() => ({}))));
      const failed = bodies.find((b, i) => !results[i].ok || b.success === false);
      if (failed) {
        setMessage({ text: failed.error || "Some sections failed to save.", type: "error" });
      } else {
        setMessage({ text: "Profile & skills saved.", type: "success" });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading profile…" />;
  if (!primaryPortfolio) {
    return (
      <div className="builder-card p-10 text-center">
        <h2 className="text-xl font-bold text-ink mb-2">No portfolio yet</h2>
        <Link href="/" className={`${dashBtnPrimary} mt-4 inline-flex`}>Create Portfolio</Link>
      </div>
    );
  }

  const bio = about.summary || about.description || "";
  const bioCount = bio.length;
  const expErrors = validateExperience(expForm);
  const eduErrors = validateEducation(eduForm);

  return (
    <form onSubmit={handleSave} className="relative flex flex-col gap-5 pb-[68px]">
      <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_1fr] gap-5 items-start">
        {/* ── Left: identity ── */}
        <div className="builder-card p-6 md:p-[26px] space-y-6">
          <div>
            <div className="text-[15px] font-medium text-ink">Profile photo</div>
            <div className="text-[12.5px] text-muted mt-1">PNG or JPG, at least 600×600 · up to 2MB</div>
            <div className="mt-3 max-w-xs">
              <ImageUpload
                portfolioId={primaryPortfolio.id}
                value={profile.avatar}
                onChange={(url) => setP("avatar", url)}
                kind="image"
                label="Upload"
                hint="Square photo works best."
                shape="circle"
                icon={User}
                onError={(msg, type) => showToast?.(msg, type)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className={labelClass}>Full name <span className="text-danger">*</span></label>
              <input value={profile.name} onChange={(e) => setP("name", e.target.value)} placeholder="Jane Doe" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Headline</label>
              <input value={profile.headline} onChange={(e) => setP("headline", e.target.value)} placeholder="Product designer" className={inputClass} />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Tagline</label>
              <input value={profile.tagline} onChange={(e) => setP("tagline", e.target.value)} placeholder="One line that captures what you do" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none z-[1]" />
                <input value={profile.location} onChange={(e) => setP("location", e.target.value)} placeholder="City, Country" className={`${inputClass} builder-input-icon`} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Availability</label>
              <input value={profile.availability} onChange={(e) => setP("availability", e.target.value)} placeholder="Open to freelance" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none z-[1]" />
                <input type="email" value={profile.email} onChange={(e) => setP("email", e.target.value)} className={`${inputClass} builder-input-icon`} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none z-[1]" />
                <input value={profile.phone} onChange={(e) => setP("phone", e.target.value)} className={`${inputClass} builder-input-icon`} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Website</label>
              <div className="relative">
                <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none z-[1]" />
                <input value={profile.website} onChange={(e) => setP("website", e.target.value)} className={`${inputClass} builder-input-icon`} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Resume URL</label>
              <div className="relative">
                <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none z-[1]" />
                <input value={profile.resumeUrl} onChange={(e) => setP("resumeUrl", e.target.value)} className={`${inputClass} builder-input-icon`} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Years of experience</label>
              <input
                type="number"
                value={about.yearsOfExperience ?? ""}
                onChange={(e) => setA("yearsOfExperience", e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="5"
                className={inputClass}
              />
            </div>
            <div className="md:col-span-2">
              <div className="flex items-center mb-1.5">
                <label className={`${labelClass} !mb-0 flex-1`}>Bio</label>
              </div>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setA("summary", e.target.value)}
                placeholder="A short professional bio…"
                className={`${inputClass} !h-auto py-3 resize-vertical min-h-[110px]`}
              />
              <div className="text-[11.5px] text-muted font-medium mt-1.5">{bioCount} characters</div>
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Full description</label>
              <textarea
                rows={3}
                value={about.description || ""}
                onChange={(e) => setA("description", e.target.value)}
                placeholder="Longer story for your About section…"
                className={`${inputClass} !h-auto py-3 resize-vertical`}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Logo</label>
              <p className="text-[11.5px] text-muted mb-2">Nav, favicon, and social share.</p>
              <ImageUpload
                portfolioId={primaryPortfolio.id}
                value={profile.logo}
                onChange={(url) => setP("logo", url)}
                kind="portfolio-logo"
                label="Upload logo"
                hint="PNG or SVG — up to 2MB."
                onError={(msg, type) => showToast?.(msg, type)}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>About image</label>
              <ImageUpload
                portfolioId={primaryPortfolio.id}
                value={about.aboutImage || ""}
                onChange={(url) => setA("aboutImage", url)}
                kind="image"
                label="Upload"
                hint="Optional image for the About section."
                onError={(msg, type) => showToast?.(msg, type)}
              />
            </div>
          </div>

          {/* Highlights (kept — not in HTML mock, but required by app schema) */}
          <div>
            <div className="flex items-center mb-3">
              <div className="text-[15px] font-bold text-ink">Highlights</div>
              <div className="flex-1" />
              <div className="text-[12px] font-semibold text-muted">{(about.highlights || []).length} added</div>
            </div>
            <div className="space-y-2.5">
              <AnimatePresence initial={false}>
                {(about.highlights || []).map((h) => (
                  <motion.div
                    key={h.id}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex items-end gap-2 p-3 rounded-[14px] border border-border bg-[#fafbfe] dark:bg-white/[0.03]"
                  >
                    <IconPicker
                      label=""
                      value={h.icon || ""}
                      onChange={(icon) =>
                        setAbout((a) => ({
                          ...a,
                          highlights: a.highlights.map((x) => (x.id === h.id ? { ...x, icon } : x)),
                        }))
                      }
                    />
                    <div className="flex-1">
                      <input
                        value={h.text || ""}
                        onChange={(e) =>
                          setAbout((a) => ({
                            ...a,
                            highlights: a.highlights.map((x) => (x.id === h.id ? { ...x, text: e.target.value } : x)),
                          }))
                        }
                        placeholder="e.g. Led team of 10 engineers"
                        className={inputClass}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setAbout((a) => ({ ...a, highlights: a.highlights.filter((x) => x.id !== h.id) }))}
                      className="h-11 w-11 rounded-[13px] border border-border text-muted hover:text-danger grid place-items-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              <button
                type="button"
                onClick={() => setAbout((a) => ({ ...a, highlights: [...(a.highlights || []), newHighlight()] }))}
                className="builder-dashed w-full"
              >
                + Add highlight
              </button>
            </div>
          </div>

          {/* Languages */}
          <div>
            <div className="flex items-center mb-3">
              <div className="text-[15px] font-bold text-ink">Languages</div>
              <div className="flex-1" />
              <div className="text-[12px] font-semibold text-muted">{(profile.languages || []).length} added</div>
            </div>
            <div className="space-y-2.5">
              <AnimatePresence initial={false}>
                {(profile.languages || []).map((lang) => (
                  <motion.div
                    key={lang.id}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex items-end gap-2 p-3 rounded-[14px] border border-border bg-[#fafbfe] dark:bg-white/[0.03]"
                  >
                    <div className="flex-1">
                      <label className={labelClass}>Language</label>
                      <input
                        value={lang.name}
                        onChange={(e) =>
                          setProfile((p) => ({
                            ...p,
                            languages: p.languages.map((l) => (l.id === lang.id ? { ...l, name: e.target.value } : l)),
                          }))
                        }
                        className={inputClass}
                        placeholder="English"
                      />
                    </div>
                    <div className="w-36">
                      <label className={labelClass}>Level</label>
                      <select
                        value={lang.level}
                        onChange={(e) =>
                          setProfile((p) => ({
                            ...p,
                            languages: p.languages.map((l) => (l.id === lang.id ? { ...l, level: e.target.value } : l)),
                          }))
                        }
                        className={inputClass}
                      >
                        {LANGUAGE_LEVELS.map((lv) => <option key={lv}>{lv}</option>)}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProfile((p) => ({ ...p, languages: p.languages.filter((l) => l.id !== lang.id) }))}
                      className="h-11 w-11 rounded-[13px] border border-border text-muted hover:text-danger grid place-items-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              <button
                type="button"
                onClick={() => setProfile((p) => ({ ...p, languages: [...(p.languages || []), newLanguage()] }))}
                className="builder-dashed w-full"
              >
                + Add language
              </button>
            </div>
          </div>
        </div>

        {/* ── Right column ── */}
        <div className="flex flex-col gap-[18px]">
          {/* Skills */}
          <div id="skills" className="builder-card p-6">
            <div className="flex items-center">
              <div className="text-[15px] font-medium text-ink">Skills</div>
              <div className="flex-1" />
              <div className={`text-[12px] font-medium ${skills.length ? "text-accent" : "text-muted"}`}>
                {skills.length ? `${skills.length} skill${skills.length === 1 ? "" : "s"}` : "None yet"}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <input
                value={skillDraft}
                onChange={(e) => setSkillDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
                placeholder="Skill name (e.g. React)"
                className={`${inputClass} flex-1 min-w-[140px]`}
              />
              <input
                value={skillCategory}
                onChange={(e) => setSkillCategory(e.target.value)}
                placeholder="Category"
                className={`${inputClass} !w-[120px]`}
              />
              <select value={skillLevel} onChange={(e) => setSkillLevel(e.target.value)} className={`${inputClass} !w-[130px]`}>
                {SKILL_LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
              <button type="button" onClick={addSkill} className={dashBtnPrimary}>Add</button>
            </div>

            <div className="builder-well mt-4 p-3.5">
              <div className="text-[11px] font-medium text-muted mb-2.5">
                {skills.length ? "Your skills — click one to edit" : "Added skills will show here"}
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSkillEditId(skillEditId === s.id ? null : s.id)}
                    className={`inline-flex items-center gap-2 text-[13px] font-medium rounded-xl px-3.5 py-2.5 border transition-colors ${
                      skillEditId === s.id
                        ? "bg-accent-soft/60 border-accent text-accent"
                        : "bg-white dark:bg-[#171c2c] border-[#dfe3ef] dark:border-[#30374b] text-ink shadow-sm hover:border-accent/50"
                    }`}
                  >
                    <SavedMedia value={s.icon} label={s.name} size={16} />
                    <span>{s.name}</span>
                    {s.category ? (
                      <span className="text-[11px] text-muted">{s.category}</span>
                    ) : null}
                    <span className="text-[11px] text-muted pl-1 border-l border-[#e4e7f2] dark:border-white/10">
                      {s.level}
                    </span>
                  </button>
                ))}
                {!skills.length && (
                  <p className="text-[12.5px] text-muted py-1">No skills yet — type a name above and press Add.</p>
                )}
              </div>
            </div>

            {skillEditId && skills.some((s) => s.id === skillEditId) && (
              <SkillEditPanel
                skill={skills.find((s) => s.id === skillEditId)}
                onUpdate={(patch) => updateSkill(skillEditId, patch)}
                onRemove={() => {
                  setSkills((list) => list.filter((x) => x.id !== skillEditId));
                  setSkillEditId(null);
                }}
                onClose={() => setSkillEditId(null)}
              />
            )}
          </div>

          {/* Experience timeline */}
          <div id="experience" className="builder-card p-6">
            <div className="text-[15px] font-bold text-ink">Experience</div>
            <div className="mt-4">
              {experience.map((entry, idx) => (
                <div key={entry.id} className="flex gap-3.5 pb-[18px]">
                  <div className="flex flex-col items-center shrink-0">
                    <div className="w-3 h-3 rounded-full bg-accent border-[3px] border-[#dfe3fb] dark:border-accent/30" />
                    {(idx < experience.length - 1 || expOpen === "new") && (
                      <div className="flex-1 w-0.5 bg-[#ebedf7] dark:bg-white/10 mt-1 min-h-[24px]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    {expOpen === entry.id ? null : (
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-[11px] bg-white dark:bg-white/[0.06] border border-border grid place-items-center shrink-0 overflow-hidden">
                          {entry.logo ? (
                            <SavedCover src={entry.logo} className="w-full h-full object-cover" alt="" />
                          ) : (
                            <span className="text-[11px] font-bold text-accent">
                              {(entry.company || entry.role || "?").charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[13.5px] font-bold text-ink">{entry.role || "Untitled"}</div>
                          <div className="text-[12.5px] text-muted mt-0.5">
                            {entry.company || "Company"} · {periodLabel(entry)}
                          </div>
                        </div>
                        <button type="button" onClick={() => { setExpOpen(entry.id); setExpForm({ ...entry }); setExpSubmitted(false); }} className={dashBtnRowEdit}>Edit</button>
                        <button type="button" onClick={() => setExperience((p) => p.filter((x) => x.id !== entry.id))} className={dashBtnRowRemove}>Remove</button>
                      </div>
                    )}
                    {expOpen === entry.id && (
                      <ExpForm
                        form={expForm} setForm={setExpForm} errors={expErrors} showErrors={expSubmitted}
                        portfolioId={primaryPortfolio.id} onError={(m, t) => showToast?.(m, t)}
                        achInput={achInput} setAchInput={setAchInput}
                        onSave={commitExp} onCancel={() => { setExpOpen(null); setExpForm(emptyExp()); }}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
            {expOpen === "new" ? (
              <ExpForm
                form={expForm} setForm={setExpForm} errors={expErrors} showErrors={expSubmitted}
                portfolioId={primaryPortfolio.id} onError={(m, t) => showToast?.(m, t)}
                achInput={achInput} setAchInput={setAchInput}
                onSave={commitExp} onCancel={() => { setExpOpen(null); setExpForm(emptyExp()); }}
              />
            ) : (
              <button
                type="button"
                onClick={() => { setExpOpen("new"); setExpForm({ ...emptyExp(), id: Date.now() }); setExpSubmitted(false); }}
                className="builder-dashed w-full"
              >
                + Add experience
              </button>
            )}
          </div>

          {/* Education */}
          <div id="education" className="builder-card p-6">
            <div className="text-[15px] font-bold text-ink">Education</div>
            <div className="flex flex-col gap-2.5 mt-4">
              {education.map((entry) => (
                <div key={entry.id}>
                  {eduOpen === entry.id ? (
                    <EduForm
                      form={eduForm} setForm={setEduForm} errors={eduErrors} showErrors={eduSubmitted}
                      portfolioId={primaryPortfolio.id} onError={(m, t) => showToast?.(m, t)}
                      onSave={commitEdu} onCancel={() => { setEduOpen(null); setEduForm(emptyEdu()); }}
                    />
                  ) : (
                    <div className="flex items-center gap-3 px-3.5 py-3.5 rounded-[14px] bg-[#fafbfe] dark:bg-white/[0.03] border border-border">
                      <div className="w-9 h-9 rounded-[11px] bg-accent-soft text-accent grid place-items-center shrink-0 overflow-hidden">
                        {entry.logo ? (
                          <SavedCover src={entry.logo} className="w-full h-full object-cover rounded-[11px]" alt="" />
                        ) : (
                          <GraduationCap className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-bold text-ink truncate">{entry.degree || "Degree"}</div>
                        <div className="text-[11.5px] text-muted font-medium mt-0.5 truncate">
                          {entry.institution || entry.school || "School"}{eduPeriod(entry) ? ` · ${eduPeriod(entry)}` : ""}
                        </div>
                      </div>
                      <button type="button" onClick={() => { setEduOpen(entry.id); setEduForm({ ...entry }); setEduSubmitted(false); }} className={dashBtnRowEdit}>Edit</button>
                      <button type="button" onClick={() => setEducation((p) => p.filter((x) => x.id !== entry.id))} className={dashBtnRowRemove}>Remove</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {eduOpen === "new" ? (
              <div className="mt-3.5">
                <EduForm
                  form={eduForm} setForm={setEduForm} errors={eduErrors} showErrors={eduSubmitted}
                  portfolioId={primaryPortfolio.id} onError={(m, t) => showToast?.(m, t)}
                  onSave={commitEdu} onCancel={() => { setEduOpen(null); setEduForm(emptyEdu()); }}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => { setEduOpen("new"); setEduForm({ ...emptyEdu(), id: Date.now() }); setEduSubmitted(false); }}
                className="builder-dashed w-full mt-3.5"
              >
                + Add education
              </button>
            )}
          </div>
        </div>
      </div>

      {message.text && <MessageBanner text={message.text} type={message.type} />}
      <SaveBar saving={saving} saved={saved} saveLabel="Save all" />
    </form>
  );
}

function SkillEditPanel({ skill, onUpdate, onRemove, onClose }) {
  useAutoIcon({
    label: skill.name,
    iconManual: skill.iconManual,
    onSuggest: (icon) => onUpdate({ icon }),
  });

  return (
    <div className="mt-4 rounded-2xl bg-[#f7f8fd] dark:bg-white/[0.03] border border-border p-4 grid grid-cols-1 md:grid-cols-[auto_1fr_1fr] gap-3 items-end">
      <IconPicker
        label="Icon"
        value={skill.icon || ""}
        onChange={(icon, meta) => onUpdate({ icon, iconManual: meta?.manual ?? !!icon })}
      />
      <div>
        <label className={labelClass}>Name</label>
        <input
          value={skill.name || ""}
          onChange={(e) => onUpdate({ name: e.target.value })}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>Category</label>
        <input
          value={skill.category || ""}
          onChange={(e) => onUpdate({ category: e.target.value })}
          placeholder="e.g. Frontend"
          className={inputClass}
        />
      </div>
      <div className="md:col-span-2">
        <label className={labelClass}>Level</label>
        <select
          value={skill.level || "Intermediate"}
          onChange={(e) => onUpdate({ level: e.target.value })}
          className={inputClass}
        >
          {SKILL_LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="flex gap-2 md:justify-end">
        <button type="button" onClick={onClose} className={dashBtnSecondary}>Done</button>
        <button type="button" onClick={onRemove} className={dashBtnCardRemove}>Remove</button>
      </div>
    </div>
  );
}

function ExpForm({ form, setForm, errors, showErrors, portfolioId, onError, achInput, setAchInput, onSave, onCancel }) {
  const set = (field, val) => setForm((f) => ({ ...f, [field]: val }));
  const addAch = () => {
    const v = achInput.trim();
    if (!v) return;
    set("achievements", [...(form.achievements || []), v]);
    setAchInput("");
  };
  return (
    <div className="rounded-2xl bg-[#f7f8fd] dark:bg-white/[0.03] border border-border p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
      <div className="md:col-span-2">
        <ImageUpload portfolioId={portfolioId} value={form.logo} onChange={(url) => set("logo", url)}
          kind="experience-logo" label="Company logo" hint="Up to 2MB." autoLookupFrom={form.company} onError={onError} />
      </div>
      <div className="md:col-span-2">
        <label className={labelClass}>Role <span className="text-danger">*</span></label>
        <input value={form.role} onChange={(e) => set("role", e.target.value)} placeholder="Senior product designer"
          className={`${inputClass} ${showErrors && errors?.role ? "border-danger" : ""}`} />
        {showErrors && <FieldError msg={errors?.role} />}
      </div>
      <div className="md:col-span-2">
        <label className={labelClass}>Company <span className="text-danger">*</span></label>
        <input value={form.company} onChange={(e) => set("company", e.target.value)} placeholder="Northwind"
          className={`${inputClass} ${showErrors && errors?.company ? "border-danger" : ""}`} />
        {showErrors && <FieldError msg={errors?.company} />}
      </div>
      <div>
        <label className={labelClass}>Location</label>
        <input value={form.location || ""} onChange={(e) => set("location", e.target.value)} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Type</label>
        <select value={form.type || "Full-time"} onChange={(e) => set("type", e.target.value)} className={inputClass}>
          {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className={labelClass}>From</label>
        <MonthPicker value={form.startDate || ""} onChange={(v) => set("startDate", v)} placeholder="Start" />
      </div>
      <div>
        <label className={labelClass}>To</label>
        <MonthPicker value={form.endDate || ""} onChange={(v) => set("endDate", v)} placeholder="End" disabled={form.currentlyWorking} />
      </div>
      <button type="button" onClick={() => setForm((f) => ({ ...f, currentlyWorking: !f.currentlyWorking, endDate: !f.currentlyWorking ? "" : f.endDate }))}
        className="md:col-span-2 flex items-center gap-3 text-left">
        <div className={`w-10 h-[23px] rounded-[13px] relative shrink-0 ${form.currentlyWorking ? "bg-accent" : "bg-[#d6d9ea] dark:bg-white/20"}`}>
          <div className={`absolute top-[3px] w-[17px] h-[17px] rounded-full bg-white shadow-sm transition-[left] ${form.currentlyWorking ? "left-[20px]" : "left-[3px]"}`} />
        </div>
        <span className="text-[12.5px] font-semibold text-ink">I currently work here</span>
      </button>
      <div className="md:col-span-2">
        <label className={labelClass}>What you did</label>
        <textarea rows={3} value={form.description || ""} onChange={(e) => set("description", e.target.value)}
          className={`${inputClass} !h-auto py-3 resize-vertical`} placeholder="Outcomes with numbers if you have them" />
      </div>
      <div className="md:col-span-2 space-y-2">
        <label className={labelClass}>Key achievements</label>
        {(form.achievements || []).map((a, i) => (
          <div key={`${a}-${i}`} className="flex items-center gap-2 px-3 py-2 rounded-[12px] bg-white dark:bg-white/[0.04] border border-border text-[13px]">
            <span className="flex-1 text-ink">{a}</span>
            <button type="button" onClick={() => set("achievements", form.achievements.filter((_, j) => j !== i))} className="text-muted hover:text-danger"><X className="w-3.5 h-3.5" /></button>
          </div>
        ))}
        <div className="flex gap-2">
          <input value={achInput} onChange={(e) => setAchInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addAch(); } }}
            placeholder="e.g. Increased performance by 40%" className={`${inputClass} flex-1`} />
          <button type="button" onClick={addAch} className={dashBtnSecondary}><Plus className="w-3.5 h-3.5" /> Add</button>
        </div>
      </div>
      <div className="md:col-span-2 flex gap-2">
        <button type="button" onClick={onSave} className={dashBtnPrimary}>Save role</button>
        <button type="button" onClick={onCancel} className={dashBtnSecondary}>Cancel</button>
      </div>
    </div>
  );
}

function EduForm({ form, setForm, errors, showErrors, portfolioId, onError, onSave, onCancel }) {
  const set = (field, val) => setForm((f) => ({ ...f, [field]: val }));
  return (
    <div className="rounded-2xl bg-[#f7f8fd] dark:bg-white/[0.03] border border-border p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
      <div className="md:col-span-2">
        <ImageUpload portfolioId={portfolioId} value={form.logo} onChange={(url) => set("logo", url)}
          kind="image" label="School logo" hint="Optional" onError={onError} />
      </div>
      <div className="md:col-span-2">
        <label className={labelClass}>Degree or course</label>
        <input value={form.degree || ""} onChange={(e) => set("degree", e.target.value)} placeholder="MA Interaction Design" className={inputClass} />
      </div>
      <div className="md:col-span-2">
        <label className={labelClass}>Institution <span className="text-danger">*</span></label>
        <input value={form.institution || ""} onChange={(e) => set("institution", e.target.value)} placeholder="UdK Berlin"
          className={`${inputClass} ${showErrors && errors?.institution ? "border-danger" : ""}`} />
        {showErrors && <FieldError msg={errors?.institution} />}
      </div>
      <div>
        <label className={labelClass}>Field of study</label>
        <input value={form.field || ""} onChange={(e) => set("field", e.target.value)} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Location</label>
        <input value={form.location || ""} onChange={(e) => set("location", e.target.value)} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>From</label>
        <MonthPicker value={form.startDate || ""} onChange={(v) => set("startDate", v)} placeholder="Start" />
      </div>
      <div>
        <label className={labelClass}>To</label>
        <MonthPicker value={form.endDate || ""} onChange={(v) => set("endDate", v)} placeholder="End" disabled={form.currentlyStudying} />
      </div>
      <button type="button" onClick={() => setForm((f) => ({ ...f, currentlyStudying: !f.currentlyStudying, endDate: !f.currentlyStudying ? "" : f.endDate }))}
        className="md:col-span-2 flex items-center gap-3 text-left">
        <div className={`w-10 h-[23px] rounded-[13px] relative shrink-0 ${form.currentlyStudying ? "bg-accent" : "bg-[#d6d9ea] dark:bg-white/20"}`}>
          <div className={`absolute top-[3px] w-[17px] h-[17px] rounded-full bg-white shadow-sm transition-[left] ${form.currentlyStudying ? "left-[20px]" : "left-[3px]"}`} />
        </div>
        <span className="text-[12.5px] font-semibold text-ink">I currently study here</span>
      </button>
      <div>
        <label className={labelClass}>Grade / GPA</label>
        <input value={form.grade || ""} onChange={(e) => set("grade", e.target.value)} className={inputClass} />
      </div>
      <div className="md:col-span-2">
        <label className={labelClass}>Details</label>
        <textarea rows={2} value={form.description || ""} onChange={(e) => set("description", e.target.value)}
          className={`${inputClass} !h-auto py-3 resize-vertical`} />
      </div>
      <div className="md:col-span-2 flex gap-2">
        <button type="button" onClick={onSave} className={dashBtnPrimary}>Save</button>
        <button type="button" onClick={onCancel} className={dashBtnSecondary}>Cancel</button>
      </div>
    </div>
  );
}
