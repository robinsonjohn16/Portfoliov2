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
  Home, Info, Phone, Award, Image as ImageIcon, Sparkles,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { SECTION_VALIDATORS, hasErrors, firstArrayError } from "@/lib/validations/frontend";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";
import { APP_CONFIG } from "@/lib/config";
import { IPadMockup, IPhoneMockup } from "react-device-mockup";

const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_AVATAR_SIZE_MB = 5;

// ─── Primitive UI ─────────────────────────────────────────────────────────────

function Toast({ message, type = "success", onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl text-sm font-medium ${
        type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
      }`}>
      {type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
      {message}
      <button onClick={onClose} className="ml-1 opacity-70 hover:opacity-100"><X className="w-3.5 h-3.5" /></button>
    </motion.div>
  );
}

function Toggle({ checked, onChange, disabled }) {
  return (
    <button type="button" onClick={() => !disabled && onChange(!checked)} disabled={disabled}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
        checked ? "bg-violet-600" : "bg-slate-200 dark:bg-slate-700"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}>
      <span className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? "translate-x-4" : "translate-x-0"}`} />
    </button>
  );
}

// Right-panel specific inputs (lighter style)
const panelInput = "w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-900 dark:text-white text-[13px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 dark:focus:border-violet-500 transition";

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

function ColorField({ label, value, onChange, defaultValue = "#000000" }) {
  const display = value || defaultValue;
  return (
    <div className="space-y-1.5">
      {label && <PanelLabel>{label}</PanelLabel>}
      <div className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
        <label className="shrink-0 cursor-pointer">
          <input type="color" value={display} onChange={e => onChange(e.target.value)} className="sr-only" />
          <div className="w-7 h-7 rounded-md ring-1 ring-black/10 dark:ring-white/10 cursor-pointer" style={{ backgroundColor: display }} />
        </label>
        <input type="text" value={value || ""} onChange={e => onChange(e.target.value)}
          placeholder={defaultValue}
          className="flex-1 text-[12px] font-mono bg-transparent border-0 outline-none text-slate-700 dark:text-slate-300 placeholder:text-slate-400" />
      </div>
    </div>
  );
}

// ─── Section editors (dark-panel inputs, same as before) ──────────────────────

function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</label>
      {children}
    </div>
  );
}
const darkInput = "w-full text-[13px] px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 focus:bg-white dark:focus:bg-slate-800 focus:border-violet-500 dark:focus:border-violet-500 outline-none text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all";

