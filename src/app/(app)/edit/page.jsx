'use client';
import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  Save,
  Eye,
  LayoutTemplate,
  Type,
  Palette,
  Image as ImageIcon,
  Plus,
  Trash2,
  GripVertical,
  Monitor,
  Smartphone,
  Tablet,
  Undo,
  Redo,
  Settings2,
  CheckCircle2,
  AlertCircle,
  X,
  Globe,
  Upload,
  Loader2,
  ExternalLink,
  User,
  Code2,
  Briefcase,
  GraduationCap,
  MessageSquare,
  Link as LinkIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { getTemplateComponent } from "@/lib/template-registry";
import { SECTION_VALIDATORS, hasErrors, firstArrayError } from "@/lib/validations/frontend";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl text-sm font-medium ${
        type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
      }`}
    >
      {type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
      {message}
      <button onClick={onClose} className="ml-1 opacity-70 hover:opacity-100"><X className="w-3.5 h-3.5" /></button>
    </motion.div>
  );
}

// ─── Reusable mini-components ─────────────────────────────────────────────────

function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-zinc-400 dark:text-stone-500 uppercase tracking-wider">{label}</label>
      {children}
    </div>
  );
}

function DarkInput({ value, onChange, placeholder, type = "text" }) {
  return (
    <input
      type={type}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full text-sm p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 focus:bg-white dark:focus:bg-stone-800 focus:border-indigo-500 dark:focus:border-indigo-600 outline-none text-stone-900 dark:text-stone-50 placeholder:text-stone-400 dark:placeholder:text-stone-600 transition-all"
    />
  );
}

function DarkTextarea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      rows={rows}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full text-sm p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 focus:bg-white dark:focus:bg-stone-800 focus:border-indigo-500 dark:focus:border-indigo-600 outline-none resize-none text-stone-900 dark:text-stone-50 placeholder:text-stone-400 dark:placeholder:text-stone-600 transition-all"
    />
  );
}

function DarkSelect({ value, onChange, options }) {
  return (
    <select
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full text-sm p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 focus:bg-white dark:focus:bg-stone-800 focus:border-indigo-500 dark:focus:border-indigo-600 outline-none text-stone-900 dark:text-stone-50 transition-all cursor-pointer"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-white dark:bg-stone-900">{o.label}</option>
      ))}
    </select>
  );
}

// ─── Section editors ──────────────────────────────────────────────────────────

function HeroEditor({ profile, onChange }) {
  return (
    <div className="space-y-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Hero / Header</h3>
      <Field label="Full Name">
        <DarkInput value={profile.name} onChange={(v) => onChange({ ...profile, name: v })} placeholder="John Doe" />
      </Field>
      <Field label="Headline / Title">
        <DarkInput value={profile.headline} onChange={(v) => onChange({ ...profile, headline: v })} placeholder="Software Engineer" />
      </Field>
      <Field label="Tagline">
        <DarkInput value={profile.tagline} onChange={(v) => onChange({ ...profile, tagline: v })} placeholder="Building great products" />
      </Field>
      <Field label="Location">
        <DarkInput value={profile.location} onChange={(v) => onChange({ ...profile, location: v })} placeholder="San Francisco, CA" />
      </Field>
      <Field label="Email">
        <DarkInput value={profile.email} onChange={(v) => onChange({ ...profile, email: v })} placeholder="john@example.com" type="email" />
      </Field>
      <Field label="Phone">
        <DarkInput value={profile.phone} onChange={(v) => onChange({ ...profile, phone: v })} placeholder="+1 555 000 0000" />
      </Field>
      <Field label="Website">
        <DarkInput value={profile.website} onChange={(v) => onChange({ ...profile, website: v })} placeholder="https://johndoe.com" type="url" />
      </Field>
      <Field label="Avatar URL">
        <DarkInput value={profile.avatar} onChange={(v) => onChange({ ...profile, avatar: v })} placeholder="https://…/avatar.jpg" type="url" />
      </Field>
      <Field label="Cover Image URL">
        <DarkInput value={profile.coverImage} onChange={(v) => onChange({ ...profile, coverImage: v })} placeholder="https://…/cover.jpg" type="url" />
      </Field>
      <Field label="Availability">
        <DarkInput value={profile.availability} onChange={(v) => onChange({ ...profile, availability: v })} placeholder="Open to opportunities" />
      </Field>
    </div>
  );
}

function AboutEditor({ about, onChange }) {
  const updateHighlight = (i, val) => {
    const h = [...(about.highlights || [])];
    h[i] = val;
    onChange({ ...about, highlights: h });
  };
  const removeHighlight = (i) => {
    const h = [...(about.highlights || [])];
    h.splice(i, 1);
    onChange({ ...about, highlights: h });
  };
  const addHighlight = () => {
    onChange({ ...about, highlights: [...(about.highlights || []), ""] });
  };
  return (
    <div className="space-y-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">About Me</h3>
      <Field label="Summary">
        <DarkTextarea value={about.summary} onChange={(v) => onChange({ ...about, summary: v })} rows={4} placeholder="A short professional summary…" />
      </Field>
      <Field label="Description">
        <DarkTextarea value={about.description} onChange={(v) => onChange({ ...about, description: v })} rows={3} placeholder="Extended description…" />
      </Field>
      <Field label="Years of Experience">
        <DarkInput value={about.yearsOfExperience} onChange={(v) => onChange({ ...about, yearsOfExperience: v })} placeholder="5" type="number" />
      </Field>
      <Field label="Highlights">
        <div className="space-y-2">
          {(about.highlights || []).map((h, i) => (
            <div key={i} className="flex gap-2">
              <DarkInput value={h} onChange={(v) => updateHighlight(i, v)} placeholder={`Highlight ${i + 1}`} />
              <button onClick={() => removeHighlight(i)} className="text-zinc-500 hover:text-red-400 p-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button
            onClick={addHighlight}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors mt-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add highlight
          </button>
        </div>
      </Field>
    </div>
  );
}

function SkillsEditor({ skills, onChange }) {
  const levels = ["", "Beginner", "Intermediate", "Advanced", "Expert"];
  const add = () => onChange([...skills, { name: "", level: "", category: "", order: skills.length }]);
  const remove = (i) => onChange(skills.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(skills.map((s, idx) => idx === i ? { ...s, [field]: value } : s));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Skills</h3>
        <button onClick={add} className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>
      <div className="space-y-3">
        {skills.map((skill, i) => (
          <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">Skill {i + 1}</span>
              <button onClick={() => remove(i)} className="text-zinc-500 hover:text-red-400 transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <DarkInput value={skill.name} onChange={(v) => update(i, "name", v)} placeholder="e.g. React" />
            <div className="grid grid-cols-2 gap-2">
              <DarkSelect
                value={skill.level}
                onChange={(v) => update(i, "level", v)}
                options={levels.map((l) => ({ value: l, label: l || "Level…" }))}
              />
              <DarkInput value={skill.category} onChange={(v) => update(i, "category", v)} placeholder="Category" />
            </div>
          </div>
        ))}
        {skills.length === 0 && (
          <p className="text-xs text-zinc-600 text-center py-2">No skills. Click Add to start.</p>
        )}
      </div>
    </div>
  );
}

function ExperienceEditor({ experience, onChange }) {
  const add = () => onChange([...experience, { company: "", role: "", location: "", type: "", description: "", achievements: [], startDate: "", endDate: "", currentlyWorking: false, order: experience.length }]);
  const remove = (i) => onChange(experience.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(experience.map((e, idx) => idx === i ? { ...e, [field]: value } : e));
  const addAchievement = (i) => update(i, "achievements", [...(experience[i].achievements || []), ""]);
  const updateAchievement = (i, ai, val) => {
    const a = [...(experience[i].achievements || [])];
    a[ai] = val;
    update(i, "achievements", a);
  };
  const removeAchievement = (i, ai) => update(i, "achievements", (experience[i].achievements || []).filter((_, idx) => idx !== ai));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Experience</h3>
        <button onClick={add} className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>
      <div className="space-y-4">
        {experience.map((exp, i) => (
          <div key={i} className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">Job {i + 1}</span>
              <button onClick={() => remove(i)} className="text-zinc-500 hover:text-red-400 transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <DarkInput value={exp.role} onChange={(v) => update(i, "role", v)} placeholder="Job Title / Role" />
            <DarkInput value={exp.company} onChange={(v) => update(i, "company", v)} placeholder="Company name" />
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={exp.startDate} onChange={(v) => update(i, "startDate", v)} placeholder="Start Date" />
              <DarkInput value={exp.endDate} onChange={(v) => update(i, "endDate", v)} placeholder="End Date" />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id={`currently-${i}`}
                checked={exp.currentlyWorking || false}
                onChange={(e) => update(i, "currentlyWorking", e.target.checked)}
                className="accent-indigo-500"
              />
              <label htmlFor={`currently-${i}`} className="text-xs text-zinc-400">Currently working here</label>
            </div>
            <DarkInput value={exp.location} onChange={(v) => update(i, "location", v)} placeholder="Location" />
            <DarkInput value={exp.type} onChange={(v) => update(i, "type", v)} placeholder="Type (Full-time, Remote…)" />
            <DarkTextarea value={exp.description} onChange={(v) => update(i, "description", v)} placeholder="Role description…" rows={3} />
            <div>
              <p className="text-xs text-zinc-500 mb-2">Achievements</p>
              <div className="space-y-2">
                {(exp.achievements || []).map((a, ai) => (
                  <div key={ai} className="flex gap-2">
                    <DarkInput value={a} onChange={(v) => updateAchievement(i, ai, v)} placeholder={`Achievement ${ai + 1}`} />
                    <button onClick={() => removeAchievement(i, ai)} className="text-zinc-500 hover:text-red-400 p-2">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <button onClick={() => addAchievement(i)} className="flex items-center gap-1 text-xs text-zinc-500 hover:text-white transition-colors">
                  <Plus className="w-3 h-3" /> Add achievement
                </button>
              </div>
            </div>
          </div>
        ))}
        {experience.length === 0 && (
          <p className="text-xs text-zinc-600 text-center py-2">No experience entries. Click Add to start.</p>
        )}
      </div>
    </div>
  );
}

function EducationEditor({ education, onChange }) {
  const add = () => onChange([...education, { institution: "", degree: "", field: "", location: "", startDate: "", endDate: "", grade: "", description: "", order: education.length }]);
  const remove = (i) => onChange(education.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(education.map((e, idx) => idx === i ? { ...e, [field]: value } : e));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Education</h3>
        <button onClick={add} className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>
      <div className="space-y-4">
        {education.map((ed, i) => (
          <div key={i} className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">Education {i + 1}</span>
              <button onClick={() => remove(i)} className="text-zinc-500 hover:text-red-400 transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <DarkInput value={ed.institution} onChange={(v) => update(i, "institution", v)} placeholder="University / School" />
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={ed.degree} onChange={(v) => update(i, "degree", v)} placeholder="Degree" />
              <DarkInput value={ed.field} onChange={(v) => update(i, "field", v)} placeholder="Field of Study" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={ed.startDate} onChange={(v) => update(i, "startDate", v)} placeholder="Start Date" />
              <DarkInput value={ed.endDate} onChange={(v) => update(i, "endDate", v)} placeholder="End Date" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={ed.location} onChange={(v) => update(i, "location", v)} placeholder="Location" />
              <DarkInput value={ed.grade} onChange={(v) => update(i, "grade", v)} placeholder="Grade / GPA" />
            </div>
            <DarkTextarea value={ed.description} onChange={(v) => update(i, "description", v)} placeholder="Additional details…" rows={2} />
          </div>
        ))}
        {education.length === 0 && (
          <p className="text-xs text-zinc-600 text-center py-2">No education entries. Click Add to start.</p>
        )}
      </div>
    </div>
  );
}

function ProjectsEditor({ projects, onChange }) {
  const add = () => onChange([...projects, { title: "", slug: "", description: "", technologies: [], liveUrl: "", githubUrl: "", featured: false, startDate: "", endDate: "", order: projects.length }]);
  const remove = (i) => onChange(projects.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(projects.map((p, idx) => idx === i ? { ...p, [field]: value } : p));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Projects</h3>
        <button onClick={add} className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>
      <div className="space-y-4">
        {projects.map((proj, i) => (
          <div key={i} className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">Project {i + 1}</span>
              <button onClick={() => remove(i)} className="text-zinc-500 hover:text-red-400 transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <DarkInput value={proj.title} onChange={(v) => update(i, "title", v)} placeholder="Project Title" />
            <DarkTextarea value={proj.description} onChange={(v) => update(i, "description", v)} placeholder="Project description…" rows={3} />
            <DarkInput
              value={(proj.technologies || []).join(", ")}
              onChange={(v) => update(i, "technologies", v.split(",").map((t) => t.trim()).filter(Boolean))}
              placeholder="React, Node.js, MongoDB (comma separated)"
            />
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={proj.liveUrl} onChange={(v) => update(i, "liveUrl", v)} placeholder="Live URL" type="url" />
              <DarkInput value={proj.githubUrl} onChange={(v) => update(i, "githubUrl", v)} placeholder="GitHub URL" type="url" />
            </div>
            <DarkInput value={proj.thumbnail} onChange={(v) => update(i, "thumbnail", v)} placeholder="Thumbnail Image URL" type="url" />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id={`featured-${i}`}
                checked={proj.featured || false}
                onChange={(e) => update(i, "featured", e.target.checked)}
                className="accent-indigo-500"
              />
              <label htmlFor={`featured-${i}`} className="text-xs text-zinc-400">Featured project</label>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <p className="text-xs text-zinc-600 text-center py-2">No projects. Click Add to start.</p>
        )}
      </div>
    </div>
  );
}

function TestimonialsEditor({ testimonials, onChange }) {
  const add = () => onChange([...testimonials, { name: "", role: "", company: "", avatar: "", message: "", rating: 5, order: testimonials.length }]);
  const remove = (i) => onChange(testimonials.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(testimonials.map((t, idx) => idx === i ? { ...t, [field]: value } : t));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Testimonials</h3>
        <button onClick={add} className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>
      <div className="space-y-4">
        {testimonials.map((t, i) => (
          <div key={i} className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">Testimonial {i + 1}</span>
              <button onClick={() => remove(i)} className="text-zinc-500 hover:text-red-400 transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={t.name} onChange={(v) => update(i, "name", v)} placeholder="Reviewer Name" />
              <DarkInput value={t.role} onChange={(v) => update(i, "role", v)} placeholder="Role" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={t.company} onChange={(v) => update(i, "company", v)} placeholder="Company" />
              <DarkInput value={String(t.rating || 5)} onChange={(v) => update(i, "rating", Number(v))} placeholder="Rating (1-5)" type="number" />
            </div>
            <DarkTextarea value={t.message} onChange={(v) => update(i, "message", v)} placeholder="Testimonial message…" rows={3} />
            <DarkInput value={t.avatar} onChange={(v) => update(i, "avatar", v)} placeholder="Avatar URL" type="url" />
          </div>
        ))}
        {testimonials.length === 0 && (
          <p className="text-xs text-zinc-600 text-center py-2">No testimonials. Click Add to start.</p>
        )}
      </div>
    </div>
  );
}

function SocialLinksEditor({ socialLinks, onChange }) {
  const fields = [
    { key: "github", label: "GitHub" },
    { key: "linkedin", label: "LinkedIn" },
    { key: "twitter", label: "Twitter / X" },
    { key: "instagram", label: "Instagram" },
    { key: "youtube", label: "YouTube" },
    { key: "dribbble", label: "Dribbble" },
    { key: "behance", label: "Behance" },
    { key: "medium", label: "Medium" },
  ];
  return (
    <div className="space-y-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Social Links</h3>
      {fields.map(({ key, label }) => (
        <Field key={key} label={label}>
          <DarkInput
            value={socialLinks[key] || ""}
            onChange={(v) => onChange({ ...socialLinks, [key]: v })}
            placeholder={`https://${key}.com/…`}
            type="url"
          />
        </Field>
      ))}
    </div>
  );
}

