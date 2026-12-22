'use client';
import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft, Save, Upload, Loader2, ExternalLink, GripVertical,
  Plus, Trash2, Monitor, Smartphone, Tablet, CheckCircle2, AlertCircle,
  X, Globe, ChevronDown, ChevronRight, User, Type, Code2, Briefcase,
  GraduationCap, LayoutTemplate, MessageSquare, Link as LinkIcon,
  Palette, Settings as SettingsIcon, Search, Layers,
  Home, Info, Phone, Award, Image as ImageIcon, Sparkles, BookOpen, Trophy, Package,
  MapPin, Mail, Calendar, AlignLeft, Star, Hash,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import TemplateCustomizationFields from "@/components/ui/TemplateCustomizationFields";
import { SECTION_VALIDATORS, hasErrors, firstArrayError } from "@/lib/validations/frontend";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";
import { APP_CONFIG } from "@/lib/config";
import { getCustomizationOverrides, buildColorPresetPatch } from "@/lib/template-customization";
import { resolvePortfolioLogo } from "@/lib/portfolio-brand-assets";
import {
  buildMetaTitle,
  buildMetaDescription,
  buildKeywords,
  buildOgTitle,
  buildOgDescription,
} from "@/lib/seo-autofill";
import { IPadMockup, IPhoneMockup } from "react-device-mockup";
import { useToast } from "@/components/ui/toast";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_SIZE_MB } from "@/lib/image-upload-limits";
import { AutoIconField } from "@/components/ui/AutoIconField";
import { IconPicker } from "@/components/ui/IconPicker";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { SavedCover, SavedMedia } from "@/components/ui/SavedMedia";
import { normalizeHighlight, normalizeTechnologies, resolveIconFromLabelSync } from "@/lib/icon-suggest";

const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// ─── Primitive UI ─────────────────────────────────────────────────────────────

// Right-panel specific inputs (lighter style)
const panelInput = "w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-900 dark:text-white text-[13px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition";