function DarkInput({ value, onChange, placeholder, type = "text" }) {
  return <input type={type} value={value ?? ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={darkInput} />;
}
function DarkTextarea({ value, onChange, placeholder, rows = 3 }) {
  return <textarea rows={rows} value={value ?? ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`${darkInput} resize-none`} />;
}
function DarkSelect({ value, onChange, options }) {
  return (
    <select value={value ?? ""} onChange={e => onChange(e.target.value)} className={`${darkInput} cursor-pointer`}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function HeroEditor({ profile, logoUrl, onChange, onAvatarUpload, onLogoUpload, avatarUploading, logoUploading }) {
  return (
    <div className="space-y-4">
      <Field label="Full Name"><DarkInput value={profile.name} onChange={v => onChange({ ...profile, name: v })} placeholder="John Doe" /></Field>
      <Field label="Headline"><DarkInput value={profile.headline} onChange={v => onChange({ ...profile, headline: v })} placeholder="Software Engineer" /></Field>
      <Field label="Tagline"><DarkInput value={profile.tagline} onChange={v => onChange({ ...profile, tagline: v })} placeholder="Building great products" /></Field>
      <Field label="Location"><DarkInput value={profile.location} onChange={v => onChange({ ...profile, location: v })} placeholder="San Francisco, CA" /></Field>
      <Field label="Email"><DarkInput value={profile.email} onChange={v => onChange({ ...profile, email: v })} placeholder="john@example.com" type="email" /></Field>
      <Field label="Phone"><DarkInput value={profile.phone} onChange={v => onChange({ ...profile, phone: v })} placeholder="+1 555 000 0000" /></Field>
      <Field label="Website"><DarkInput value={profile.website} onChange={v => onChange({ ...profile, website: v })} placeholder="https://johndoe.com" type="url" /></Field>
      <Field label="Availability">
        <DarkSelect value={profile.availability || ""} onChange={v => onChange({ ...profile, availability: v })}
          options={[
            { value: "", label: "Select availability" },
            { value: "Open to opportunities", label: "Open to opportunities" },
            { value: "Available for freelance", label: "Available for freelance" },
            { value: "Available for full-time", label: "Available for full-time" },
            { value: "Not currently available", label: "Not currently available" },
          ]} />
      </Field>
      <Field label="Avatar">
        <div className="space-y-2">
          {profile?.avatar
            ? <div className="w-16 h-16 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700"><img src={profile.avatar} alt="" className="w-full h-full object-cover" /></div>
            : <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center text-slate-400 text-xs">None</div>
          }
          <label className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${avatarUploading ? "opacity-60 cursor-not-allowed border-slate-200 dark:border-slate-700 text-slate-400" : "border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"}`}>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={async e => { const f = e.target.files?.[0]; if (f) { await onAvatarUpload(f); e.target.value = ""; }}} disabled={avatarUploading} className="hidden" />
            {avatarUploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
            {avatarUploading ? "Uploading…" : "Upload"}
          </label>
        </div>
      </Field>
      <Field label="Logo">
        <div className="space-y-2">
          {logoUrl
            ? <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"><img src={logoUrl} alt="" className="w-full h-full object-contain p-1" /></div>
            : <div className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center text-slate-400 text-xs">None</div>
          }
          <label className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${logoUploading ? "opacity-60 cursor-not-allowed border-slate-200 dark:border-slate-700 text-slate-400" : "border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"}`}>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/x-icon" onChange={async e => { const f = e.target.files?.[0]; if (f) { await onLogoUpload(f); e.target.value = ""; }}} disabled={logoUploading} className="hidden" />
            {logoUploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
            {logoUploading ? "Uploading…" : "Upload Logo"}
          </label>
        </div>
      </Field>
    </div>
  );
}

function AboutEditor({ about, onChange }) {
  const updateHighlight = (i, val) => { const h = [...(about.highlights || [])]; h[i] = val; onChange({ ...about, highlights: h }); };
  const removeHighlight = (i) => { const h = [...(about.highlights || [])]; h.splice(i, 1); onChange({ ...about, highlights: h }); };
  return (
    <div className="space-y-4">
      <Field label="Summary"><DarkTextarea value={about.summary} onChange={v => onChange({ ...about, summary: v })} rows={4} placeholder="A short professional summary…" /></Field>
      <Field label="Description"><DarkTextarea value={about.description} onChange={v => onChange({ ...about, description: v })} rows={3} placeholder="Extended description…" /></Field>
      <Field label="Years of Experience"><DarkInput value={about.yearsOfExperience ?? ""} onChange={v => onChange({ ...about, yearsOfExperience: v === "" ? null : Number(v) || null })} placeholder="5" type="number" /></Field>
      <Field label="Highlights">
        <div className="space-y-2">
          {(about.highlights || []).map((h, i) => (
            <div key={i} className="flex gap-2">
              <DarkInput value={h} onChange={v => updateHighlight(i, v)} placeholder={`Highlight ${i + 1}`} />
              <button onClick={() => removeHighlight(i)} className="text-slate-400 hover:text-red-500 p-1.5 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          ))}
          <button onClick={() => onChange({ ...about, highlights: [...(about.highlights || []), ""] })}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors mt-1">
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
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Skills</span>
        <button onClick={add} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>
      <div className="space-y-2">
        {skills.map((skill, i) => (
          <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Skill {i + 1}</span>
              <button onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
            <DarkInput value={skill.name} onChange={v => update(i, "name", v)} placeholder="e.g. React" />
            <div className="grid grid-cols-2 gap-2">
              <DarkSelect value={skill.level} onChange={v => update(i, "level", v)} options={levels.map(l => ({ value: l, label: l || "Level…" }))} />
              <DarkInput value={skill.category} onChange={v => update(i, "category", v)} placeholder="Category" />
            </div>
          </div>
        ))}
        {skills.length === 0 && <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-3">No skills yet.</p>}
      </div>
    </div>
  );
}

function ExperienceEditor({ experience, onChange }) {
  const add = () => onChange([...experience, { company: "", role: "", location: "", type: "", description: "", achievements: [], startDate: "", endDate: "", currentlyWorking: false, order: experience.length }]);
  const remove = (i) => onChange(experience.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(experience.map((e, idx) => idx === i ? { ...e, [field]: value } : e));
  const addAch = (i) => update(i, "achievements", [...(experience[i].achievements || []), ""]);
  const updateAch = (i, ai, val) => { const a = [...(experience[i].achievements || [])]; a[ai] = val; update(i, "achievements", a); };
  const removeAch = (i, ai) => update(i, "achievements", (experience[i].achievements || []).filter((_, idx) => idx !== ai));
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Experience</span>
        <button onClick={add} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>
      <div className="space-y-3">
        {experience.map((exp, i) => (
          <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Job {i + 1}</span>
              <button onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
            <DarkInput value={exp.role} onChange={v => update(i, "role", v)} placeholder="Job Title" />
            <DarkInput value={exp.company} onChange={v => update(i, "company", v)} placeholder="Company" />
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={exp.startDate} onChange={v => update(i, "startDate", v)} placeholder="Start Date" />
              <DarkInput value={exp.endDate} onChange={v => update(i, "endDate", v)} placeholder="End Date" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={exp.currentlyWorking || false} onChange={e => update(i, "currentlyWorking", e.target.checked)} className="accent-violet-600" />
              <span className="text-xs text-slate-500 dark:text-slate-400">Currently working here</span>
            </label>
            <DarkInput value={exp.location} onChange={v => update(i, "location", v)} placeholder="Location" />
            <DarkTextarea value={exp.description} onChange={v => update(i, "description", v)} placeholder="Description…" rows={2} />
            <div>
              <p className="text-[11px] text-slate-400 mb-1.5">Achievements</p>
              <div className="space-y-1.5">
                {(exp.achievements || []).map((a, ai) => (
                  <div key={ai} className="flex gap-2">
                    <DarkInput value={a} onChange={v => updateAch(i, ai, v)} placeholder={`Achievement ${ai + 1}`} />
                    <button onClick={() => removeAch(i, ai)} className="text-slate-400 hover:text-red-500 p-1"><Trash2 className="w-3 h-3" /></button>
                  </div>
                ))}
                <button onClick={() => addAch(i)} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"><Plus className="w-3 h-3" /> Add</button>
              </div>
            </div>
          </div>
        ))}
        {experience.length === 0 && <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-3">No experience yet.</p>}
      </div>
    </div>
  );
}

function EducationEditor({ education, onChange }) {
  const add = () => onChange([...education, { institution: "", degree: "", field: "", location: "", startDate: "", endDate: "", grade: "", description: "", order: education.length }]);
  const remove = (i) => onChange(education.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(education.map((e, idx) => idx === i ? { ...e, [field]: value } : e));
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Education</span>
        <button onClick={add} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>
      <div className="space-y-3">
        {education.map((ed, i) => (
          <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Education {i + 1}</span>
              <button onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
            <DarkInput value={ed.institution} onChange={v => update(i, "institution", v)} placeholder="University / School" />
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={ed.degree} onChange={v => update(i, "degree", v)} placeholder="Degree" />
              <DarkInput value={ed.field} onChange={v => update(i, "field", v)} placeholder="Field" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={ed.startDate} onChange={v => update(i, "startDate", v)} placeholder="Start" />
              <DarkInput value={ed.endDate} onChange={v => update(i, "endDate", v)} placeholder="End" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={ed.location} onChange={v => update(i, "location", v)} placeholder="Location" />
              <DarkInput value={ed.grade} onChange={v => update(i, "grade", v)} placeholder="Grade / GPA" />
            </div>
            <DarkTextarea value={ed.description} onChange={v => update(i, "description", v)} placeholder="Details…" rows={2} />
          </div>
        ))}
        {education.length === 0 && <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-3">No education yet.</p>}
      </div>
    </div>
  );
}

function ProjectsEditor({ projects, onChange }) {
  const add = () => onChange([...projects, { title: "", slug: "", description: "", technologies: [], liveUrl: "", githubUrl: "", featured: false, order: projects.length }]);
  const remove = (i) => onChange(projects.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(projects.map((p, idx) => idx === i ? { ...p, [field]: value } : p));
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Projects</span>
        <button onClick={add} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>
      <div className="space-y-3">
        {projects.map((proj, i) => (
          <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Project {i + 1}</span>
              <button onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
            <DarkInput value={proj.title} onChange={v => update(i, "title", v)} placeholder="Project Title" />
            <DarkTextarea value={proj.description} onChange={v => update(i, "description", v)} placeholder="Description…" rows={2} />
            <DarkInput value={(proj.technologies || []).join(", ")} onChange={v => update(i, "technologies", v.split(",").map(t => t.trim()).filter(Boolean))} placeholder="React, Node.js (comma-separated)" />
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={proj.liveUrl} onChange={v => update(i, "liveUrl", v)} placeholder="Live URL" type="url" />
              <DarkInput value={proj.githubUrl} onChange={v => update(i, "githubUrl", v)} placeholder="GitHub URL" type="url" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={proj.featured || false} onChange={e => update(i, "featured", e.target.checked)} className="accent-violet-600" />
              <span className="text-xs text-slate-500 dark:text-slate-400">Featured project</span>
            </label>
          </div>
        ))}
        {projects.length === 0 && <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-3">No projects yet.</p>}
      </div>
    </div>
  );
}

function TestimonialsEditor({ testimonials, onChange }) {
  const add = () => onChange([...testimonials, { name: "", role: "", company: "", avatar: "", message: "", rating: 5, order: testimonials.length }]);
  const remove = (i) => onChange(testimonials.filter((_, idx) => idx !== i));
  const update = (i, field, value) => onChange(testimonials.map((t, idx) => idx === i ? { ...t, [field]: value } : t));
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Testimonials</span>
        <button onClick={add} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>
      <div className="space-y-3">
        {testimonials.map((t, i) => (
          <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Testimonial {i + 1}</span>
              <button onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={t.name} onChange={v => update(i, "name", v)} placeholder="Name" />
              <DarkInput value={t.role} onChange={v => update(i, "role", v)} placeholder="Role" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <DarkInput value={t.company} onChange={v => update(i, "company", v)} placeholder="Company" />
              <DarkInput value={String(t.rating || 5)} onChange={v => update(i, "rating", Number(v))} placeholder="Rating" type="number" />
            </div>
            <DarkTextarea value={t.message} onChange={v => update(i, "message", v)} placeholder="Message…" rows={2} />
          </div>
        ))}
        {testimonials.length === 0 && <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-3">No testimonials yet.</p>}
      </div>
    </div>
  );
}

function SocialLinksEditor({ socialLinks, onChange }) {
  const fields = [
    { key: "github", label: "GitHub" }, { key: "linkedin", label: "LinkedIn" },
    { key: "twitter", label: "Twitter / X" }, { key: "instagram", label: "Instagram" },
    { key: "youtube", label: "YouTube" }, { key: "dribbble", label: "Dribbble" },
    { key: "behance", label: "Behance" }, { key: "medium", label: "Medium" },
  ];
  const customLinks = Array.isArray(socialLinks?.customLinks) ? socialLinks.customLinks : [];
  const updateCustom = (idx, field, val) => { const next = [...customLinks]; next[idx] = { ...(next[idx] || {}), [field]: val }; onChange({ ...socialLinks, customLinks: next }); };
  return (
    <div className="space-y-3">
      {fields.map(({ key, label }) => (
        <Field key={key} label={label}>
          <DarkInput value={socialLinks[key] || ""} onChange={v => onChange({ ...socialLinks, [key]: v })} placeholder={`https://${key}.com/`} type="url" />
        </Field>
      ))}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Custom Links</p>
        <div className="space-y-2">
          {customLinks.map((link, idx) => (
            <div key={idx} className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <DarkInput value={link?.label || ""} onChange={v => updateCustom(idx, "label", v)} placeholder="Label" />
                <DarkInput value={link?.url || ""} onChange={v => updateCustom(idx, "url", v)} placeholder="URL" type="url" />
              </div>
              <button onClick={() => onChange({ ...socialLinks, customLinks: customLinks.filter((_, i) => i !== idx) })} className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors">
                <Trash2 className="w-3 h-3" /> Remove
              </button>
            </div>
          ))}
          <button onClick={() => onChange({ ...socialLinks, customLinks: [...customLinks, { label: "", url: "" }] })}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors">
            <Plus className="w-3.5 h-3.5" /> Add custom link
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── PRESET_PALETTES (kept from original) ─────────────────────────────────────

const PRESET_PALETTES = [
  { name: "Violet", primary: "#7c3aed", secondary: "#6d28d9", bg: "#f5f3ff", text: "#1e1b4b" },
  { name: "Blue",   primary: "#2563eb", secondary: "#1d4ed8", bg: "#f8fafc", text: "#0f172a" },
  { name: "Rose",   primary: "#e11d48", secondary: "#be123c", bg: "#fff1f2", text: "#1c1917" },
  { name: "Teal",   primary: "#0d9488", secondary: "#0f766e", bg: "#f0fdfa", text: "#134e4a" },
  { name: "Amber",  primary: "#d97706", secondary: "#b45309", bg: "#faf9f6", text: "#1c1917" },
  { name: "Dark",   primary: "#f8fafc", secondary: "#e2e8f0", bg: "#0f172a", text: "#f8fafc" },
];

function camelToLabel(key) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, s => s.toUpperCase()).trim();
}
function inferFieldType(key) {
  const lower = key.toLowerCase();
  if (lower.endsWith("color")) return "color";
  return "text";
}

// ─── General Settings Panel (right panel — matches screenshot) ─────────────────

function GeneralSettingsPanel({ portfolio, setPortfolio, onLogoUpload, logoUploading }) {
  const c = portfolio.customization || {};
  const templateDefaults = portfolio.templateDefaultCustomization || {};
  const updateC = (key, value) => setPortfolio(p => ({ ...p, customization: { ...(p.customization || {}), [key]: value } }));

  const colorFields = Object.keys(templateDefaults).filter(k => inferFieldType(k) === "color").map(k => ({ key: k, label: camelToLabel(k), defaultValue: String(templateDefaults[k] || "") }));
  const displayColorFields = colorFields.length > 0 ? colorFields : [
    { key: "primaryColor",    label: "Primary Color",    defaultValue: "#7c3aed" },
    { key: "secondaryColor",  label: "Secondary Color",  defaultValue: "#ec4899" },
    { key: "backgroundColor", label: "Background Color", defaultValue: "#ffffff" },
    { key: "textColor",       label: "Text Color",       defaultValue: "#1a1a1a" },
  ];

  const applyPreset = palette => {
    const patch = {};
    if ("primaryColor"    in templateDefaults || true) patch.primaryColor    = palette.primary;
    if ("secondaryColor"  in templateDefaults || true) patch.secondaryColor  = palette.secondary;
    if ("backgroundColor" in templateDefaults) patch.backgroundColor = palette.bg;
    if ("textColor"       in templateDefaults) patch.textColor       = palette.text;
    setPortfolio(p => ({ ...p, customization: { ...(p.customization || {}), ...patch } }));
  };

  const logoUrl = c.logoUrl || "";

  return (
    <div className="overflow-y-auto flex-1 min-h-0">
      {/* Site Identity */}
      <PanelGroup title="Site Identity">
        {/* Logo */}
        <div className="space-y-2">
          <PanelLabel>Logo</PanelLabel>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
              {logoUrl
                ? <img src={logoUrl} alt="" className="w-full h-full object-contain p-1" />
                : <ImageIcon className="w-5 h-5 text-slate-300 dark:text-slate-600" />
              }
            </div>
            <label className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[12px] font-medium cursor-pointer transition-colors ${logoUploading ? "opacity-60 cursor-not-allowed border-slate-200 dark:border-slate-700 text-slate-400" : "border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"}`}>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" onChange={async e => { const f = e.target.files?.[0]; if (f) { await onLogoUpload(f); e.target.value = ""; }}} disabled={logoUploading} className="hidden" />
              {logoUploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
              {logoUploading ? "Uploading…" : "Change Logo"}
            </label>
          </div>
        </div>
        {/* Site Title */}
        <div>
          <PanelLabel>Site Title</PanelLabel>
          <PanelInput value={portfolio.title || ""} onChange={v => setPortfolio(p => ({ ...p, title: v }))} placeholder="My Portfolio" />
        </div>
        {/* Tagline */}
        <div>
          <PanelLabel>Tagline</PanelLabel>
          <PanelInput value={portfolio.profile?.tagline || ""} onChange={v => setPortfolio(p => ({ ...p, profile: { ...(p.profile || {}), tagline: v } }))} placeholder="Product Designer" />
        </div>
      </PanelGroup>

      {/* Theme */}
      <PanelGroup title="Theme">
        {/* Color presets */}
        <div className="grid grid-cols-3 gap-1.5">
          {PRESET_PALETTES.map(palette => (
            <button key={palette.name} type="button" onClick={() => applyPreset(palette)}
              className="flex flex-col items-center gap-1.5 p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-300 dark:hover:border-violet-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-[11px] text-slate-600 dark:text-slate-400">
              <div className="flex gap-1">
                <div className="w-4 h-4 rounded-full ring-1 ring-black/10" style={{ backgroundColor: palette.primary }} />
                <div className="w-4 h-4 rounded-full ring-1 ring-black/10" style={{ backgroundColor: palette.bg }} />
              </div>
              <span className="font-medium">{palette.name}</span>
            </button>
          ))}
        </div>
        {/* Color fields */}
        {displayColorFields.map(({ key, label, defaultValue }) => (
          <ColorField key={key} label={label} value={c[key] || ""} onChange={v => updateC(key, v)} defaultValue={defaultValue} />
        ))}
        {/* Typography */}
        <div>
          <PanelLabel>Typography</PanelLabel>
          <PanelSelect
            value={c.fontFamily || "Inter"}
            onChange={v => updateC("fontFamily", v)}
            options={[
              { value: "Inter", label: "Inter" },
              { value: "Poppins", label: "Poppins" },
              { value: "Roboto", label: "Roboto" },
              { value: "Montserrat", label: "Montserrat" },
              { value: "Open Sans", label: "Open Sans" },
              { value: "Lato", label: "Lato" },
              { value: "Playfair Display", label: "Playfair Display" },
              { value: "Space Grotesk", label: "Space Grotesk" },
            ]}
          />
        </div>
      </PanelGroup>

      {/* Layout */}
      <PanelGroup title="Layout">
        <div>
          <PanelLabel>Container Width</PanelLabel>
          <PanelSelect
            value={c.containerWidth || "wide"}
            onChange={v => updateC("containerWidth", v)}
            options={[
              { value: "full",     label: "Full Width" },
              { value: "wide",     label: "Wide (1280px)" },
              { value: "standard", label: "Standard (1024px)" },
              { value: "narrow",   label: "Narrow (768px)" },
            ]}
          />
        </div>
        <div>
          <PanelLabel>Content Style</PanelLabel>
          <PanelSelect
            value={c.contentStyle || "light"}
            onChange={v => updateC("contentStyle", v)}
            options={[
              { value: "light", label: "Light" },
              { value: "dark",  label: "Dark" },
            ]}
          />
        </div>
      </PanelGroup>

      {/* Other Settings */}
      <PanelGroup title="Other Settings">
        {[
          { key: "darkMode",    label: "Enable Dark Mode" },
          { key: "smoothScroll", label: "Smooth Scroll" },
          { key: "backToTop",   label: "Back to Top Button" },
        ].map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between py-0.5">
            <span className="text-[13px] text-slate-700 dark:text-slate-300">{label}</span>
            <Toggle checked={!!c[key]} onChange={val => updateC(key, val)} />
          </div>
        ))}
      </PanelGroup>
    </div>
  );
}

// ─── SEO panel ─────────────────────────────────────────────────────────────────

function SeoPanel({ portfolio, setPortfolio }) {
  return (
    <div className="overflow-y-auto flex-1 min-h-0">
      <PanelGroup title="SEO Settings">
        <div>
          <PanelLabel>Meta Title</PanelLabel>
          <PanelInput value={portfolio.seo?.metaTitle || portfolio.title || ""} onChange={v => setPortfolio(p => ({ ...p, seo: { ...(p.seo || {}), metaTitle: v } }))} placeholder="My Portfolio — Designer" />
        </div>
        <div>
          <PanelLabel>Meta Description</PanelLabel>
          <PanelTextarea value={portfolio.seo?.metaDescription || portfolio.description || ""} onChange={v => setPortfolio(p => ({ ...p, seo: { ...(p.seo || {}), metaDescription: v } }))} placeholder="A short description for search engines…" rows={3} />
        </div>
        <div>
          <PanelLabel>Keywords</PanelLabel>
          <PanelInput value={portfolio.seo?.keywords || ""} onChange={v => setPortfolio(p => ({ ...p, seo: { ...(p.seo || {}), keywords: v } }))} placeholder="designer, portfolio, ux" />
        </div>
      </PanelGroup>
      <PanelGroup title="Open Graph">
        <div>
          <PanelLabel>OG Title</PanelLabel>
          <PanelInput value={portfolio.seo?.ogTitle || ""} onChange={v => setPortfolio(p => ({ ...p, seo: { ...(p.seo || {}), ogTitle: v } }))} placeholder="My Portfolio" />
        </div>
        <div>
          <PanelLabel>OG Description</PanelLabel>
          <PanelTextarea value={portfolio.seo?.ogDescription || ""} onChange={v => setPortfolio(p => ({ ...p, seo: { ...(p.seo || {}), ogDescription: v } }))} rows={2} placeholder="Share description…" />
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
          <PanelSelect value={portfolio.status || "draft"} onChange={v => setPortfolio(p => ({ ...p, status: v }))}
            options={[{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "archived", label: "Archived" }]} />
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
          <p className="text-[12px] text-red-600 dark:text-red-400 mb-3">Permanently delete this portfolio. This cannot be undone.</p>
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
              <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">Delete Portfolio?</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                <strong className="text-slate-700 dark:text-slate-200">&ldquo;{portfolio.title}&rdquo;</strong> will be permanently deleted.
              </p>
              <div className="flex gap-3">
                <button className="flex-1 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors" onClick={() => setConfirmDelete(false)} disabled={deleting}>Cancel</button>
                <button className="flex-1 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  onClick={async () => { setDeleting(true); await onDelete(); setDeleting(false); }} disabled={deleting}>
                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete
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
  { id: "experience",   icon: Briefcase,     label: "Experience",    color: "text-emerald-500" },
  { id: "education",    icon: GraduationCap, label: "Education",     color: "text-cyan-500" },
  { id: "projects",     icon: LayoutTemplate,label: "Projects",      color: "text-rose-500" },
  { id: "testimonials", icon: MessageSquare, label: "Testimonials",  color: "text-pink-500" },
  { id: "contact",      icon: Phone,         label: "Contact",       color: "text-teal-500" },
];

const TAB_TO_SECTION_KEY = {
  hero: "profile", about: "about", skills: "skills", experience: "experience",
  education: "education", projects: "projects", testimonials: "testimonials",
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

export default function EditPage() {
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

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [savingSection, setSavingSection] = useState(null);
  const [toast, setToast] = useState(null);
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

  const showToast = useCallback((msg, type = "success") => setToast({ message: msg, type }), []);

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

  // Load
  useEffect(() => {
    if (!id) { router.replace("/dashboard/overview"); return; }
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
  }, [id, router]);

  // Save all
  const handleSave = useCallback(async () => {
    if (!portfolio || saving) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/portfolios/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(portfolio) });
      const data = await res.json();
      if (res.ok) { setPortfolio(data.portfolio); setSavedPortfolio(data.portfolio); showToast("Portfolio saved.", "success"); }
      else showToast(data.error || "Failed to save.", "error");
    } catch { showToast("Something went wrong.", "error"); } finally { setSaving(false); }
  }, [id, portfolio, saving, showToast]);

  // Publish
  const handlePublish = useCallback(async () => {
    if (!portfolio || publishing) return;
    setPublishing(true);
    try {
      const res = await fetch(`/api/portfolios/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...portfolio, status: "published" }) });
      const data = await res.json();
      if (res.ok) { setPortfolio(data.portfolio); setSavedPortfolio(data.portfolio); showToast("Portfolio published!", "success"); }
      else showToast(data.error || "Failed to publish.", "error");
    } catch { showToast("Something went wrong.", "error"); } finally { setPublishing(false); }
  }, [id, portfolio, publishing, showToast]);

  // Delete
  const handleDelete = useCallback(async () => {
    try {
      const res = await fetch(`/api/portfolios/${id}`, { method: "DELETE" });
      if (res.ok) router.push("/dashboard/overview");
      else showToast("Failed to delete.", "error");
    } catch { showToast("Something went wrong.", "error"); }
  }, [id, router, showToast]);

  // Save section
  const handleSaveSection = useCallback(async () => {
    if (!portfolio || !selectedSection || savingSection) return;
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
      if (res.ok) { setPortfolio(data.portfolio); setSavedPortfolio(data.portfolio); showToast("Section saved.", "success"); }
      else showToast(data.error || "Failed to save section.", "error");
    } catch { showToast("Something went wrong.", "error"); } finally { setSavingSection(null); }
  }, [id, portfolio, selectedSection, savingSection, showToast]);

  // Avatar upload
  const handleAvatarUpload = useCallback(async file => {
    if (!file || !id) return;
    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) { showToast("Use JPEG, PNG, WebP, or GIF.", "error"); return; }
    if (file.size > MAX_AVATAR_SIZE_MB * 1024 * 1024) { showToast(`Avatar must be under ${MAX_AVATAR_SIZE_MB}MB.`, "error"); return; }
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

  // Logo upload
  const handleLogoUpload = useCallback(async file => {
    if (!file || !id) return;
    const allowed = [...ALLOWED_AVATAR_TYPES, "image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon"];
    if (!allowed.includes(file.type)) { showToast("Use JPEG, PNG, WebP, GIF, SVG, or ICO.", "error"); return; }
    if (file.size > MAX_AVATAR_SIZE_MB * 1024 * 1024) { showToast(`Logo must be under ${MAX_AVATAR_SIZE_MB}MB.`, "error"); return; }
    setLogoUploading(true);
    try {
      const formData = new FormData(); formData.append("file", file);
      const res = await fetch(`/api/portfolios/${id}/upload-logo`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) { showToast(data.error || "Failed to upload.", "error"); return; }
      const url = data?.url || data?.portfolio?.customization?.logoUrl;
      if (url) setPortfolio(p => ({ ...p, customization: { ...(p?.customization || {}), logoUrl: url, faviconUrl: url } }));
      showToast("Logo uploaded.", "success");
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

  if (loading) return <LoadingPage />;
  if (notFound) return (
    <div className="flex flex-col h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Portfolio Not Found</h2>
      <button onClick={() => router.push("/dashboard/overview")} className="px-5 py-2.5 bg-violet-600 text-white rounded-xl font-medium hover:bg-violet-700 transition-colors">Back to Dashboard</button>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white overflow-hidden select-none">

      {/* ── Top bar ──────────────────────────────────────────────────────────── */}
      <header className="h-[52px] shrink-0 flex items-center gap-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-20 px-4">
        {/* Left: back + title */}
        <div className="flex items-center gap-3 min-w-0 shrink-0 mr-4">
          <button type="button"
            onClick={() => {
              if (isDirty && !window.confirm("You have unsaved changes. Leave without saving?")) return;
              router.push("/dashboard/overview");
            }}
            className="flex items-center gap-1.5 text-[13px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 shrink-0" />
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[14px] font-semibold text-slate-800 dark:text-white truncate max-w-[120px]">{portfolio?.title || "Edit Portfolio"}</span>
            <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
              portfolio?.status === "published" ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
              : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"}`}>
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
        <nav className="flex-1 flex items-center justify-center gap-0.5">
          {TOP_TABS.map(tab => (
            <button key={tab.id} type="button" onClick={() => { setActiveTopTab(tab.id); if (tab.id !== "sections") setSelectedSection(null); }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-all ${
                activeTopTab === tab.id
                  ? "bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}>
              <tab.icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Right: device + actions */}
        <div className="flex items-center gap-2 shrink-0 ml-4">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
            {[{ id: "desktop", icon: Monitor }, { id: "tablet", icon: Tablet }, { id: "mobile", icon: Smartphone }].map(d => (
              <button key={d.id} type="button" onClick={() => setDevice(d.id)}
                className={`p-1.5 rounded-md transition-all ${device === d.id ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" : "text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
                <d.icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
          {viewUrl && (
            <button type="button" onClick={() => window.open(viewUrl, "_blank")}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[12px] font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <ExternalLink className="w-3 h-3" /> View live
            </button>
          )}
          <button type="button" onClick={handleSave} disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[12px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save
          </button>
          <button type="button" onClick={handlePublish} disabled={publishing}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-semibold shadow-sm shadow-violet-500/25 disabled:opacity-60 transition-colors">
            {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {portfolio?.status === "published" ? "Update" : "Publish"}
          </button>
        </div>
      </header>

      {/* ── 3-column body ────────────────────────────────────────────────────── */}
      <div className="flex-1 flex min-h-0 overflow-hidden">

        {/* ── Left sidebar — Sections list ──────────────────────────────────── */}
        <aside className="w-[220px] shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
          <div className="px-4 pt-4 pb-2 shrink-0">
            <p className="text-[13px] font-semibold text-slate-800 dark:text-white">Sections</p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Drag and drop to reorder sections</p>
          </div>
          <nav className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5 min-h-0">
            {SECTIONS.map(section => {
              const active = selectedSection === section.id && activeTopTab === "sections";
              return (
                <button key={section.id} type="button"
                  onClick={() => { setSelectedSection(active ? null : section.id); setActiveTopTab("sections"); }}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[13px] font-medium transition-all group ${
                    active ? "bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  }`}>
                  <GripVertical className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab" />
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${active ? "bg-violet-100 dark:bg-violet-500/20" : "bg-slate-100 dark:bg-slate-800"}`}>
                    <section.icon className={`w-3.5 h-3.5 ${active ? "text-violet-600 dark:text-violet-400" : section.color}`} />
                  </div>
                  <span className="truncate">{section.label}</span>
                  {active && <ChevronRight className="w-3.5 h-3.5 ml-auto shrink-0 text-violet-500" />}
                </button>
              );
            })}
          </nav>
          <div className="px-3 py-3 border-t border-slate-100 dark:border-slate-800 shrink-0">
            <button type="button" className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-[12px] font-medium text-slate-400 dark:text-slate-500 hover:border-violet-400 dark:hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-500/5 transition-all">
              <Plus className="w-3.5 h-3.5" /> Add New Section
            </button>
          </div>
        </aside>

        {/* ── Center — Live Preview ─────────────────────────────────────────── */}
        <main ref={containerRef} className="flex-1 min-w-0 bg-[#dcdce4] dark:bg-[#0a0a14] overflow-hidden flex items-center justify-center">
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "center center",
              transition: "transform 0.2s ease-out",
            }}
            className="flex items-center justify-center"
          >
            {device === "desktop" && (
              <div className="w-[1280px] h-[800px] flex flex-col rounded-xl overflow-hidden border border-slate-300/80 dark:border-slate-700 bg-white shadow-2xl shadow-black/20">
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
                  className="flex-1 w-full border-0 bg-white"
                  title="portfolio-preview"
                />
              </div>
            )}

            {device === "tablet" && (
              <IPadMockup screenWidth={820} screenType="modern" frameColor="#1c1c1e">
                <iframe
                  ref={previewIframeRef}
                  src="/preview"
                  className="w-full h-full border-0"
                  title="portfolio-preview"
                />
              </IPadMockup>
            )}

            {device === "mobile" && (
              <IPhoneMockup screenWidth={390}>
                <iframe
                  ref={previewIframeRef}
                  src="/preview"
                  className="w-full h-full border-0"
                  title="portfolio-preview"
                />
              </IPhoneMockup>
            )}
          </div>
        </main>

        {/* ── Right panel ───────────────────────────────────────────────────── */}
        <aside className="w-[272px] shrink-0 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">

          {/* Panel header */}
          {selectedSection && activeTopTab === "sections" ? (
            // Section editor header
            <div className="shrink-0 flex items-center justify-between px-4 h-12 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setSelectedSection(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[13px] font-semibold text-slate-800 dark:text-white">{selectedSectionMeta?.label}</span>
              </div>
              <button type="button" onClick={handleSaveSection} disabled={savingSection !== null || !portfolio}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-semibold disabled:opacity-60 transition-colors">
                {savingSection === selectedSection ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                Save
              </button>
            </div>
          ) : (
            // General / Advanced tabs header
            <div className="shrink-0 flex border-b border-slate-100 dark:border-slate-800">
              {["general", "advanced"].map(tab => (
                <button key={tab} type="button" onClick={() => setRightPanelTab(tab)}
                  className={`flex-1 py-3 text-[12px] font-semibold capitalize transition-colors ${
                    rightPanelTab === tab
                      ? "text-violet-700 dark:text-violet-300 border-b-2 border-violet-600"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                  }`}>
                  {tab}
                </button>
              ))}
            </div>
          )}

          {/* Panel content */}
          <AnimatePresence mode="wait">
            <motion.div key={selectedSection || activeTopTab} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.12 }}
              className="flex-1 flex flex-col min-h-0 overflow-hidden">

              {/* Section editor */}
              {selectedSection && activeTopTab === "sections" && portfolio && (
                <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                  {selectedSection === "hero" && <HeroEditor profile={portfolio.profile || {}} logoUrl={portfolio.customization?.logoUrl || ""} onChange={v => setPortfolio(p => ({ ...p, profile: v }))} onAvatarUpload={handleAvatarUpload} onLogoUpload={handleLogoUpload} avatarUploading={avatarUploading} logoUploading={logoUploading} />}
                  {selectedSection === "about" && <AboutEditor about={portfolio.about || {}} onChange={v => setPortfolio(p => ({ ...p, about: v }))} />}
                  {selectedSection === "skills" && <SkillsEditor skills={portfolio.skills || []} onChange={v => setPortfolio(p => ({ ...p, skills: v }))} />}
                  {selectedSection === "experience" && <ExperienceEditor experience={portfolio.experience || []} onChange={v => setPortfolio(p => ({ ...p, experience: v }))} />}
                  {selectedSection === "education" && <EducationEditor education={portfolio.education || []} onChange={v => setPortfolio(p => ({ ...p, education: v }))} />}
                  {selectedSection === "projects" && <ProjectsEditor projects={portfolio.projects || []} onChange={v => setPortfolio(p => ({ ...p, projects: v }))} />}
                  {selectedSection === "testimonials" && <TestimonialsEditor testimonials={portfolio.testimonials || []} onChange={v => setPortfolio(p => ({ ...p, testimonials: v }))} />}
                  {selectedSection === "contact" && <SocialLinksEditor socialLinks={portfolio.socialLinks || {}} onChange={v => setPortfolio(p => ({ ...p, socialLinks: v }))} />}
                </div>
              )}

              {/* Default right panel based on active top tab */}
              {(!selectedSection || activeTopTab !== "sections") && portfolio && (
                <>
                  {(activeTopTab === "sections" || activeTopTab === "styling") && (
                    <GeneralSettingsPanel portfolio={portfolio} setPortfolio={setPortfolio} onLogoUpload={handleLogoUpload} logoUploading={logoUploading} />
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

      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