// ─── Design / Typography helpers ──────────────────────────────────────────────

/** Convert camelCase key → "Title Case Label" */
function camelToLabel(key) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

/**
 * Infer input type from the key name.
 * Returns: "color" | "radius" | "font" | "number" | "text"
 */
function inferFieldType(key) {
  const lower = key.toLowerCase();
  if (lower.endsWith("color"))                       return "color";
  if (lower === "borderradius")                      return "radius";
  if (lower.endsWith("font"))                        return "font";
  if (lower === "fontsize")                          return "number";
  if (lower === "lineheight" || lower === "letterspacing") return "text";
  return "text";
}

const PRESET_PALETTES = [
  { name: "Amber",  primary: "#d97706", secondary: "#b45309", bg: "#faf9f6", text: "#1c1917" },
  { name: "Blue",   primary: "#2563eb", secondary: "#1d4ed8", bg: "#f8fafc", text: "#0f172a" },
  { name: "Rose",   primary: "#e11d48", secondary: "#be123c", bg: "#fff1f2", text: "#1c1917" },
  { name: "Teal",   primary: "#0d9488", secondary: "#0f766e", bg: "#f0fdfa", text: "#134e4a" },
  { name: "Violet", primary: "#7c3aed", secondary: "#6d28d9", bg: "#f5f3ff", text: "#1e1b4b" },
  { name: "Dark",   primary: "#f8fafc", secondary: "#e2e8f0", bg: "#0f172a", text: "#f8fafc" },
];