function PanelInput({ value, onChange, placeholder, type = "text" }) {
  return <input type={type} value={value ?? ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={panelInput} />;
}
function PanelTextarea({ value, onChange, placeholder, rows = 3 }) {
  return <textarea rows={rows} value={value ?? ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`${panelInput} resize-none`} />;
}
function PanelSelect({ value, onChange, options }) {
  return (
    <select value={value ?? ""} onChange={e => onChange(e.target.value)}
      className={`${panelInput} cursor-pointer`}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function PanelLabel({ children }) {
  return <label className="block text-[12px] font-medium text-slate-600 dark:text-slate-400 mb-1.5">{children}</label>;
}

function PanelGroup({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-slate-100 dark:border-slate-800 last:border-0">
      <button type="button" onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between py-3 px-4 text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors">
        {title}
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </div>
  );
}

// ─── Section editors ──────────────────────────────────────────────────────────

function Field({ label, icon: IconComp, children, hint, className = "" }) {
  return (
    <div className={`space-y-1.5 min-w-0 ${className}`}>
      {label ? (
        <label className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {IconComp ? <IconComp className="h-3.5 w-3.5 shrink-0 opacity-80" /> : null}
          <span>{label}</span>
        </label>
      ) : null}
      {children}
      {hint ? <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">{hint}</p> : null}
    </div>
  );
}

const darkInput =
  "w-full min-w-0 text-[13px] px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/60 focus:bg-white dark:focus:bg-slate-800 focus:border-accent outline-none text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all";

function DarkInput({ value, onChange, placeholder, type = "text", icon: IconComp, className = "" }) {
  return (
    <div className="relative min-w-0">
      {IconComp ? (
        <IconComp className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      ) : null}
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${darkInput} ${IconComp ? "builder-input-icon pl-10" : ""} ${className}`}
      />
    </div>
  );
}

function DarkTextarea({ value, onChange, placeholder, rows = 3, icon: IconComp }) {
  return (
    <div className="relative min-w-0">
      {IconComp ? (
        <IconComp className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
      ) : null}
      <textarea
        rows={rows}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${darkInput} resize-none ${IconComp ? "builder-input-icon pl-10" : ""}`}
      />
    </div>
  );
}

function DarkSelect({ value, onChange, options, icon: IconComp }) {
  return (
    <div className="relative min-w-0">
      {IconComp ? (
        <IconComp className="pointer-events-none absolute left-3 top-1/2 z-[1] h-4 w-4 -translate-y-1/2 text-slate-400" />
      ) : null}
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={`${darkInput} cursor-pointer appearance-none pr-9 ${IconComp ? "pl-10" : ""}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

function EditorListHeader({ title, onAdd, addLabel = "Add" }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</span>
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-accent hover:bg-accent-soft/60 transition-colors"
      >
        <Plus className="h-3.5 w-3.5" /> {addLabel}
      </button>
    </div>
  );
}

function HeroEditor({ profile, onChange, onAvatarUpload, onLogoUpload, avatarUploading, logoUploading }) {
  return (
    <div className="space-y-4">
      <Field label="Full name" icon={User}>
        <DarkInput icon={User} value={profile.name} onChange={(v) => onChange({ ...profile, name: v })} placeholder="John Doe" />
      </Field>
      <Field label="Headline" icon={Type}>
        <DarkInput icon={Briefcase} value={profile.headline} onChange={(v) => onChange({ ...profile, headline: v })} placeholder="Software Engineer" />
      </Field>
      <Field label="Tagline" icon={AlignLeft}>
        <DarkInput value={profile.tagline} onChange={(v) => onChange({ ...profile, tagline: v })} placeholder="Building great products" />
      </Field>
      <div className="grid grid-cols-1 gap-3">
        <Field label="Location" icon={MapPin}>
          <DarkInput icon={MapPin} value={profile.location} onChange={(v) => onChange({ ...profile, location: v })} placeholder="San Francisco, CA" />
        </Field>
        <Field label="Email" icon={Mail}>
          <DarkInput icon={Mail} value={profile.email} onChange={(v) => onChange({ ...profile, email: v })} placeholder="john@example.com" type="email" />
        </Field>
        <Field label="Phone" icon={Phone}>
          <DarkInput icon={Phone} value={profile.phone} onChange={(v) => onChange({ ...profile, phone: v })} placeholder="+1 555 000 0000" />
        </Field>
        <Field label="Website" icon={Globe}>
          <DarkInput icon={Globe} value={profile.website} onChange={(v) => onChange({ ...profile, website: v })} placeholder="https://johndoe.com" type="url" />
        </Field>
      </div>
      <Field label="Availability" icon={Calendar}>
        <DarkSelect
          icon={Calendar}
          value={profile.availability || ""}
          onChange={(v) => onChange({ ...profile, availability: v })}
          options={[
            { value: "", label: "Select availability" },
            { value: "Open to opportunities", label: "Open to opportunities" },
            { value: "Available for freelance", label: "Available for freelance" },
            { value: "Available for full-time", label: "Available for full-time" },
            { value: "Not currently available", label: "Not currently available" },
          ]}
        />
      </Field>
      <Field label="Avatar" icon={User}>
        <div className="flex items-center gap-3">
          {profile?.avatar ? (
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-slate-200 dark:border-slate-700">
              <img src={profile.avatar} alt="" className="h-full w-full object-cover" />
            </div>
          ) : (
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-dashed border-slate-300 text-xs text-slate-400 dark:border-slate-600">None</div>
          )}
          <label className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${avatarUploading ? "cursor-not-allowed opacity-60 border-slate-200 text-slate-400" : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"}`}>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { await onAvatarUpload(f); e.target.value = ""; } }} disabled={avatarUploading} className="hidden" />
            {avatarUploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {avatarUploading ? "Uploading…" : "Upload photo"}
          </label>
        </div>
      </Field>
      <Field label="Logo" icon={ImageIcon} hint="Used in navigation, browser tab, and social share.">
        <div className="flex items-center gap-3">
          {profile?.logo ? (
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
              <img src={profile.logo} alt="" className="h-full w-full object-contain" />
            </div>
          ) : (
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border-2 border-dashed border-slate-300 text-xs text-slate-400 dark:border-slate-600">Default</div>
          )}
          <label className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${logoUploading ? "cursor-not-allowed opacity-60 border-slate-200 text-slate-400" : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"}`}>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/x-icon" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { await onLogoUpload(f); e.target.value = ""; } }} disabled={logoUploading} className="hidden" />
            {logoUploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {logoUploading ? "Uploading…" : "Upload logo"}
          </label>
        </div>
      </Field>
    </div>
  );
}

const editorCard = "p-3 rounded-xl border border-slate-200/80 bg-white/55 dark:border-white/[0.08] dark:bg-white/[0.04] backdrop-blur-md space-y-2.5";
const emptyHint = "text-xs text-slate-400 dark:text-slate-500 text-center py-4";

function AboutEditor({ about, onChange }) {
  const highlights = (about.highlights || []).map(normalizeHighlight);
  const setHighlights = (next) => onChange({ ...about, highlights: next });
  const updateHighlight = (i, patch) => {
    setHighlights(highlights.map((h, idx) => (idx === i ? { ...h, ...patch } : h)));
  };

  return (
    <div className="space-y-4">
      <Field label="Summary" icon={AlignLeft}>
        <DarkTextarea icon={AlignLeft} value={about.summary} onChange={(v) => onChange({ ...about, summary: v })} rows={4} placeholder="A short professional summary…" />
      </Field>
      <Field label="Description" icon={Type}>
        <DarkTextarea value={about.description} onChange={(v) => onChange({ ...about, description: v })} rows={3} placeholder="Extended description…" />
      </Field>
      <Field label="Years of experience" icon={Hash}>
        <DarkInput
          icon={Hash}
          value={about.yearsOfExperience ?? ""}
          onChange={(v) => onChange({ ...about, yearsOfExperience: v === "" ? null : Number(v) || null })}
          placeholder="5"
          type="number"
        />
      </Field>
      <Field label="Highlights" icon={Star}>
        <div className="space-y-2.5">
          {highlights.map((h, i) => (
            <div key={i} className="flex items-end gap-2 rounded-xl border border-slate-200/80 bg-white/50 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
              <IconPicker label="" preset="general" value={h.icon || ""} onChange={(icon) => updateHighlight(i, { icon })} />
              <div className="min-w-0 flex-1">
                <DarkInput value={h.text || ""} onChange={(v) => updateHighlight(i, { text: v })} placeholder="e.g. Led a team of 10" />
              </div>
              <button
                type="button"
                onClick={() => setHighlights(highlights.filter((_, idx) => idx !== i))}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-400 transition-colors hover:text-red-500 dark:border-slate-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setHighlights([...highlights, { text: "", icon: "" }])}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2.5 text-xs font-medium text-slate-500 transition-colors hover:border-accent hover:text-accent dark:border-slate-600"
          >
            <Plus className="h-3.5 w-3.5" /> Add highlight
          </button>
        </div>
      </Field>
    </div>
  );
}

function SkillsEditor({ skills, onChange }) {
  const levels = ["", "Beginner", "Intermediate", "Advanced", "Expert"];
  const add = () => onChange([...skills, { name: "", level: "Intermediate", category: "", icon: "", order: skills.length }]);
  const remove = (i) => onChange(skills.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(skills.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));

  return (
    <div className="space-y-3">
      <EditorListHeader title="Skills" onAdd={add} />
      <div className="space-y-2.5">
        {skills.map((skill, i) => (
          <div key={i} className={editorCard}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Skill {i + 1}</span>
              <button type="button" onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <div className="flex items-end gap-2">
              <AutoIconField
                label=""
                preset="tech"
                value={skill.icon || ""}
                iconManual={skill.iconManual ?? Boolean(skill.icon)}
                suggestFrom={skill.name || ""}
                onChange={({ icon, iconManual }) =>
                  onChange(skills.map((s, idx) => (idx === i ? { ...s, icon, iconManual } : s)))
                }
                hint=""
              />
              <div className="min-w-0 flex-1 space-y-2">
                <DarkInput icon={Code2} value={skill.name} onChange={(v) => update(i, "name", v)} placeholder="e.g. React" />
                <div className="grid grid-cols-2 gap-2">
                  <DarkSelect value={skill.level || ""} onChange={(v) => update(i, "level", v)} options={levels.map((l) => ({ value: l, label: l || "Level…" }))} />
                  <DarkInput value={skill.category || ""} onChange={(v) => update(i, "category", v)} placeholder="Category" />
                </div>
              </div>
            </div>
          </div>
        ))}
        {skills.length === 0 && <p className={emptyHint}>No skills yet.</p>}
      </div>
    </div>
  );
}

function ExperienceEditor({ experience, onChange, portfolioId }) {
  const add = () => onChange([...experience, { company: "", role: "", logo: "", location: "", type: "", description: "", achievements: [], startDate: "", endDate: "", currentlyWorking: false, order: experience.length }]);
  const remove = (i) => onChange(experience.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(experience.map((e, idx) => (idx === i ? { ...e, [field]: value } : e)));
  const addAch = (i) => update(i, "achievements", [...(experience[i].achievements || []), ""]);
  const updateAch = (i, ai, val) => {
    const a = [...(experience[i].achievements || [])];
    a[ai] = val;
    update(i, "achievements", a);
  };
  const removeAch = (i, ai) => update(i, "achievements", (experience[i].achievements || []).filter((_, idx) => idx !== ai));

  return (
    <div className="space-y-3">
      <EditorListHeader title="Experience" onAdd={add} />
      <div className="space-y-3">
        {experience.map((exp, i) => (
          <div key={i} className={editorCard}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Job {i + 1}</span>
              <button type="button" onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <ImageUpload
              portfolioId={portfolioId}
              value={exp.logo || ""}
              onChange={(url) => update(i, "logo", url)}
              kind="experience-logo"
              label="Company logo"
              autoLookupFrom={exp.company || ""}
            />
            <DarkInput icon={Briefcase} value={exp.role} onChange={(v) => update(i, "role", v)} placeholder="Job title" />
            <DarkInput value={exp.company} onChange={(v) => update(i, "company", v)} placeholder="Company" />
            <div className="grid grid-cols-2 gap-2">
              <DarkInput icon={Calendar} value={exp.startDate} onChange={(v) => update(i, "startDate", v)} placeholder="Start date" />
              <DarkInput icon={Calendar} value={exp.endDate} onChange={(v) => update(i, "endDate", v)} placeholder="End date" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={exp.currentlyWorking || false} onChange={(e) => update(i, "currentlyWorking", e.target.checked)} className="accent-[var(--color-accent)]" />
              <span className="text-xs text-slate-500 dark:text-slate-400">Currently working here</span>
            </label>
            <DarkInput icon={MapPin} value={exp.location} onChange={(v) => update(i, "location", v)} placeholder="Location" />
            <DarkTextarea value={exp.description} onChange={(v) => update(i, "description", v)} placeholder="Description…" rows={2} />
            <div>
              <p className="mb-1.5 text-[11px] text-slate-400">Achievements</p>
              <div className="space-y-1.5">
                {(exp.achievements || []).map((a, ai) => (
                  <div key={ai} className="flex gap-2">
                    <DarkInput value={a} onChange={(v) => updateAch(i, ai, v)} placeholder={`Achievement ${ai + 1}`} />
                    <button type="button" onClick={() => removeAch(i, ai)} className="p-1 text-slate-400 hover:text-red-500"><Trash2 className="h-3 w-3" /></button>
                  </div>
                ))}
                <button type="button" onClick={() => addAch(i)} className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
                  <Plus className="h-3 w-3" /> Add achievement
                </button>
              </div>
            </div>
          </div>
        ))}
        {experience.length === 0 && <p className={emptyHint}>No experience yet.</p>}
      </div>
    </div>
  );
}

function EducationEditor({ education, onChange, portfolioId }) {
  const add = () => onChange([...education, { institution: "", logo: "", degree: "", field: "", location: "", startDate: "", endDate: "", grade: "", description: "", order: education.length }]);
  const remove = (i) => onChange(education.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(education.map((e, idx) => (idx === i ? { ...e, [field]: value } : e)));

  return (
    <div className="space-y-3">
      <EditorListHeader title="Education" onAdd={add} />
      <div className="space-y-3">
        {education.map((ed, i) => (
          <div key={i} className={editorCard}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Education {i + 1}</span>
              <button type="button" onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <ImageUpload
              portfolioId={portfolioId}
              value={ed.logo || ""}
              onChange={(url) => update(i, "logo", url)}
              kind="education-logo"
              label="School logo"
              autoLookupFrom={ed.institution || ""}
              logoLookup="education"
            />
            <DarkInput icon={GraduationCap} value={ed.institution} onChange={(v) => update(i, "institution", v)} placeholder="University / School" />
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={ed.degree} onChange={(v) => update(i, "degree", v)} placeholder="Degree" />
              <DarkInput value={ed.field} onChange={(v) => update(i, "field", v)} placeholder="Field" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <DarkInput icon={Calendar} value={ed.startDate} onChange={(v) => update(i, "startDate", v)} placeholder="Start" />
              <DarkInput icon={Calendar} value={ed.endDate} onChange={(v) => update(i, "endDate", v)} placeholder="End" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <DarkInput icon={MapPin} value={ed.location} onChange={(v) => update(i, "location", v)} placeholder="Location" />
              <DarkInput value={ed.grade} onChange={(v) => update(i, "grade", v)} placeholder="Grade / GPA" />
            </div>
            <DarkTextarea value={ed.description} onChange={(v) => update(i, "description", v)} placeholder="Details…" rows={2} />
          </div>
        ))}
        {education.length === 0 && <p className={emptyHint}>No education yet.</p>}
      </div>
    </div>
  );
}

/** Keeps the raw text while focused — re-deriving it from the parsed list eats commas and spaces. */
function TechInput({ value, onChange }) {
  const [draft, setDraft] = useState(null);
  return (
    <div onBlur={() => setDraft(null)}>
      <DarkInput
        icon={Code2}
        value={draft ?? value}
        onChange={(v) => { setDraft(v); onChange(v); }}
        placeholder="React, Node.js (comma-separated)"
      />
    </div>
  );
}

function ProjectsEditor({ projects, onChange, portfolioId }) {
  const add = () => onChange([...projects, { title: "", slug: "", description: "", thumbnail: "", technologies: [], liveUrl: "", githubUrl: "", featured: false, order: projects.length }]);
  const remove = (i) => onChange(projects.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(projects.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)));
  const techLabel = (list) => normalizeTechnologies(list).map((t) => t.name).join(", ");
  const parseTechs = (v, previous = []) => {
    const prevByName = new Map(
      normalizeTechnologies(previous).map((t) => [t.name.toLowerCase(), t.icon || ""])
    );
    return v
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .map((name) => ({
        name,
        icon: prevByName.get(name.toLowerCase()) || resolveIconFromLabelSync(name) || "",
      }));
  };

  return (
    <div className="space-y-3">
      <EditorListHeader title="Projects" onAdd={add} />
      <div className="space-y-3">
        {projects.map((proj, i) => (
          <div key={i} className={editorCard}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Project {i + 1}</span>
              <button type="button" onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            {proj.thumbnail ? (
              <div className="h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                <SavedCover src={proj.thumbnail} className="w-full h-full object-cover" alt="" />
              </div>
            ) : null}
            <ImageUpload
              portfolioId={portfolioId}
              value={proj.thumbnail || ""}
              onChange={(url) => update(i, "thumbnail", url)}
              kind="project-thumbnail"
              label="Cover image"
            />
            <DarkInput icon={Layers} value={proj.title} onChange={(v) => update(i, "title", v)} placeholder="Project title" />
            <DarkTextarea value={proj.description} onChange={(v) => update(i, "description", v)} placeholder="Description…" rows={2} />
            <TechInput
              value={techLabel(proj.technologies)}
              onChange={(v) => update(i, "technologies", parseTechs(v, proj.technologies))}
            />
            {normalizeTechnologies(proj.technologies).length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {normalizeTechnologies(proj.technologies).map((tech) => (
                  <span
                    key={tech.name}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] text-slate-600 dark:text-slate-300"
                  >
                    <SavedMedia value={tech.icon} label={tech.name} size={12} />
                    {tech.name}
                  </span>
                ))}
              </div>
            ) : null}
            <div className="grid grid-cols-1 gap-2">
              <DarkInput icon={Globe} value={proj.liveUrl} onChange={(v) => update(i, "liveUrl", v)} placeholder="Live URL" type="url" />
              <DarkInput icon={LinkIcon} value={proj.githubUrl} onChange={(v) => update(i, "githubUrl", v)} placeholder="GitHub URL" type="url" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={proj.featured || false} onChange={(e) => update(i, "featured", e.target.checked)} className="accent-[var(--color-accent)]" />
              <span className="text-xs text-slate-500 dark:text-slate-400">Featured project</span>
            </label>
          </div>
        ))}
        {projects.length === 0 && <p className={emptyHint}>No projects yet.</p>}
      </div>
    </div>
  );
}

function TestimonialsEditor({ testimonials, onChange, portfolioId }) {
  const add = () => onChange([...testimonials, { name: "", role: "", company: "", avatar: "", message: "", rating: 5, order: testimonials.length }]);
  const remove = (i) => onChange(testimonials.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(testimonials.map((t, idx) => (idx === i ? { ...t, [field]: value } : t)));

  return (
    <div className="space-y-3">
      <EditorListHeader title="Testimonials" onAdd={add} />
      <div className="space-y-3">
        {testimonials.map((t, i) => (
          <div key={i} className={editorCard}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Testimonial {i + 1}</span>
              <button type="button" onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <ImageUpload
              portfolioId={portfolioId}
              value={t.avatar || ""}
              onChange={(url) => update(i, "avatar", url)}
              kind="testimonial-avatar"
              label="Avatar"
              shape="circle"
            />
            <div className="grid grid-cols-1 gap-2">
              <DarkInput icon={User} value={t.name} onChange={(v) => update(i, "name", v)} placeholder="Name" />
              <DarkInput icon={Briefcase} value={t.role} onChange={(v) => update(i, "role", v)} placeholder="Role" />
              <DarkInput value={t.company} onChange={(v) => update(i, "company", v)} placeholder="Company" />
              <DarkInput icon={Star} value={String(t.rating || 5)} onChange={(v) => update(i, "rating", Number(v))} placeholder="Rating" type="number" />
            </div>
            <DarkTextarea value={t.message} onChange={(v) => update(i, "message", v)} placeholder="Message…" rows={2} />
          </div>
        ))}
        {testimonials.length === 0 && <p className={emptyHint}>No testimonials yet.</p>}
      </div>
    </div>
  );
}

function PublicationsEditor({ publications, onChange, portfolioId }) {
  const add = () => onChange([...publications, { title: "", publisher: "", author: "", url: "", date: "", description: "", thumbnail: "", order: publications.length }]);
  const remove = (i) => onChange(publications.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(publications.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)));

  return (
    <div className="space-y-3">
      <EditorListHeader title="Publications" onAdd={add} />
      <div className="space-y-3">
        {publications.map((pub, i) => (
          <div key={i} className={editorCard}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Publication {i + 1}</span>
              <button type="button" onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <ImageUpload
              portfolioId={portfolioId}
              value={pub.thumbnail || ""}
              onChange={(url) => update(i, "thumbnail", url)}
              kind="publication-thumbnail"
              label="Thumbnail"
            />
            <DarkInput icon={BookOpen} value={pub.title} onChange={(v) => update(i, "title", v)} placeholder="Title" />
            <div className="grid grid-cols-1 gap-2">
              <DarkInput value={pub.publisher} onChange={(v) => update(i, "publisher", v)} placeholder="Publisher" />
              <DarkInput icon={User} value={pub.author} onChange={(v) => update(i, "author", v)} placeholder="Author(s)" />
              <DarkInput icon={LinkIcon} value={pub.url} onChange={(v) => update(i, "url", v)} placeholder="URL" type="url" />
              <DarkInput icon={Calendar} value={pub.date} onChange={(v) => update(i, "date", v)} placeholder="YYYY-MM" />
            </div>
            <DarkTextarea value={pub.description} onChange={(v) => update(i, "description", v)} placeholder="Summary…" rows={2} />
          </div>
        ))}
        {publications.length === 0 && <p className={emptyHint}>No publications yet.</p>}
      </div>
    </div>
  );
}

function ServicesEditor({ services, onChange }) {
  const add = () => onChange([...services, { title: "", description: "", price: "", priceUnit: "", timeline: "", ctaUrl: "", icon: "", order: services.length, hidden: false }]);
  const remove = (i) => onChange(services.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(services.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));

  return (
    <div className="space-y-3">
      <EditorListHeader title="Services" onAdd={add} />
      <div className="space-y-3">
        {services.map((svc, i) => (
          <div key={i} className={editorCard}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Service {i + 1}</span>
              <button type="button" onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <div className="flex items-end gap-2">
              <AutoIconField
                label=""
                preset="services"
                value={svc.icon || ""}
                iconManual={svc.iconManual ?? Boolean(svc.icon)}
                suggestFrom={svc.title || ""}
                onChange={({ icon, iconManual }) => onChange(services.map((s, idx) => (idx === i ? { ...s, icon, iconManual } : s)))}
                hint=""
              />
              <div className="min-w-0 flex-1">
                <DarkInput value={svc.title} onChange={(v) => update(i, "title", v)} placeholder="Service title" />
              </div>
            </div>
            <DarkTextarea value={svc.description} onChange={(v) => update(i, "description", v)} placeholder="What you offer…" rows={2} />
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={svc.price} onChange={(v) => update(i, "price", v)} placeholder="Price" />
              <DarkInput value={svc.priceUnit} onChange={(v) => update(i, "priceUnit", v)} placeholder="Unit (e.g. /hr)" />
            </div>
            <div className="grid grid-cols-1 gap-2">
              <DarkInput icon={Calendar} value={svc.timeline} onChange={(v) => update(i, "timeline", v)} placeholder="Timeline" />
              <DarkInput icon={LinkIcon} value={svc.ctaUrl} onChange={(v) => update(i, "ctaUrl", v)} placeholder="CTA URL" type="url" />
            </div>
          </div>
        ))}
        {services.length === 0 && <p className={emptyHint}>No services yet.</p>}
      </div>
    </div>
  );
}

function CredentialsEditor({ certifications, achievements, onChangeCerts, onChangeAchs, portfolioId }) {
  const addCert = () => onChangeCerts([...(certifications || []), { title: "", issuer: "", logo: "", credentialUrl: "", issueDate: "", expiryDate: "", order: (certifications || []).length }]);
  const removeCert = (i) => onChangeCerts(certifications.filter((_, idx) => idx !== i));
  const updateCert = (i, field, value) => onChangeCerts(certifications.map((c, idx) => (idx === i ? { ...c, [field]: value } : c)));

  const addAch = () => onChangeAchs([...(achievements || []), { title: "", organization: "", date: "", description: "", order: (achievements || []).length }]);
  const removeAch = (i) => onChangeAchs(achievements.filter((_, idx) => idx !== i));
  const updateAch = (i, field, value) => onChangeAchs(achievements.map((a, idx) => (idx === i ? { ...a, [field]: value } : a)));

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <EditorListHeader title="Certifications" onAdd={addCert} />
        {(certifications || []).map((cert, i) => (
          <div key={i} className={editorCard}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Certificate {i + 1}</span>
              <button type="button" onClick={() => removeCert(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <ImageUpload
              portfolioId={portfolioId}
              value={cert.logo || ""}
              onChange={(url) => updateCert(i, "logo", url)}
              kind="certification-logo"
              label="Issuer logo"
              autoLookupFrom={cert.issuer || ""}
            />
            <DarkInput icon={Award} value={cert.title} onChange={(v) => updateCert(i, "title", v)} placeholder="Certificate title" />
            <DarkInput value={cert.issuer} onChange={(v) => updateCert(i, "issuer", v)} placeholder="Issuer" />
            <div className="grid grid-cols-1 gap-2">
              <DarkInput icon={Calendar} value={cert.issueDate} onChange={(v) => updateCert(i, "issueDate", v)} placeholder="Issued (YYYY-MM)" />
              <DarkInput icon={Calendar} value={cert.expiryDate} onChange={(v) => updateCert(i, "expiryDate", v)} placeholder="Expires" />
              <DarkInput icon={LinkIcon} value={cert.credentialUrl} onChange={(v) => updateCert(i, "credentialUrl", v)} placeholder="Credential URL" type="url" />
            </div>
          </div>
        ))}
        {(certifications || []).length === 0 && <p className={emptyHint}>No certifications yet.</p>}
      </div>

      <div className="space-y-3">
        <EditorListHeader title="Achievements" onAdd={addAch} />
        {(achievements || []).map((ach, i) => (
          <div key={i} className={editorCard}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Achievement {i + 1}</span>
              <button type="button" onClick={() => removeAch(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <DarkInput icon={Trophy} value={ach.title} onChange={(v) => updateAch(i, "title", v)} placeholder="Achievement title" />
            <DarkInput value={ach.organization} onChange={(v) => updateAch(i, "organization", v)} placeholder="Organization" />
            <DarkInput icon={Calendar} value={ach.date} onChange={(v) => updateAch(i, "date", v)} placeholder="Date (YYYY-MM)" />
            <DarkTextarea value={ach.description} onChange={(v) => updateAch(i, "description", v)} placeholder="Details…" rows={2} />
          </div>
        ))}
        {(achievements || []).length === 0 && <p className={emptyHint}>No achievements yet.</p>}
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
  const customLinks = Array.isArray(socialLinks?.customLinks) ? socialLinks.customLinks : [];
  const updateCustom = (idx, patch) => {
    const next = [...customLinks];
    next[idx] = { ...(next[idx] || {}), ...patch };
    onChange({ ...socialLinks, customLinks: next });
  };

  return (
    <div className="space-y-3">
      {fields.map(({ key, label }) => (
        <Field key={key} label={label} icon={LinkIcon}>
          <DarkInput
            icon={Globe}
            value={socialLinks[key] || ""}
            onChange={(v) => onChange({ ...socialLinks, [key]: v })}
            placeholder={`https://${key}.com/`}
            type="url"
          />
        </Field>
      ))}
      <div className="space-y-2.5 pt-1">
        <EditorListHeader
          title="Custom links"
          onAdd={() => onChange({ ...socialLinks, customLinks: [...customLinks, { label: "", url: "", icon: "", iconManual: false }] })}
          addLabel="Add link"
        />
        {customLinks.map((link, idx) => (
          <div key={idx} className={editorCard}>
            <AutoIconField
              label="Icon"
              preset="links"
              value={link?.icon || ""}
              iconManual={link?.iconManual ?? Boolean(link?.icon)}
              suggestFrom={link?.label || ""}
              onChange={({ icon, iconManual }) => updateCustom(idx, { icon, iconManual })}
              hint=""
            />
            <DarkInput value={link?.label || ""} onChange={(v) => updateCustom(idx, { label: v })} placeholder="Label" />
            <DarkInput icon={Globe} value={link?.url || ""} onChange={(v) => updateCustom(idx, { url: v })} placeholder="URL" type="url" />
            <button
              type="button"
              onClick={() => onChange({ ...socialLinks, customLinks: customLinks.filter((_, i) => i !== idx) })}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors"
            >
              <Trash2 className="h-3 w-3" /> Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── General Settings Panel (right panel — matches screenshot) ─────────────────

function presetSwatchColors(preset) {
  const values = Object.values(preset?.customization || {}).filter(
    (v) => typeof v === "string" && /^#/.test(v)
  );
  return values.slice(0, 3);
}

function GeneralSettingsPanel({ portfolio, setPortfolio, onLogoUpload, logoUploading, panelTab = "general" }) {
  const c = portfolio.customization || {};
  const templateFields = Array.isArray(portfolio.templateCustomizationFields)
    ? portfolio.templateCustomizationFields
    : [];
  const colorPresets = Array.isArray(portfolio.templateColorPresets)
    ? portfolio.templateColorPresets
    : [];
  const updateC = (key, value) => setPortfolio(p => ({ ...p, customization: { ...(p.customization || {}), [key]: value } }));

  const applyPreset = (preset) => {
    const patch = buildColorPresetPatch(preset, templateFields);
    if (!Object.keys(patch).length) return;
    setPortfolio((p) => ({ ...p, customization: { ...(p.customization || {}), ...patch } }));
  };

  const isPresetActive = (preset) => {
    const patch = buildColorPresetPatch(preset, templateFields);
    const keys = Object.keys(patch);
    if (!keys.length) return false;
    return keys.every(
      (key) => String(c[key] ?? "").toLowerCase() === String(patch[key] ?? "").toLowerCase()
    );
  };

  const logoUrl = portfolio?.profile?.logo || "";
  const generalFields = templateFields.filter((f) => f.type !== "boolean");
  const advancedFields = templateFields.filter((f) => f.type === "boolean");

  return (
    <div className="overflow-y-auto flex-1 min-h-0">
      {panelTab === "general" ? (
        <>
          <PanelGroup title="Site Identity">
            <div className="space-y-2">
              <PanelLabel>Logo</PanelLabel>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Also used for favicon and social share image.</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                  {logoUrl
                    ? <img src={logoUrl} alt="" className="w-full h-full object-contain p-1" />
                    : <ImageIcon className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                  }
                </div>
                <label className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[12px] font-medium cursor-pointer transition-colors ${logoUploading ? "opacity-60 cursor-not-allowed border-slate-200 dark:border-slate-700 text-slate-400" : "border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"}`}>
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" onChange={async e => { const f = e.target.files?.[0]; if (f) { await onLogoUpload(f); e.target.value = ""; }}} disabled={logoUploading} className="hidden" />
                  {logoUploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                  {logoUploading ? "Uploading…" : "Change Logo"}
                </label>
              </div>
            </div>
            <div>
              <PanelLabel>Site Title</PanelLabel>
              <PanelInput value={portfolio.title || ""} onChange={v => setPortfolio(p => ({ ...p, title: v }))} placeholder="My Portfolio" />
            </div>
            <div>
              <PanelLabel>Tagline</PanelLabel>
              <PanelInput value={portfolio.profile?.tagline || ""} onChange={v => setPortfolio(p => ({ ...p, profile: { ...(p.profile || {}), tagline: v } }))} placeholder="Product Designer" />
            </div>
          </PanelGroup>

          <PanelGroup title="Theme">
            {colorPresets.length > 0 ? (
              <div className="space-y-2">
                <PanelLabel>Color presets</PanelLabel>
                <div className="grid grid-cols-3 gap-2">
                  {colorPresets.map((preset) => {
                    const swatches = presetSwatchColors(preset);
                    const active = isPresetActive(preset);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        aria-pressed={active}
                        className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border transition-all text-[11px] cursor-pointer ${
                          active
                            ? "border-accent ring-2 ring-accent/25 bg-accent-soft/50 text-accent"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-accent/50 hover:bg-accent-soft/40 dark:hover:bg-accent/10"
                        }`}
                      >
                        <div className="flex gap-0.5 pointer-events-none">
                          {swatches.map((color, i) => (
                            <div
                              key={`${preset.id}-${i}`}
                              className="w-4 h-4 rounded-full ring-1 ring-black/10"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                        <span className="font-medium truncate w-full text-center pointer-events-none" title={preset.name}>{preset.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
            <TemplateCustomizationFields
              fields={generalFields}
              values={c}
              onChange={updateC}
              title=""
              description=""
              containerClassName="space-y-3"
              inputClassName={panelInput}
              columns={1}
            />
          </PanelGroup>
        </>
      ) : (
        <PanelGroup title="Effects & behavior" defaultOpen>
          {advancedFields.length ? (
            <TemplateCustomizationFields
              fields={advancedFields}
              values={c}
              onChange={updateC}
              title=""
              description="Toggle visual effects for this template."
              containerClassName="space-y-3"
              inputClassName={panelInput}
              columns={1}
            />
          ) : (
            <p className="text-[12.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
              This template has no advanced effect toggles yet. Colors and typography live under General.
            </p>
          )}
        </PanelGroup>
      )}
    </div>
  );
}

// ─── SEO panel ─────────────────────────────────────────────────────────────────

function SeoCharCount({ value, max }) {
  const len = (value || "").length;
  const over = len > max;
  return (
    <span className={`text-[10px] tabular-nums ${over ? "text-rose-500" : len > max * 0.9 ? "text-amber-500" : "text-slate-400"}`}>
      {len}/{max}
    </span>
  );
}

function SeoField({ label, hint, children, charMax, value }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <PanelLabel>{label}</PanelLabel>
        {charMax != null && <SeoCharCount value={value} max={charMax} />}
      </div>
      {hint && <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{hint}</p>}
      {children}
    </div>
  );
}

function SeoPanel({ portfolio, setPortfolio }) {
  const shareImage = resolvePortfolioLogo(portfolio);
  const seo = portfolio.seo || {};
  const setSeo = (key, val) => setPortfolio(p => ({ ...p, seo: { ...(p.seo || {}), [key]: val } }));

  // Auto-filled placeholders (shown when field is empty — user can override)
  const autoTitle = buildMetaTitle(portfolio);
  const autoDesc = buildMetaDescription(portfolio);
  const autoKw = buildKeywords(portfolio);
  const autoOgTitle = buildOgTitle(portfolio);
  const autoOgDesc = buildOgDescription(portfolio);

  const SERP_TITLE_MAX = 70;
  const SERP_DESC_MAX = 160;
  const OG_TITLE_MAX = 95;
  const OG_DESC_MAX = 200;

  return (
    <div className="overflow-y-auto flex-1 min-h-0">

      {/* ── Live SERP preview ── */}
      <PanelGroup title="Search preview">
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] p-3 space-y-0.5">
          <p className="text-[10px] text-emerald-600 dark:text-emerald-500 truncate font-mono">
            {typeof window !== "undefined" ? window.location.origin : "https://yourname.portfolify.io"}
          </p>
          <p className="text-[13px] text-blue-700 dark:text-blue-400 font-medium leading-tight truncate">
            {seo.metaTitle || autoTitle}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
            {seo.metaDescription || autoDesc}
          </p>
        </div>
        <p className="text-[10px] text-slate-400 mt-1">Auto-filled from your profile. Override below.</p>
      </PanelGroup>

      {/* ── Core SEO ── */}
      <PanelGroup title="Search engine">
        <SeoField label="Title tag" charMax={SERP_TITLE_MAX} value={seo.metaTitle}>
          <PanelInput
            value={seo.metaTitle || ""}
            onChange={v => setSeo("metaTitle", v)}
            placeholder={autoTitle}
          />
        </SeoField>
        <SeoField label="Meta description" charMax={SERP_DESC_MAX} value={seo.metaDescription}
          hint="What search engines show under your link.">
          <PanelTextarea
            value={seo.metaDescription || ""}
            onChange={v => setSeo("metaDescription", v)}
            placeholder={autoDesc}
            rows={3}
          />
        </SeoField>
        <SeoField label="Keywords" hint="Comma-separated. Auto-generated from your skills.">
          <PanelInput
            value={seo.keywords || ""}
            onChange={v => setSeo("keywords", v)}
            placeholder={autoKw}
          />
        </SeoField>
      </PanelGroup>

      {/* ── Open Graph / Social ── */}
      <PanelGroup title="Social share (Open Graph)">
        <SeoField label="OG Title" charMax={OG_TITLE_MAX} value={seo.ogTitle}>
          <PanelInput
            value={seo.ogTitle || ""}
            onChange={v => setSeo("ogTitle", v)}
            placeholder={autoOgTitle}
          />
        </SeoField>
        <SeoField label="OG Description" charMax={OG_DESC_MAX} value={seo.ogDescription}>
          <PanelTextarea
            value={seo.ogDescription || ""}
            onChange={v => setSeo("ogDescription", v)}
            placeholder={autoOgDesc}
            rows={2}
          />
        </SeoField>
        <div className="space-y-1">
          <PanelLabel>Share image</PanelLabel>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Auto-set from your logo. Upload a logo under Profile → Logo.
          </p>
          <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] flex items-center justify-center p-2 h-20">
            <img src={shareImage} alt="" className="h-full max-h-16 w-auto object-contain" />
          </div>
        </div>
      </PanelGroup>

      {/* ── Schema.org note ── */}
      <PanelGroup title="Structured data">
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-500/10 px-3 py-2.5 text-[12px] text-emerald-800 dark:text-emerald-400 leading-relaxed space-y-1">
          <p className="font-semibold">Schema.org JSON-LD is automatically generated.</p>
          <p className="text-emerald-700 dark:text-emerald-500 font-normal">
            Covers: Person, WebSite, ProfilePage, Projects, Publications, Education, Experience, Certifications, Services, Testimonials.
            Updates whenever you save portfolio sections.
          </p>
        </div>
      </PanelGroup>

    </div>
  );
}

// ─── Portfolio Settings panel ──────────────────────────────────────────────────

function PortfolioSettingsPanel({ portfolio, setPortfolio, onDelete, router }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const viewUrl = portfolio?.slug ? getPortfolioSubdomainUrl(portfolio.slug) : null;

  return (
    <div className="overflow-y-auto flex-1 min-h-0">
      <PanelGroup title="Portfolio">
        <div>
          <PanelLabel>Title</PanelLabel>
          <PanelInput value={portfolio.title || ""} onChange={v => setPortfolio(p => ({ ...p, title: v }))} placeholder="My Portfolio" />
        </div>
        <div>
          <PanelLabel>URL Slug</PanelLabel>
          <div className="flex items-center gap-1 p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-[13px]">
            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-400 shrink-0 text-[12px]">{APP_CONFIG.brandDomain}/</span>
            <input type="text" value={portfolio.slug || ""}
              onChange={e => setPortfolio(p => ({ ...p, slug: e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") }))}
              placeholder="your-slug"
              className="flex-1 bg-transparent outline-none text-slate-900 dark:text-white placeholder:text-slate-400 font-mono" />
          </div>
        </div>
        <div>
          <PanelLabel>Description (SEO)</PanelLabel>
          <PanelTextarea value={portfolio.description || ""} onChange={v => setPortfolio(p => ({ ...p, description: v }))} placeholder="Describe your portfolio…" rows={3} />
        </div>
        <div>
          <PanelLabel>Status</PanelLabel>
          <p className="text-[13px] text-slate-600 dark:text-slate-300 capitalize px-1">
            {portfolio.status === "published" ? "Published (live)" : portfolio.status || "draft"}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 px-1">
            Use Publish to go live. To take a site offline permanently, delete the portfolio.
          </p>
        </div>
        <div>
          <PanelLabel>Visibility</PanelLabel>
          <PanelSelect value={portfolio.visibility || "public"} onChange={v => setPortfolio(p => ({ ...p, visibility: v }))}
            options={[{ value: "public", label: "Public" }, { value: "unlisted", label: "Unlisted" }, { value: "private", label: "Private" }]} />
        </div>
        {viewUrl && (
          <a href={viewUrl} target="_blank" rel="noreferrer"
            className="flex items-center gap-2 text-[12px] text-violet-600 dark:text-violet-400 hover:underline">
            <ExternalLink className="w-3 h-3" /> View live portfolio
          </a>
        )}
      </PanelGroup>
      <PanelGroup title="Danger Zone" defaultOpen={false}>
        <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl">
          <p className="text-[12px] text-red-600 dark:text-red-400 mb-3">
            We&apos;ll email you a confirmation link. Nothing is deleted until you click it.
          </p>
          <button onClick={() => setConfirmDelete(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[12px] font-medium transition-colors">
            <Trash2 className="w-3.5 h-3.5" /> Delete Portfolio
          </button>
        </div>
      </PanelGroup>

      <AnimatePresence>
        {confirmDelete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => !deleting && setConfirmDelete(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
              onClick={e => e.stopPropagation()}>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">Email delete link?</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                Confirm deletion of{" "}
                <strong className="text-slate-700 dark:text-slate-200">&ldquo;{portfolio.title}&rdquo;</strong>{" "}
                via the link we send to your account email. The link expires in 1 hour.
              </p>
              <div className="flex gap-3">
                <button className="flex-1 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors" onClick={() => setConfirmDelete(false)} disabled={deleting}>Cancel</button>
                <button className="flex-1 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  onClick={async () => { setDeleting(true); await onDelete(); setDeleting(false); setConfirmDelete(false); }} disabled={deleting}>
                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Email link
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Section list config ───────────────────────────────────────────────────────

const SECTIONS = [
  { id: "hero",         icon: Home,          label: "Hero",          color: "text-violet-500" },
  { id: "about",        icon: User,          label: "About",         color: "text-blue-500" },
  { id: "skills",       icon: Sparkles,      label: "Skills",        color: "text-amber-500" },
  { id: "projects",     icon: LayoutTemplate,label: "Projects",      color: "text-rose-500" },
  { id: "publications", icon: BookOpen,      label: "Publications",  color: "text-indigo-500" },
  { id: "services",     icon: Package,       label: "Services",      color: "text-orange-500" },
  { id: "experience",   icon: Briefcase,     label: "Experience",    color: "text-emerald-500" },
  { id: "education",    icon: GraduationCap, label: "Education",     color: "text-cyan-500" },
  { id: "credentials",  icon: Award,         label: "Credentials",   color: "text-amber-600" },
  { id: "testimonials", icon: MessageSquare, label: "Testimonials",  color: "text-pink-500" },
  { id: "contact",      icon: Phone,         label: "Contact",       color: "text-teal-500" },
];

const TAB_TO_SECTION_KEY = {
  hero: "profile",
  about: "about",
  skills: "skills",
  projects: "projects",
  publications: "publications",
  services: "services",
  experience: "experience",
  education: "education",
  testimonials: "testimonials",
  contact: "socialLinks",
};

// ─── Top-nav tabs ─────────────────────────────────────────────────────────────

const TOP_TABS = [
  { id: "sections", icon: Layers,       label: "Sections" },
  { id: "styling",  icon: Palette,      label: "Styling" },
  { id: "settings", icon: SettingsIcon, label: "Settings" },
  { id: "seo",      icon: Search,       label: "SEO" },
];

// ─── Main Edit Page ────────────────────────────────────────────────────────────

// PATCH /api/portfolios/[id] ignores these — they only persist through the section route
const SECTION_ONLY_KEYS = ["publications", "services", "seo"];

/** Take the server copy, but keep anything edited since `baseline` was sent. */
function mergeAfterSave(current, baseline, server) {
  if (!current) return server;
  const next = { ...server };
  for (const key of Object.keys(current)) {
    if (current[key] !== baseline[key]) next[key] = current[key];
  }
  return next;
}

export default function VisualEditorApp({ embedded = false } = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [portfolio, setPortfolio] = useState(null);

  const [activeTopTab, setActiveTopTab] = useState("sections");
  const [selectedSection, setSelectedSection] = useState(null); // section id or null
  const [rightPanelTab, setRightPanelTab] = useState("general"); // 'general' | 'advanced'
  const [device, setDevice] = useState("desktop");
  // Mobile only: which single column is visible ('blocks' | 'preview' | 'panel')
  const [mobileView, setMobileView] = useState("preview");

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [savingSection, setSavingSection] = useState(null);
  const toast = useToast();
  const showToast = useCallback(
    (msg, type = "success") => toast.show(msg, type),
    [toast]
  );
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);

  const [savedPortfolio, setSavedPortfolio] = useState(null);
  const isDirty = !!portfolio && !!savedPortfolio &&
    JSON.stringify(portfolio) !== JSON.stringify(savedPortfolio);

  const containerRef = useRef(null);
  // Approximate initial scale from window so preview is never invisible on load
  const [scale, setScale] = useState(() => {
    if (typeof window === "undefined") return 0.5;
    const w = Math.max(window.innerWidth - 220 - 272 - 48, 100);
    const h = Math.max(window.innerHeight - 52 - 48, 100);
    return Math.min(w / 1280, h / 800, 1);
  });

  // iframe-based live preview
  const previewIframeRef = useRef(null);
  const previewDataRef = useRef(null);
  previewDataRef.current = {
    portfolio,
    customization: portfolio?.customization,
    machineName: portfolio?.machineName ?? "elegance",
  };

  // When the preview iframe's useEffect runs it sends PREVIEW_READY.
  // We respond via e.source so there's no timing race with onLoad.
  useEffect(() => {
    const handler = (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type !== "PREVIEW_READY") return;
      if (!previewDataRef.current.portfolio) return;
      e.source?.postMessage(
        { type: "PREVIEW_UPDATE", ...previewDataRef.current },
        window.location.origin
      );
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  // Push portfolio changes to an already-loaded preview iframe
  useEffect(() => {
    if (!portfolio) return;
    previewIframeRef.current?.contentWindow?.postMessage(
      { type: "PREVIEW_UPDATE", portfolio, customization: portfolio.customization, machineName: portfolio.machineName ?? "elegance" },
      window.location.origin
    );
  }, [portfolio]);

  // Load — resolve id from query or fall back via parent (dashboard may omit id)
  useEffect(() => {
    if (!id) {
      if (embedded) return; // dashboard page will supply id via redirect
      router.replace("/dashboard/overview");
      return;
    }
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/portfolios/${id}`);
        if (res.status === 401 || res.status === 403) { router.replace("/login"); return; }
        if (!res.ok) { setNotFound(true); return; }
        const data = await res.json();
        setPortfolio(data.portfolio);
        setSavedPortfolio(data.portfolio);
      } catch { setNotFound(true); } finally { setLoading(false); }
    })();
  }, [id, router, embedded]);

  const buildPortfolioPayload = useCallback(
    (nextPortfolio = portfolio) => {
      if (!nextPortfolio) return null;

      return {
        ...nextPortfolio,
        customization: getCustomizationOverrides(
          nextPortfolio.customization || {},
          nextPortfolio.templateDefaultCustomization || {},
          nextPortfolio.templateCustomizationFields || []
        ),
      };
    },
    [portfolio]
  );

  const saveSectionOnlyKeys = useCallback(async () => {
    for (const key of SECTION_ONLY_KEYS) {
      if (portfolio[key] === undefined || portfolio[key] === savedPortfolio?.[key]) continue;
      const res = await fetch(`/api/portfolios/${id}/sections/${key}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(portfolio[key]) });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return data.error || `Failed to save ${key}.`;
      }
    }
    return null;
  }, [id, portfolio, savedPortfolio]);

  // Save all
  const handleSave = useCallback(async () => {
    if (!portfolio || saving) return;
    setSaving(true);
    try {
      const sectionError = await saveSectionOnlyKeys();
      if (sectionError) { showToast(sectionError, "error"); return; }
      const payload = buildPortfolioPayload();
      const res = await fetch(`/api/portfolios/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (res.ok) { setPortfolio((p) => mergeAfterSave(p, portfolio, data.portfolio)); setSavedPortfolio(data.portfolio); showToast("Portfolio saved.", "success"); }
      else showToast(data.error || "Failed to save.", "error");
    } catch { showToast("Something went wrong.", "error"); } finally { setSaving(false); }
  }, [buildPortfolioPayload, saveSectionOnlyKeys, id, portfolio, saving, showToast]);

  // Publish
  const handlePublish = useCallback(async () => {
    if (!portfolio || publishing) return;
    setPublishing(true);
    try {
      const sectionError = await saveSectionOnlyKeys();
      if (sectionError) { showToast(sectionError, "error"); return; }
      const payload = buildPortfolioPayload({ ...portfolio, status: "published" });
      const res = await fetch(`/api/portfolios/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (res.ok) { setPortfolio((p) => mergeAfterSave(p, portfolio, data.portfolio)); setSavedPortfolio(data.portfolio); showToast("Portfolio published!", "success"); }
      else if (res.status === 402 || data.code === "TRIAL_EXPIRED") {
        showToast(data.error || "Your trial has ended. Upgrade to publish.", "error");
        router.push("/dashboard/pricing");
      } else showToast(data.error || "Failed to publish.", "error");
    } catch { showToast("Something went wrong.", "error"); } finally { setPublishing(false); }
  }, [buildPortfolioPayload, saveSectionOnlyKeys, id, portfolio, publishing, showToast, router]);

  // Request email confirmation to delete (actual delete happens via email link)
  const handleDelete = useCallback(async () => {
    try {
      const res = await fetch(`/api/portfolios/${id}/request-delete`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) showToast(data.message || "Check your email to confirm deletion.", "success");
      else showToast(data.error || "Failed to send delete confirmation.", "error");
    } catch { showToast("Something went wrong.", "error"); }
  }, [id, showToast]);

  // Save section
  const handleSaveSection = useCallback(async () => {
    if (!portfolio || !selectedSection || savingSection) return;

    // Credentials spans two API sections
    if (selectedSection === "credentials") {
      const certs = Array.isArray(portfolio.certifications) ? portfolio.certifications : [];
      const achs = Array.isArray(portfolio.achievements) ? portfolio.achievements : [];
      const certErr = firstArrayError(certs.map(SECTION_VALIDATORS.certifications));
      if (certErr) { showToast(certErr, "error"); return; }
      const achErr = firstArrayError(achs.map(SECTION_VALIDATORS.achievements));
      if (achErr) { showToast(achErr, "error"); return; }
      setSavingSection(selectedSection);
      try {
        const headers = { "Content-Type": "application/json" };
        const [certRes, achRes] = await Promise.all([
          fetch(`/api/portfolios/${id}/sections/certifications`, { method: "PATCH", headers, body: JSON.stringify(certs) }),
          fetch(`/api/portfolios/${id}/sections/achievements`, { method: "PATCH", headers, body: JSON.stringify(achs) }),
        ]);
        const certData = await certRes.json();
        const achData = await achRes.json();
        if (!certRes.ok) { showToast(certData.error || "Failed to save certifications.", "error"); return; }
        if (!achRes.ok) { showToast(achData.error || "Failed to save achievements.", "error"); return; }
        // The two saves race, so each response is only current for its own section
        const next = { ...achData.portfolio, certifications: certData.portfolio.certifications };
        setPortfolio((p) => mergeAfterSave(p, { ...savedPortfolio, certifications: portfolio.certifications, achievements: portfolio.achievements }, next));
        setSavedPortfolio(next);
        showToast("Section saved.", "success");
      } catch { showToast("Something went wrong.", "error"); }
      finally { setSavingSection(null); }
      return;
    }

    const sectionKey = TAB_TO_SECTION_KEY[selectedSection];
    if (!sectionKey) return;
    const validator = SECTION_VALIDATORS[sectionKey];
    if (validator && Array.isArray(portfolio[sectionKey])) {
      const errors = portfolio[sectionKey].map(validator);
      const firstErr = firstArrayError(errors);
      if (firstErr) { showToast(firstErr, "error"); return; }
    }
    setSavingSection(selectedSection);
    try {
      const body = portfolio[sectionKey];
      const res = await fetch(`/api/portfolios/${id}/sections/${sectionKey}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (res.ok) { setPortfolio((p) => mergeAfterSave(p, { ...savedPortfolio, [sectionKey]: body }, data.portfolio)); setSavedPortfolio(data.portfolio); showToast("Section saved.", "success"); }
      else showToast(data.error || "Failed to save section.", "error");
    } catch { showToast("Something went wrong.", "error"); } finally { setSavingSection(null); }
  }, [id, portfolio, savedPortfolio, selectedSection, savingSection, showToast]);

  // Avatar upload
  const handleAvatarUpload = useCallback(async file => {
    if (!file || !id) return;
    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) { showToast("Use JPEG, PNG, WebP, or GIF.", "error"); return; }
    if (file.size > MAX_UPLOAD_BYTES) { showToast(`Avatar must be under ${MAX_UPLOAD_SIZE_MB}MB.`, "error"); return; }
    setAvatarUploading(true);
    try {
      const formData = new FormData(); formData.append("file", file);
      const res = await fetch(`/api/portfolios/${id}/upload-avatar`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) { showToast(data.error || "Failed to upload.", "error"); return; }
      const url = data?.url || data?.portfolio?.profile?.avatar;
      if (url) setPortfolio(p => ({ ...p, profile: { ...(p?.profile || {}), avatar: url } }));
      showToast("Avatar uploaded.", "success");
    } catch { showToast("Upload failed.", "error"); } finally { setAvatarUploading(false); }
  }, [id, showToast]);

  const handleLogoUpload = useCallback(async file => {
    if (!file || !id) return;
    const allowed = [...ALLOWED_AVATAR_TYPES, "image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon"];
    if (!allowed.includes(file.type)) { showToast("Use JPEG, PNG, WebP, GIF, SVG, or ICO.", "error"); return; }
    if (file.size > MAX_UPLOAD_BYTES) { showToast(`Logo must be under ${MAX_UPLOAD_SIZE_MB}MB.`, "error"); return; }
    setLogoUploading(true);
    try {
      const formData = new FormData(); formData.append("file", file);
      const res = await fetch(`/api/portfolios/${id}/upload-logo`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) { showToast(data.error || "Failed to upload.", "error"); return; }
      const url = data?.url || data?.portfolio?.profile?.logo;
      if (url) setPortfolio(p => ({ ...p, profile: { ...(p?.profile || {}), logo: url } }));
      showToast("Logo uploaded — used for nav, favicon, and share preview.", "success");
    } catch { showToast("Upload failed.", "error"); } finally { setLogoUploading(false); }
  }, [id, showToast]);

  // Refine preview scale once container has actual dimensions
  useEffect(() => {
    if (loading) return;
    const update = () => {
      if (!containerRef.current) return;
      const { width, height } = containerRef.current.getBoundingClientRect();
      // Use actual dims if available, else keep current scale (don't blank it)
      if (!width || !height) return;
      const [tw, th] = device === "mobile" ? [450, 950] : device === "tablet" ? [880, 1250] : [1280, 800];
      setScale(Math.min((width - 64) / tw, (height - 64) / th, 1));
    };
    update(); // immediate — by now the DOM is painted and flex dims are settled
    const obs = new ResizeObserver(update);
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, [device, loading]);

  // Warn before closing/refreshing with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const viewUrl = portfolio?.slug ? getPortfolioSubdomainUrl(portfolio.slug) : null;

  const selectedSectionMeta = SECTIONS.find(s => s.id === selectedSection);

  if (!id && embedded) return <LoadingPage message="Opening editor…" />;
  if (loading) return <LoadingPage />;
  if (notFound) return (
    <div className="flex flex-col h-[60vh] items-center justify-center">
      <h2 className="text-2xl font-bold text-ink mb-4">Portfolio Not Found</h2>
      <button onClick={() => router.push("/dashboard/overview")} className="px-5 py-2.5 builder-cta rounded-[14px] font-bold">Back to Dashboard</button>
    </div>
  );

  const shellClass = embedded
    ? "flex flex-col h-[calc(100vh-120px)] min-h-[560px] text-ink overflow-hidden select-none rounded-[22px]"
    : "flex flex-col h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white overflow-hidden select-none";

  return (
    <div className={shellClass}>

      {/* ── Top bar ──────────────────────────────────────────────────────────── */}
      <header className={`h-[52px] shrink-0 flex items-center gap-0 z-20 px-2.5 sm:px-4 ${
        embedded
          ? "builder-card !rounded-b-none border-b border-border"
          : "bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800"
      }`}>
        {/* Left: back + title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0 mr-2 sm:mr-4">
          {!embedded && (
            <>
              <button type="button"
                onClick={() => {
                  if (isDirty && !window.confirm("You have unsaved changes. Leave without saving?")) return;
                  router.push("/dashboard/overview");
                }}
                className="flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink transition-colors shrink-0">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="hidden sm:block h-4 w-px bg-border shrink-0" />
            </>
          )}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="text-[14px] font-medium text-ink truncate max-w-[90px] sm:max-w-[200px]">{portfolio?.title || "Visual editor"}</span>
            <span className={`hidden sm:inline text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-[7px] shrink-0 ${
              portfolio?.status === "published" ? "bg-[#e6f8f1] text-[#22a37c]"
              : "bg-subtle text-muted"}`}>
              {portfolio?.status || "draft"}
            </span>
            {isDirty && (
              <span className="hidden sm:flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Unsaved
              </span>
            )}
          </div>
        </div>

        {/* Center: tab navigation */}
        <nav className="flex-1 flex items-center justify-center gap-0.5 min-w-0 overflow-x-auto hide-scrollbar">
          {TOP_TABS.map(tab => (
            <button key={tab.id} type="button" onClick={() => { setActiveTopTab(tab.id); if (tab.id !== "sections") setSelectedSection(null); setMobileView("panel"); }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-[8px] text-[13px] font-semibold transition-all shrink-0 ${
                activeTopTab === tab.id
                  ? "bg-accent-soft text-accent"
                  : "text-muted hover:text-ink hover:bg-subtle"
              }`}>
              <tab.icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Right: device + actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-2 sm:ml-4">
          <div className="flex items-center bg-subtle rounded-[11px] p-1">
            {[{ id: "desktop", icon: Monitor, label: "Desktop" }, { id: "tablet", icon: Tablet, label: "Tablet" }, { id: "mobile", icon: Smartphone, label: "Phone" }].map(d => (
              <button key={d.id} type="button" onClick={() => setDevice(d.id)}
                title={d.label}
                className={`p-1.5 rounded-[8px] transition-all ${device === d.id ? "bg-white dark:bg-white/15 text-ink shadow-[0_4px_10px_rgba(43,52,99,0.10)]" : "text-muted hover:text-ink"}`}>
                <d.icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
          {viewUrl && (
            <button type="button" onClick={() => window.open(viewUrl, "_blank")}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] builder-glass text-[12px] font-semibold text-ink">
              <ExternalLink className="w-3 h-3" /> Preview
            </button>
          )}
          <button type="button" onClick={handleSave} disabled={saving}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[10px] builder-glass text-[12px] font-semibold text-ink disabled:opacity-60">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Save</span>
          </button>
          {!embedded && (
            <button type="button" onClick={handlePublish} disabled={publishing}
              className="flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-[10px] builder-cta text-[12px] font-bold disabled:opacity-60">
              {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{portfolio?.status === "published" ? "Update" : "Publish"}</span>
            </button>
          )}
        </div>
      </header>

      {/* ── Mobile view switcher — one column visible at a time below md ──────── */}
      <div className={`md:hidden shrink-0 flex items-center gap-1 p-1.5 z-10 ${
        embedded ? "builder-card !rounded-t-none !rounded-b-none border-b border-border" : "bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800"
      }`}>
        {[
          { id: "blocks", label: "Blocks", icon: Layers },
          { id: "preview", label: "Preview", icon: Monitor },
          { id: "panel", label: "Edit", icon: SettingsIcon },
        ].map(v => (
          <button key={v.id} type="button" onClick={() => setMobileView(v.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-[8px] text-[12px] font-semibold transition-all ${
              mobileView === v.id ? "bg-accent-soft text-accent" : "text-muted hover:text-ink hover:bg-subtle"
            }`}>
            <v.icon className="w-3.5 h-3.5" />
            {v.label}
          </button>
        ))}
      </div>

      {/* ── 3-column body ────────────────────────────────────────────────────── */}
      <div className={`flex-1 flex min-h-0 overflow-hidden gap-0 ${embedded ? "gap-[18px] p-0 pt-0" : ""}`}>

        {/* ── Left sidebar — Blocks on page ─────────────────────────────────── */}
        <aside className={`${mobileView === "blocks" ? "flex" : "hidden"} md:flex w-full md:w-[234px] shrink-0 flex-col overflow-hidden ${
          embedded ? "builder-card !rounded-t-none" : "bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800"
        }`}>
          <div className="px-[18px] pt-[18px] pb-2 shrink-0">
            <p className="text-[13px] font-bold text-ink">Blocks on page</p>
          </div>
          <nav className="flex-1 overflow-y-auto px-[14px] py-1 space-y-[7px] min-h-0">
            {SECTIONS.map((section, idx) => {
              const active = selectedSection === section.id && activeTopTab === "sections";
              const dots = ["#5b6ef5", "#f59b3c", "#35b79b", "#cf6fd8", "#6f7ba0", "#f2879a", "#5b6ef5"];
              return (
                <button key={section.id} type="button"
                  onClick={() => { setSelectedSection(active ? null : section.id); setActiveTopTab("sections"); setMobileView("panel"); }}
                  className={`w-full flex items-center gap-2.5 px-[11px] py-2.5 rounded-[12px] text-[13px] font-semibold transition-all border ${
                    active
                      ? "bg-accent-soft border-[#c9d1fd] text-ink"
                      : "bg-[#fafbfe] dark:bg-white/[0.03] border-[#eceef8] dark:border-white/[0.08] text-ink hover:border-accent/40"
                  }`}>
                  <div className="w-3.5 h-3.5 rounded-[4px] shrink-0" style={{ background: dots[idx % dots.length] }} />
                  <span className="truncate flex-1 text-left">{section.label}</span>
                  <span className="text-[15px] text-[#b9bfd9] leading-none">⋮</span>
                </button>
              );
            })}
          </nav>
          <div className="px-[14px] py-3 shrink-0">
            <p className="text-[11px] text-muted text-center leading-relaxed">
              Select a section above to edit its content.
            </p>
          </div>
        </aside>

        {/* ── Center — Live Preview ─────────────────────────────────────────── */}
        <main ref={containerRef} className={`${mobileView === "preview" ? "flex" : "hidden"} md:flex flex-1 min-w-0 overflow-hidden flex-col ${
          embedded ? "builder-card !rounded-t-none p-4" : "bg-[#dcdce4] dark:bg-[#0a0a14] items-center justify-center"
        }`}>
          {embedded && (
            <div className="flex items-center gap-2.5 px-1 pb-3.5 shrink-0">
              <div className="flex gap-1.5 bg-subtle rounded-[11px] p-1">
                {[{ id: "desktop", label: "Desktop" }, { id: "tablet", label: "Tablet" }, { id: "mobile", label: "Phone" }].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDevice(d.id)}
                    className={`text-[12px] font-semibold px-3 py-1.5 rounded-[8px] ${
                      device === d.id
                        ? "bg-white dark:bg-white/15 text-ink shadow-[0_4px_10px_rgba(43,52,99,0.10)]"
                        : "text-muted"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <div className="flex-1" />
              <div className="text-[12px] font-semibold text-muted">
                {isDirty ? "Unsaved changes" : "Autosaved"}
              </div>
            </div>
          )}
          <div className={`flex-1 min-h-0 overflow-hidden flex items-center justify-center ${embedded ? "rounded-2xl border border-white/70 dark:border-white/10 bg-white/35 dark:bg-white/[0.03] backdrop-blur-xl" : ""}`}>
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "center center",
              transition: "transform 0.2s ease-out",
            }}
            className="flex items-center justify-center shrink-0"
          >
            {device === "desktop" && (
              <div className="w-[1280px] h-[800px] shrink-0 flex flex-col rounded-xl overflow-hidden border border-slate-300/80 dark:border-slate-700 bg-white shadow-2xl shadow-black/20">
                {/* Browser chrome */}
                <div className="flex items-center gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shrink-0">
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-red-400/90" />
                    <span className="w-3 h-3 rounded-full bg-amber-400/90" />
                    <span className="w-3 h-3 rounded-full bg-emerald-400/90" />
                  </div>
                  <div className="flex-1 flex items-center justify-center px-4 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-400 dark:text-slate-500 font-mono truncate max-w-sm mx-auto">
                    https://{portfolio?.slug || "yourname"}.{APP_CONFIG.brandDomain}
                  </div>
                </div>
                <iframe
                  ref={previewIframeRef}
                  src="/preview"
                  className="flex-1 w-full min-h-0 border-0 bg-white"
                  title="portfolio-preview"
                />
              </div>
            )}

            {device === "tablet" && (
              <div className="shrink-0">
                <IPadMockup screenWidth={820} screenType="modern" frameColor="#1c1c1e">
                  <iframe
                    ref={previewIframeRef}
                    src="/preview"
                    className="w-full h-full border-0"
                    title="portfolio-preview"
                  />
                </IPadMockup>
              </div>
            )}

            {device === "mobile" && (
              <div className="shrink-0">
                <IPhoneMockup screenWidth={390}>
                  <iframe
                    ref={previewIframeRef}
                    src="/preview"
                    className="w-full h-full border-0"
                    title="portfolio-preview"
                  />
                </IPhoneMockup>
              </div>
            )}
          </div>
          </div>
        </main>

        {/* ── Right panel ───────────────────────────────────────────────────── */}
        <aside className={`${mobileView === "panel" ? "flex" : "hidden"} md:flex w-full shrink-0 flex-col overflow-hidden ${
          embedded
            ? "md:w-[300px] builder-card !rounded-t-none"
            : "md:w-[360px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800"
        }`}>

          {/* Panel header */}
          {selectedSection && activeTopTab === "sections" ? (
            // Section editor header
            <div className="shrink-0 flex items-center justify-between px-4 h-12 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 min-w-0">
                <button type="button" onClick={() => setSelectedSection(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[13px] font-semibold text-slate-800 dark:text-white truncate">{selectedSectionMeta?.label}</span>
              </div>
              <button type="button" onClick={handleSaveSection} disabled={savingSection !== null || !portfolio}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg builder-cta text-white text-[11px] font-medium disabled:opacity-60 transition-colors shrink-0">
                {savingSection === selectedSection ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                Save
              </button>
            </div>
          ) : activeTopTab === "sections" || activeTopTab === "styling" ? (
            // General / Advanced tabs — only for theme/settings styling panel
            <div className="shrink-0 flex border-b border-slate-100 dark:border-slate-800 px-1">
              {["general", "advanced"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRightPanelTab(tab)}
                  className={`flex-1 py-3 text-[12px] font-medium capitalize transition-colors ${
                    rightPanelTab === tab
                      ? "text-accent border-b-2 border-accent"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          ) : (
            <div className="shrink-0 flex items-center px-4 h-12 border-b border-slate-100 dark:border-slate-800">
              <span className="text-[13px] font-semibold text-slate-800 dark:text-white capitalize">
                {activeTopTab}
              </span>
            </div>
          )}

          {/* Panel content */}
          <AnimatePresence mode="wait">
            <motion.div key={selectedSection || activeTopTab} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.12 }}
              className="flex-1 flex flex-col min-h-0 overflow-hidden">

              {/* Section editor */}
              {selectedSection && activeTopTab === "sections" && portfolio && (
                <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                  {selectedSection === "hero" && <HeroEditor profile={portfolio.profile || {}} onChange={v => setPortfolio(p => ({ ...p, profile: v }))} onAvatarUpload={handleAvatarUpload} onLogoUpload={handleLogoUpload} avatarUploading={avatarUploading} logoUploading={logoUploading} />}
                  {selectedSection === "about" && <AboutEditor about={portfolio.about || {}} onChange={v => setPortfolio(p => ({ ...p, about: v }))} />}
                  {selectedSection === "skills" && <SkillsEditor skills={portfolio.skills || []} onChange={v => setPortfolio(p => ({ ...p, skills: v }))} />}
                  {selectedSection === "projects" && <ProjectsEditor projects={portfolio.projects || []} onChange={v => setPortfolio(p => ({ ...p, projects: v }))} portfolioId={id} />}
                  {selectedSection === "publications" && <PublicationsEditor publications={portfolio.publications || []} onChange={v => setPortfolio(p => ({ ...p, publications: v }))} portfolioId={id} />}
                  {selectedSection === "services" && <ServicesEditor services={portfolio.services || []} onChange={v => setPortfolio(p => ({ ...p, services: v }))} />}
                  {selectedSection === "experience" && <ExperienceEditor experience={portfolio.experience || []} onChange={v => setPortfolio(p => ({ ...p, experience: v }))} portfolioId={id} />}
                  {selectedSection === "education" && <EducationEditor education={portfolio.education || []} onChange={v => setPortfolio(p => ({ ...p, education: v }))} portfolioId={id} />}
                  {selectedSection === "credentials" && (
                    <CredentialsEditor
                      certifications={portfolio.certifications || []}
                      achievements={portfolio.achievements || []}
                      onChangeCerts={v => setPortfolio(p => ({ ...p, certifications: v }))}
                      onChangeAchs={v => setPortfolio(p => ({ ...p, achievements: v }))}
                      portfolioId={id}
                    />
                  )}
                  {selectedSection === "testimonials" && <TestimonialsEditor testimonials={portfolio.testimonials || []} onChange={v => setPortfolio(p => ({ ...p, testimonials: v }))} portfolioId={id} />}
                  {selectedSection === "contact" && <SocialLinksEditor socialLinks={portfolio.socialLinks || {}} onChange={v => setPortfolio(p => ({ ...p, socialLinks: v }))} />}
                </div>
              )}

              {/* Default right panel based on active top tab */}
              {(!selectedSection || activeTopTab !== "sections") && portfolio && (
                <>
                  {(activeTopTab === "sections" || activeTopTab === "styling") && (
                    <GeneralSettingsPanel
                      portfolio={portfolio}
                      setPortfolio={setPortfolio}
                      onLogoUpload={handleLogoUpload}
                      logoUploading={logoUploading}
                      panelTab={rightPanelTab}
                    />
                  )}
                  {activeTopTab === "settings" && (
                    <PortfolioSettingsPanel portfolio={portfolio} setPortfolio={setPortfolio} onDelete={handleDelete} router={router} />
                  )}
                  {activeTopTab === "seo" && (
                    <SeoPanel portfolio={portfolio} setPortfolio={setPortfolio} />
                  )}

                </>
              )}
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
}