const FONT_OPTIONS = [
  { value: "", label: "Default (System)" },
  { value: "Inter", label: "Inter" },
  { value: "Poppins", label: "Poppins" },
  { value: "Playfair Display", label: "Playfair Display" },
  { value: "Lato", label: "Lato" },
  { value: "Roboto", label: "Roboto" },
  { value: "Montserrat", label: "Montserrat" },
  { value: "Merriweather", label: "Merriweather" },
  { value: "DM Sans", label: "DM Sans" },
];

// ─── Design panel ─────────────────────────────────────────────────────────────

function DesignPanel({ portfolio, setPortfolio }) {
  const c = portfolio.customization || {};
  const templateDefaults = portfolio.templateDefaultCustomization || {};
  const updateC = (key, value) =>
    setPortfolio((p) => ({ ...p, customization: { ...(p.customization || {}), [key]: value } }));

  // Derive color and radius fields from the template's defaultCustomization keys
  const colorFields = Object.keys(templateDefaults)
    .filter((k) => inferFieldType(k) === "color")
    .map((k) => ({ key: k, label: camelToLabel(k), defaultValue: String(templateDefaults[k] || "") }));

  const radiusKey = Object.keys(templateDefaults).find((k) => inferFieldType(k) === "radius");

  // Fallback if template metadata not yet loaded
  const displayColorFields = colorFields.length > 0
    ? colorFields
    : [
        { key: "primaryColor",    label: "Primary Color",    defaultValue: "#000000" },
        { key: "secondaryColor",  label: "Secondary Color",  defaultValue: "#333333" },
        { key: "backgroundColor", label: "Background Color", defaultValue: "#ffffff" },
        { key: "textColor",       label: "Text Color",       defaultValue: "#1a1a1a" },
        { key: "textMutedColor",  label: "Muted Text Color", defaultValue: "#666666" },
      ];

  // Preset palette — only apply keys that exist in this template's defaults
  const applyPreset = (palette) => {
    const patch = {};
    if ("primaryColor"    in templateDefaults) patch.primaryColor    = palette.primary;
    if ("secondaryColor"  in templateDefaults) patch.secondaryColor  = palette.secondary;
    if ("backgroundColor" in templateDefaults) patch.backgroundColor = palette.bg;
    if ("textColor"       in templateDefaults) patch.textColor       = palette.text;
    setPortfolio((p) => ({ ...p, customization: { ...(p.customization || {}), ...patch } }));
  };

  const currentRadius = parseInt(c[radiusKey] ?? c.borderRadius ?? "12") || 12;

  return (
    <div className="space-y-8">
      {/* Color Presets */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
          Color Presets
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_PALETTES.map((palette) => (
            <button
              key={palette.name}
              type="button"
              onClick={() => applyPreset(palette)}
              className="flex flex-col items-center gap-2 p-3 rounded-xl border border-stone-200 dark:border-stone-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:bg-stone-50 dark:hover:bg-stone-800 transition-all text-xs text-stone-600 dark:text-stone-300"
            >
              <div className="flex gap-1.5">
                <div className="w-5 h-5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: palette.primary }} />
                <div className="w-5 h-5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: palette.bg }} />
              </div>
              <span className="font-medium">{palette.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic color fields from template defaultCustomization */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
          Colors
        </h3>
        <div className="space-y-3">
          {displayColorFields.map(({ key, label, defaultValue }) => (
            <div
              key={key}
              className="flex items-center gap-3 p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/60"
            >
              <input
                type="color"
                value={c[key] || defaultValue || "#000000"}
                onChange={(e) => updateC(key, e.target.value)}
                className="w-9 h-9 rounded-lg cursor-pointer border-0 p-0.5 bg-transparent shrink-0"
                title={label}
              />
              <p className="flex-1 text-xs font-medium text-stone-700 dark:text-stone-200 truncate">{label}</p>
              <input
                type="text"
                value={c[key] || ""}
                onChange={(e) => updateC(key, e.target.value)}
                placeholder={defaultValue || "#000000"}
                className="w-24 text-xs font-mono px-2 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 outline-none focus:border-indigo-400 dark:focus:border-indigo-500"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Border Radius — only shown if template exposes that key */}
      {(radiusKey || !Object.keys(templateDefaults).length) && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              Border Radius
            </h3>
            <span className="text-xs font-mono text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded">
              {currentRadius}px
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="24"
            value={currentRadius}
            onChange={(e) => updateC(radiusKey || "borderRadius", `${e.target.value}px`)}
            className="w-full accent-indigo-500"
          />
          <div className="flex justify-between text-[10px] text-stone-400 dark:text-stone-500 mt-1">
            <span>Sharp</span><span>Rounded</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Typography panel ─────────────────────────────────────────────────────────

function TypographyPanel({ portfolio, setPortfolio }) {
  const c = portfolio.customization || {};
  const templateDefaults = portfolio.templateDefaultCustomization || {};
  const updateC = (key, value) =>
    setPortfolio((p) => ({ ...p, customization: { ...(p.customization || {}), [key]: value } }));

  // Derive font and size fields from template defaultCustomization keys
  const fontFields = Object.keys(templateDefaults).filter((k) => inferFieldType(k) === "font");
  const numberFields = Object.keys(templateDefaults).filter((k) => inferFieldType(k) === "number");
  const textFields = Object.keys(templateDefaults).filter(
    (k) => inferFieldType(k) === "text" && inferFieldType(k) !== "font"
  );

  // Fallback if template not yet loaded
  const hasDynamicFields = fontFields.length > 0 || numberFields.length > 0 || textFields.length > 0;
  const fallbackFontKeys  = ["headingFont", "bodyFont"];
  const fallbackSizeKeys  = ["fontSize", "lineHeight", "letterSpacing"];

  const displayFontKeys   = fontFields.length   > 0 ? fontFields   : fallbackFontKeys;
  const displaySizeKeys   = [
    ...(numberFields.length > 0 ? numberFields : hasDynamicFields ? [] : ["fontSize"]),
    ...(textFields.length   > 0 ? textFields   : hasDynamicFields ? [] : ["lineHeight", "letterSpacing"]),
  ];

  const sizeDefaults = { fontSize: "16", lineHeight: "1.6", letterSpacing: "0" };

  return (
    <div className="space-y-6">
      {/* Font selects */}
      {displayFontKeys.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
            Fonts
          </h3>
          <div className="space-y-4">
            {displayFontKeys.map((key) => (
              <Field key={key} label={camelToLabel(key)}>
                <DarkSelect
                  value={c[key] || ""}
                  onChange={(v) => updateC(key, v)}
                  options={FONT_OPTIONS}
                />
              </Field>
            ))}
          </div>
        </div>
      )}

      {/* Size / spacing inputs */}
      {displaySizeKeys.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
            Sizing
          </h3>
          <div className="space-y-4">
            {displaySizeKeys.map((key) => (
              <Field key={key} label={camelToLabel(key)}>
                <DarkInput
                  value={c[key] || ""}
                  onChange={(v) => updateC(key, v)}
                  placeholder={String(templateDefaults[key] ?? sizeDefaults[key] ?? "")}
                  type={inferFieldType(key) === "number" ? "number" : "text"}
                />
              </Field>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Media panel ──────────────────────────────────────────────────────────────

function MediaPanel({ portfolio, setPortfolio }) {
  const c = portfolio.customization || {};
  const updateC = (key, value) => setPortfolio((p) => ({ ...p, customization: { ...(p.customization || {}), [key]: value } }));

  return (
    <div className="space-y-6">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Media &amp; Branding</h3>
      <Field label="Logo URL">
        <DarkInput value={c.logoUrl || ""} onChange={(v) => updateC("logoUrl", v)} placeholder="https://…/logo.svg" type="url" />
      </Field>
      <Field label="Favicon URL">
        <DarkInput value={c.faviconUrl || ""} onChange={(v) => updateC("faviconUrl", v)} placeholder="https://…/favicon.ico" type="url" />
      </Field>
      <Field label="Open Graph Image URL">
        <DarkInput value={c.ogImageUrl || ""} onChange={(v) => updateC("ogImageUrl", v)} placeholder="https://…/og.jpg" type="url" />
        <p className="text-xs text-zinc-600 mt-1">Shown when sharing your portfolio on social media.</p>
      </Field>
      <Field label="Custom CSS">
        <textarea
          rows={6}
          value={c.customCss || ""}
          onChange={(e) => updateC("customCss", e.target.value)}
          placeholder={`/* Add custom CSS here */\n.hero { color: red; }`}
          className="w-full text-xs p-3 rounded-xl border border-white/10 bg-black/30 focus:bg-black/50 focus:border-white/30 outline-none resize-none text-zinc-300 font-mono transition-all"
        />
      </Field>
    </div>
  );
}

// ─── Settings panel ───────────────────────────────────────────────────────────

function SettingsPanel({ portfolio, setPortfolio, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  return (
    <div className="space-y-6">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Portfolio Settings</h3>

      <Field label="Portfolio Title">
        <DarkInput
          value={portfolio.title || ""}
          onChange={(v) => setPortfolio((p) => ({ ...p, title: v }))}
          placeholder="My Portfolio"
        />
      </Field>

      <Field label="URL Slug">
        <div className="flex items-center gap-2 p-3 rounded-xl border border-white/10 bg-black/20">
          <Globe className="w-4 h-4 text-zinc-500 shrink-0" />
          <span className="text-zinc-500 text-sm shrink-0">foliocraft.com/</span>
          <input
            type="text"
            value={portfolio.slug || ""}
            onChange={(e) => setPortfolio((p) => ({
              ...p,
              slug: e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
            }))}
            placeholder="your-slug"
            className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-zinc-600"
          />
        </div>
      </Field>

      <Field label="Description (SEO)">
        <DarkTextarea
          value={portfolio.description || ""}
          onChange={(v) => setPortfolio((p) => ({ ...p, description: v }))}
          placeholder="A short description for search engines…"
          rows={3}
        />
      </Field>

      <Field label="Status">
        <DarkSelect
          value={portfolio.status || "draft"}
          onChange={(v) => setPortfolio((p) => ({ ...p, status: v }))}
          options={[
            { value: "draft", label: "Draft" },
            { value: "published", label: "Published" },
            { value: "archived", label: "Archived" },
          ]}
        />
      </Field>

      <Field label="Visibility">
        <DarkSelect
          value={portfolio.visibility || "public"}
          onChange={(v) => setPortfolio((p) => ({ ...p, visibility: v }))}
          options={[
            { value: "public", label: "Public" },
            { value: "unlisted", label: "Unlisted" },
            { value: "private", label: "Private" },
          ]}
        />
      </Field>

      {/* Danger Zone */}
      <div className="pt-6 border-t border-white/10">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-red-500 mb-4">Danger Zone</h3>
        <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-xl">
          <p className="text-sm text-red-400 mb-3">Permanently delete this portfolio and its subdomain. This cannot be undone.</p>
          <button
            onClick={() => setConfirmDelete(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Delete Portfolio
          </button>
        </div>
      </div>

      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setConfirmDelete(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-zinc-900 border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-white mb-2">Delete Portfolio?</h3>
              <p className="text-sm text-zinc-400 mb-6">
                <strong className="text-zinc-200">&ldquo;{portfolio.title}&rdquo;</strong> and its subdomain will be permanently deleted.
              </p>
              <div className="flex gap-3">
                <button
                  className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5 text-sm font-medium transition-colors"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  onClick={onDelete}
                  disabled={deleting}
                >
                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Edit Page ───────────────────────────────────────────────────────────

export default function EditPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [portfolio, setPortfolio] = useState(null);
  const [activeTab, setActiveTab] = useState("hero");
  const [device, setDevice] = useState("desktop");

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => setToast({ message, type }), []);

  const TemplatePreview =
    getTemplateComponent(portfolio?.machineName ?? "elegance") || getTemplateComponent("elegance");

  // ── Load portfolio ─────────────────────────────────────────────────────────

  useEffect(() => {
    if (!id) { router.replace("/dashboard"); return; }

    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/portfolios/${id}`);
        if (res.status === 401 || res.status === 403) { router.replace("/login"); return; }
        if (!res.ok) { setNotFound(true); return; }
        const data = await res.json();
        setPortfolio(data.portfolio);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  // ── Save ──────────────────────────────────────────────────────────────────

  const handleSave = useCallback(async () => {
    if (!portfolio || saving) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/portfolios/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(portfolio),
      });
      const data = await res.json();
      if (res.ok) {
        setPortfolio(data.portfolio);
        showToast("Portfolio saved.", "success");
      } else {
        showToast(data.error || "Failed to save.", "error");
      }
    } catch {
      showToast("Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  }, [id, portfolio, saving, showToast]);

  // ── Publish ───────────────────────────────────────────────────────────────

  const handlePublish = useCallback(async () => {
    if (!portfolio || publishing) return;
    setPublishing(true);
    try {
      const res = await fetch(`/api/portfolios/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...portfolio, status: "published" }),
      });
      const data = await res.json();
      if (res.ok) {
        setPortfolio(data.portfolio);
        showToast("Portfolio published!", "success");
      } else {
        showToast(data.error || "Failed to publish.", "error");
      }
    } catch {
      showToast("Something went wrong.", "error");
    } finally {
      setPublishing(false);
    }
  }, [id, portfolio, publishing, showToast]);

  // ── Delete ────────────────────────────────────────────────────────────────

  const handleDelete = useCallback(async () => {
    try {
      const res = await fetch(`/api/portfolios/${id}`, { method: "DELETE" });
      if (res.ok) { router.push("/dashboard"); }
      else { showToast("Failed to delete portfolio.", "error"); }
    } catch {
      showToast("Something went wrong.", "error");
    }
  }, [id, router, showToast]);

  // Section config (must be before handleSaveSection so activeTabDetails exists)
  const CONTENT_SECTIONS = [
    { id: "hero",         icon: User,          label: "Profile / Hero" },
    { id: "about",        icon: Type,          label: "About Me" },
    { id: "skills",       icon: Code2,         label: "Skills" },
    { id: "experience",   icon: Briefcase,     label: "Experience" },
    { id: "education",    icon: GraduationCap, label: "Education" },
    { id: "projects",     icon: LayoutTemplate,label: "Projects" },
    { id: "testimonials", icon: MessageSquare, label: "Testimonials" },
    { id: "contact",      icon: LinkIcon,      label: "Social Links" },
  ];

  const SETTINGS_SECTIONS = [
    { id: "design",       icon: Palette,       label: "Design" },
    { id: "typography",   icon: Type,          label: "Typography" },
    { id: "media",        icon: ImageIcon,     label: "Media" },
    { id: "settings",     icon: Settings2,     label: "Settings" },
  ];

  const ALL_SECTIONS = [...CONTENT_SECTIONS, ...SETTINGS_SECTIONS];
  const activeTabDetails = ALL_SECTIONS.find(s => s.id === activeTab);

  // ── Save single section ───────────────────────────────────────────────────
  const [savingSection, setSavingSection] = useState(null);
  const TAB_TO_SECTION_KEY = {
    hero: "profile",
    about: "about",
    skills: "skills",
    experience: "experience",
    education: "education",
    projects: "projects",
    testimonials: "testimonials",
    contact: "socialLinks",
    design: "customization",
    typography: "customization",
    media: "customization",
    settings: "meta",
  };

  const handleSaveSection = useCallback(async () => {
    if (!portfolio || !activeTab || savingSection) return;
    const sectionKey = TAB_TO_SECTION_KEY[activeTab];
    if (!sectionKey) return;

    const validator = SECTION_VALIDATORS[sectionKey];
    if (validator && Array.isArray(portfolio[sectionKey])) {
      const errors = portfolio[sectionKey].map(validator);
      const firstErr = firstArrayError(errors);
      if (firstErr) {
        showToast(`${activeTabDetails?.label || "Section"}: ${firstErr}`, "error");
        return;
      }
    }

    setSavingSection(activeTab);
    try {
      let body;
      if (sectionKey === "meta") {
        body = {
          title: portfolio.title,
          description: portfolio.description,
          slug: portfolio.slug,
          status: portfolio.status,
          visibility: portfolio.visibility,
          templateId: portfolio.templateId,
        };
      } else {
        body = portfolio[sectionKey];
      }
      const res = await fetch(`/api/portfolios/${id}/sections/${sectionKey}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        setPortfolio(data.portfolio);
        showToast(`${activeTabDetails?.label || "Section"} saved.`, "success");
      } else {
        showToast(data.error || "Failed to save section.", "error");
      }
    } catch {
      showToast("Something went wrong.", "error");
    } finally {
      setSavingSection(null);
    }
  }, [id, portfolio, activeTab, savingSection, activeTabDetails?.label, showToast]);

  const getSectionSummary = (tabId) => {
    if (!portfolio) return "";
    switch (tabId) {
      case "hero": return portfolio.profile?.name ? "Profile set" : "Empty";
      case "about": return portfolio.about?.summary ? "About set" : "Empty";
      case "skills": return Array.isArray(portfolio.skills) ? `${portfolio.skills.length} skill(s)` : "Empty";
      case "experience": return Array.isArray(portfolio.experience) ? `${portfolio.experience.length} item(s)` : "Empty";
      case "education": return Array.isArray(portfolio.education) ? `${portfolio.education.length} item(s)` : "Empty";
      case "projects": return Array.isArray(portfolio.projects) ? `${portfolio.projects.length} project(s)` : "Empty";
      case "testimonials": return Array.isArray(portfolio.testimonials) ? `${portfolio.testimonials.length} item(s)` : "Empty";
      case "contact": return Object.values(portfolio.socialLinks || {}).some(v => v) ? "Links set" : "Empty";
      case "design":
      case "typography": return Object.keys(portfolio.customization || {}).length ? "Customized" : "Default";
      case "media": return portfolio.profile?.avatar ? "Media set" : "Empty";
      case "settings": return portfolio.title ? "Configured" : "Empty";
      default: return "";
    }
  };

  const viewUrl = portfolio?.slug ? getPortfolioSubdomainUrl(portfolio.slug) : null;

  if (loading) return <LoadingPage />;

  if (notFound) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-[#fafaf9] dark:bg-stone-950 text-stone-900 dark:text-stone-50 transition-colors">
        <h2 className="text-2xl font-bold mb-4">Portfolio Not Found</h2>
        <Button onClick={() => router.push("/dashboard")}>Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#fafaf9] dark:bg-stone-950 text-stone-900 dark:text-stone-50 overflow-hidden font-sans selection:bg-indigo-200 transition-colors">
      {/* Top Header – builder-like */}
      <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 transition-colors">
        <div className="flex items-center gap-6 min-w-0">
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2 text-sm font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
          <div className="h-4 w-px bg-stone-200 dark:bg-stone-800" />
          <div className="flex items-center gap-2 font-display font-semibold tracking-tight text-lg min-w-0">
            <LayoutTemplate className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span className="truncate">{portfolio?.title || "Portfolio Editor"}</span>
          </div>
          <span
            className={`ml-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border shrink-0 transition-colors ${
              portfolio?.status === "published"
                ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                : portfolio?.status === "archived"
                ? "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700"
                : "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800"
            }`}
          >
            {portfolio?.status || "draft"}
          </span>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center bg-stone-100 dark:bg-stone-800 rounded-lg p-1 border border-stone-200 dark:border-stone-700 transition-colors">
            {[
              { id: "desktop", icon: Monitor },
              { id: "tablet",  icon: Tablet },
              { id: "mobile",  icon: Smartphone },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d.id)}
                className={`p-1.5 rounded-md transition-all duration-200 ${
                  device === d.id
                    ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-50 shadow-sm border border-stone-200 dark:border-stone-600"
                    : "text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-600/60"
                }`}
              >
                <d.icon className="w-4 h-4" />
              </button>
            ))}
          </div>
          {viewUrl && (
            <button
              type="button"
              onClick={() => window.open(viewUrl, "_blank")}
              className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View live
            </button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-all"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save
          </Button>
          <Button
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-900/20 h-10 px-6 rounded-full border-0 transition-all"
            onClick={handlePublish}
            disabled={publishing}
          >
            {publishing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            {portfolio?.status === "published" ? "Update" : "Publish"}
          </Button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden transition-colors">
        {/* Left sidebar – sections table (edit one section at a time) */}
        <aside className="hidden lg:flex w-72 shrink-0 border-r border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex-col overflow-y-auto transition-colors">
          <div className="p-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-3 px-1">
              Content sections
            </h2>
            <div className="border border-stone-200 dark:border-stone-700 rounded-xl overflow-hidden mb-6">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-stone-50 dark:bg-stone-800/80 border-b border-stone-200 dark:border-stone-700">
                    <th className="px-3 py-2.5 font-semibold text-stone-600 dark:text-stone-400">Section</th>
                    <th className="px-3 py-2.5 font-semibold text-stone-600 dark:text-stone-400 w-20 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody>
                  {CONTENT_SECTIONS.map((tab) => (
                    <tr
                      key={tab.id}
                      className={`border-b border-stone-100 dark:border-stone-800 last:border-0 ${
                        activeTab === tab.id ? "bg-indigo-50/70 dark:bg-indigo-900/20" : "hover:bg-stone-50 dark:hover:bg-stone-800/50"
                      }`}
                    >
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className="flex items-center gap-2 w-full text-left"
                        >
                          <tab.icon className={`w-4 h-4 shrink-0 ${activeTab === tab.id ? "text-indigo-600 dark:text-indigo-400" : "text-stone-400 dark:text-stone-500"}`} />
                          <div>
                            <span className={`font-medium ${activeTab === tab.id ? "text-indigo-900 dark:text-indigo-200" : "text-stone-800 dark:text-stone-200"}`}>{tab.label}</span>
                            <span className="block text-[11px] text-stone-400 dark:text-stone-500">{getSectionSummary(tab.id)}</span>
                          </div>
                        </button>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-stone-200/80 dark:bg-stone-700 text-stone-700 dark:text-stone-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 hover:text-indigo-800 dark:hover:text-indigo-200 transition-colors"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-3 px-1">
              Appearance & settings
            </h2>
            <div className="border border-stone-200 dark:border-stone-700 rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-stone-50 dark:bg-stone-800/80 border-b border-stone-200 dark:border-stone-700">
                    <th className="px-3 py-2.5 font-semibold text-stone-600 dark:text-stone-400">Section</th>
                    <th className="px-3 py-2.5 font-semibold text-stone-600 dark:text-stone-400 w-20 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody>
                  {SETTINGS_SECTIONS.map((tab) => (
                    <tr
                      key={tab.id}
                      className={`border-b border-stone-100 dark:border-stone-800 last:border-0 ${
                        activeTab === tab.id ? "bg-indigo-50/70 dark:bg-indigo-900/20" : "hover:bg-stone-50 dark:hover:bg-stone-800/50"
                      }`}
                    >
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className="flex items-center gap-2 w-full text-left"
                        >
                          <tab.icon className={`w-4 h-4 shrink-0 ${activeTab === tab.id ? "text-indigo-600 dark:text-indigo-400" : "text-stone-400 dark:text-stone-500"}`} />
                          <div>
                            <span className={`font-medium ${activeTab === tab.id ? "text-indigo-900 dark:text-indigo-200" : "text-stone-800 dark:text-stone-200"}`}>{tab.label}</span>
                            <span className="block text-[11px] text-stone-400 dark:text-stone-500">{getSectionSummary(tab.id)}</span>
                          </div>
                        </button>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-stone-200/80 dark:bg-stone-700 text-stone-700 dark:text-stone-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 hover:text-indigo-800 dark:hover:text-indigo-200 transition-colors"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </aside>

        {/* Mobile/tab bar */}
        <div className="lg:hidden shrink-0 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-x-auto hide-scrollbar transition-colors">
          <div className="flex p-2 gap-2">
            {ALL_SECTIONS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-900 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800"
                    : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800"
                }`}
              >
                <tab.icon
                  className={`w-4 h-4 ${
                    activeTab === tab.id ? "text-indigo-700 dark:text-indigo-400" : "text-stone-400 dark:text-stone-500"
                  }`}
                />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Section edit panel – only the selected section */}
        <aside className="lg:w-[400px] bg-white dark:bg-stone-950 border-r border-stone-200 dark:border-stone-800 flex flex-col z-10 shrink-0 overflow-y-auto transition-colors">
          <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
            <h2 className="font-medium text-stone-900 dark:text-stone-100 truncate">
              Edit: {activeTabDetails?.label}
            </h2>
            <Button
              size="sm"
              onClick={handleSaveSection}
              disabled={savingSection !== null || !portfolio}
              className="shrink-0 h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold border-0"
            >
              {savingSection === activeTab ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Save section"
              )}
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.15 }}
              >
                {activeTab === "hero" && portfolio && (
                  <HeroEditor
                    profile={portfolio.profile || {}}
                    onChange={(val) => setPortfolio((p) => ({ ...p, profile: val }))}
                  />
                )}
                {activeTab === "about" && portfolio && (
                  <AboutEditor
                    about={portfolio.about || {}}
                    onChange={(val) => setPortfolio((p) => ({ ...p, about: val }))}
                  />
                )}
                {activeTab === "skills" && portfolio && (
                  <SkillsEditor
                    skills={portfolio.skills || []}
                    onChange={(val) => setPortfolio((p) => ({ ...p, skills: val }))}
                  />
                )}
                {activeTab === "experience" && portfolio && (
                  <ExperienceEditor
                    experience={portfolio.experience || []}
                    onChange={(val) => setPortfolio((p) => ({ ...p, experience: val }))}
                  />
                )}
                {activeTab === "education" && portfolio && (
                  <EducationEditor
                    education={portfolio.education || []}
                    onChange={(val) => setPortfolio((p) => ({ ...p, education: val }))}
                  />
                )}
                {activeTab === "projects" && portfolio && (
                  <ProjectsEditor
                    projects={portfolio.projects || []}
                    onChange={(val) => setPortfolio((p) => ({ ...p, projects: val }))}
                  />
                )}
                {activeTab === "testimonials" && portfolio && (
                  <TestimonialsEditor
                    testimonials={portfolio.testimonials || []}
                    onChange={(val) => setPortfolio((p) => ({ ...p, testimonials: val }))}
                  />
                )}
                {activeTab === "contact" && portfolio && (
                  <SocialLinksEditor
                    socialLinks={portfolio.socialLinks || {}}
                    onChange={(val) => setPortfolio((p) => ({ ...p, socialLinks: val }))}
                  />
                )}
                {activeTab === "design" && portfolio && (
                  <DesignPanel portfolio={portfolio} setPortfolio={setPortfolio} />
                )}
                {activeTab === "typography" && portfolio && (
                  <TypographyPanel portfolio={portfolio} setPortfolio={setPortfolio} />
                )}
                {activeTab === "media" && portfolio && (
                  <MediaPanel portfolio={portfolio} setPortfolio={setPortfolio} />
                )}
                {activeTab === "settings" && portfolio && (
                  <SettingsPanel portfolio={portfolio} setPortfolio={setPortfolio} onDelete={handleDelete} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </aside>

        {/* Preview canvas – device frames and viewport */}
        <main className="flex-1 min-w-0 bg-stone-300/50 dark:bg-stone-950/80 p-4 md:p-6 overflow-y-auto flex items-center justify-center min-h-0 transition-colors">
          <motion.div
            layout
            transition={{ duration: 0.25 }}
            className={`relative flex flex-col items-center justify-center w-full ${device === "mobile" ? "py-6" : device === "tablet" ? "py-8" : "min-h-[600px]"}`}
          >
            {/* Desktop: browser-style frame */}
            {device === "desktop" && (
              <div className="w-full max-w-5xl flex flex-col rounded-xl overflow-hidden border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 shadow-xl shadow-stone-900/10 dark:shadow-none transition-colors">
                <div className="flex items-center gap-3 px-4 py-2.5 border-b border-stone-200 dark:border-stone-700 bg-stone-50/90 dark:bg-stone-900/90 shrink-0">
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-red-400" />
                    <span className="w-3 h-3 rounded-full bg-amber-400" />
                    <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  </div>
                  <div className="flex-1 flex items-center justify-center min-w-0 px-4 py-2 rounded-lg bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-700 text-xs text-stone-500 dark:text-stone-400 font-mono truncate max-w-md mx-auto">
                    https://{portfolio?.slug || "yourname"}.foliocraft.com
                  </div>
                </div>
                <div className="bg-stone-100 dark:bg-stone-900 flex-1 overflow-y-auto min-h-[480px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ maxHeight: "calc(100vh - 12rem)" }}>
                  <div className="w-full min-h-full">
                    {TemplatePreview && portfolio ? (
                      <TemplatePreview
                        portfolio={portfolio}
                        customization={portfolio.customization || {}}
                        isDarkMode={portfolio.templateIsDarkMode ?? false}
                        previewViewport={device}
                      />
                    ) : (
                      <div className="p-12 text-stone-500 text-center text-sm">Add content on the left to see a live preview.</div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tablet: iPad Pro–style mockup with notch */}
            {device === "tablet" && (
              <div className="flex flex-col items-center">
                <div className="rounded-[2rem] p-3 bg-[#1c1c1e] border-[8px] border-[#2c2c2e] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.04)_inset]">
                  <div className="rounded-[1.5rem] overflow-hidden bg-black relative" style={{ width: 768 }}>
                    {/* Top notch (iPad Pro–style camera) */}
                    <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 w-[140px] h-[28px] rounded-b-[14px] bg-black flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full bg-stone-700 border border-stone-600" />
                    </div>
                    <div className="pt-10 shrink-0" />
                    <div className="bg-stone-100 dark:bg-stone-900 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ width: 768, maxHeight: "calc(100vh - 10rem)" }}>
                      <div style={{ width: 768, minHeight: "100%" }} className="min-w-0">
                        {TemplatePreview && portfolio ? (
                          <TemplatePreview
                            portfolio={portfolio}
                            customization={portfolio.customization || {}}
                            isDarkMode={portfolio.templateIsDarkMode ?? false}
                            previewViewport={device}
                          />
                        ) : (
                          <div className="p-8 text-stone-500 text-center text-sm">Add content to preview.</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-[10px] font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wider">iPad · 768px</p>
              </div>
            )}

            {/* Mobile: iPhone lock-screen style – sleek dark frame, full-bleed content, notch + home bar on top */}
            {device === "mobile" && (
              <div className="flex flex-col items-center">
                <div className="relative rounded-[3.5rem] p-1 pb-1.5 bg-[#2c2c2e] border-[6px] border-[#1f1f21] shadow-[0_40px_80px_-25px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <div className="rounded-[3rem] overflow-hidden bg-black relative" style={{ width: 390, height: "calc(100vh - 11rem)", minHeight: 640 }}>
                    {/* Full-height content – edge to edge, content runs under notch and home bar */}
                    <div className="absolute inset-0 bg-stone-100 dark:bg-stone-900 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ width: 390 }}>
                      <div style={{ width: 390, minHeight: "100%" }} className="min-w-0">
                        {TemplatePreview && portfolio ? (
                          <TemplatePreview
                            portfolio={portfolio}
                            customization={portfolio.customization || {}}
                            isDarkMode={portfolio.templateIsDarkMode ?? false}
                            previewViewport={device}
                          />
                        ) : (
                          <div className="p-8 text-stone-500 text-center text-sm min-h-full flex items-center justify-center">Add content to preview.</div>
                        )}
                      </div>
                    </div>
                    {/* Notch – prominent black pill cutout, absolute top z-index */}
                    <div className="absolute left-1/2 top-4 z-[100] -translate-x-1/2 w-[125px] h-[34px] rounded-[17px] bg-black shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06),0_2px_4px_rgba(0,0,0,0.3)] pointer-events-none" />
                    {/* Home indicator – thin white bar at very bottom */}
                    <div className="absolute left-0 right-0 bottom-3 z-[100] pointer-events-none flex justify-center">
                      <div className="w-36 h-1 rounded-full bg-white/90" />
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-[10px] font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wider">iPhone · 390px</p>
              </div>
            )}
          </motion.div>
        </main>
      </div>

      {/* Toast notifications */}
      <AnimatePresence>
        {toast && (
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
