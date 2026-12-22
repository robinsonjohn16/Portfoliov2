'use client';

/**
 * Contact hub — Links | Contact form | Enquiries in one glass screen.
 */

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Plus, Trash2, Github, Linkedin, Twitter, Instagram, Youtube, Dribbble,
  Globe, ExternalLink, GripVertical, ChevronDown, ChevronUp, Eye, EyeOff, Send,
  Paperclip, Type, Mail, Phone, Hash, Calendar, Clock, Link as LinkIcon,
  AlignLeft, List, CheckSquare, Circle, Settings2, MailOpen, ChevronLeft,
  ChevronRight, HardDrive, AlertTriangle, Sparkles, Briefcase, UserRound,
  Palette, Zap, LayoutTemplate,
} from "lucide-react";
import Link from "next/link";
import { LoadingPage } from "@/components/ui/Loading";
import { AutoIconField } from "@/components/ui/AutoIconField";
import { useDashboard } from "../../DashboardContext";
import { MessageBanner, SaveBar, inputClass, labelClass } from "../SectionPageLayout";
import { DashPageHeader, dashBtnPrimary, dashBtnSecondary, dashBadge } from "@/components/dashboard/ui";
import {
  CONTACT_FORM_TEMPLATES,
  instantiateTemplate,
} from "@/lib/contact-form-templates";

// ─── Tabs ─────────────────────────────────────────────────────────────────────

const TABS = [
  { id: "links", label: "Links" },
  { id: "form", label: "Contact form" },
  { id: "enquiries", label: "Enquiries" },
];

function normalizeTab(raw) {
  if (raw === "form" || raw === "enquiries") return raw;
  return "links";
}

// ─── Links constants ──────────────────────────────────────────────────────────

const EMPTY_CUSTOM_LINK = { label: "", url: "", icon: "", iconManual: false };

const SOCIAL_KEYS = [
  { key: "github",    label: "GitHub",       icon: Github,    placeholder: "https://github.com/username"     },
  { key: "linkedin",  label: "LinkedIn",     icon: Linkedin,  placeholder: "https://linkedin.com/in/username" },
  { key: "twitter",   label: "Twitter / X",  icon: Twitter,   placeholder: "https://twitter.com/username"    },
  { key: "instagram", label: "Instagram",    icon: Instagram, placeholder: "https://instagram.com/username"  },
  { key: "youtube",   label: "YouTube",      icon: Youtube,   placeholder: "https://youtube.com/@channel"    },
  { key: "dribbble",  label: "Dribbble",     icon: Dribbble,  placeholder: "https://dribbble.com/username"   },
  { key: "behance",   label: "Behance",      icon: Globe,     placeholder: "https://behance.net/username"    },
  { key: "medium",    label: "Medium",       icon: Globe,     placeholder: "https://medium.com/@username"    },
];
const DEFAULT_SOCIAL = Object.fromEntries(SOCIAL_KEYS.map(({ key }) => [key, ""]));
DEFAULT_SOCIAL.customLinks = [];

// ─── Form constants ───────────────────────────────────────────────────────────

const FIELD_TYPES = [
  { type: "text",     label: "Short Text",  icon: Type,        color: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-500/10" },
  { type: "email",    label: "Email",       icon: Mail,        color: "text-accent",     bg: "bg-accent-soft dark:bg-accent-muted" },
  { type: "phone",    label: "Phone",       icon: Phone,       color: "text-emerald-500",bg: "bg-emerald-50 dark:bg-emerald-500/10" },
  { type: "number",   label: "Number",      icon: Hash,        color: "text-amber-500",  bg: "bg-amber-50 dark:bg-amber-500/10" },
  { type: "date",     label: "Date",        icon: Calendar,    color: "text-accent",     bg: "bg-accent-soft dark:bg-accent-muted/10" },
  { type: "time",     label: "Time",        icon: Clock,       color: "text-cyan-500",   bg: "bg-cyan-50 dark:bg-cyan-500/10" },
  { type: "url",      label: "URL",         icon: LinkIcon,    color: "text-indigo-600", bg: "bg-indigo-50 dark:bg-indigo-500/10" },
  { type: "textarea", label: "Long Text",   icon: AlignLeft,   color: "text-teal-500",   bg: "bg-teal-50 dark:bg-teal-500/10" },
  { type: "select",   label: "Dropdown",    icon: List,        color: "text-accent",     bg: "bg-accent-soft dark:bg-accent-muted/10" },
  { type: "radio",    label: "Radio",       icon: Circle,      color: "text-accent",     bg: "bg-accent-soft dark:bg-accent-muted" },
  { type: "checkbox", label: "Checkbox",    icon: CheckSquare, color: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-500/10" },
  { type: "file",     label: "File Upload", icon: Paperclip,   color: "text-amber-600",  bg: "bg-amber-50 dark:bg-amber-500/10" },
];

const CHOICE_TYPES = new Set(["select", "radio", "checkbox"]);

const TEMPLATE_ICONS = {
  simple: Mail,
  project: Briefcase,
  hire: UserRound,
  brief: Palette,
  lead: Zap,
};

function genId() {
  return `field_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function newField(type) {
  return {
    id: genId(),
    type,
    label: FIELD_TYPES.find((f) => f.type === type)?.label ?? type,
    placeholder: "",
    required: false,
    options: CHOICE_TYPES.has(type) ? ["Option 1", "Option 2"] : [],
    order: 0,
  };
}

function getMeta(type) {
  return FIELD_TYPES.find((f) => f.type === type) ?? FIELD_TYPES[0];
}

function FormTemplatePicker({ onPick, compact = false }) {
  return (
    <div className={compact ? "space-y-3" : "space-y-4"}>
      {!compact && (
        <div className="text-center space-y-1.5 px-2">
          <div className="mx-auto w-11 h-11 rounded-[14px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent">
            <LayoutTemplate className="w-5 h-5" />
          </div>
          <p className="text-[14px] font-bold text-ink">Start from a template</p>
          <p className="text-[12.5px] text-muted max-w-[420px] mx-auto leading-relaxed">
            Pick a ready-made form — then tweak labels, fields, and options in the builder.
          </p>
        </div>
      )}
      <div className={`grid gap-2.5 ${compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}>
        {CONTACT_FORM_TEMPLATES.map((tpl) => {
          const Icon = TEMPLATE_ICONS[tpl.id] || Sparkles;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onPick(tpl)}
              className="group text-left rounded-[16px] border border-border dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.03] hover:border-accent/40 hover:bg-accent-soft/40 dark:hover:bg-accent-muted/30 p-3.5 transition-all active:scale-[0.99]"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-[12px] bg-accent-soft dark:bg-accent-muted text-accent flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[13px] font-bold text-ink">{tpl.name}</span>
                    {tpl.badge ? (
                      <span className={`${dashBadge} bg-accent-soft dark:bg-accent-muted text-accent normal-case tracking-normal`}>
                        {tpl.badge}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11.5px] text-muted mt-1 leading-snug line-clamp-2">{tpl.description}</p>
                  <p className="text-[10.5px] font-semibold text-muted/80 mt-2 tabular-nums">
                    {tpl.fields.length} field{tpl.fields.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Shared chrome ────────────────────────────────────────────────────────────

function NoPortfolioPrompt() {
  return (
    <div className="builder-card p-10 text-center">
      <h2 className="text-xl font-bold text-ink mb-2">No portfolio yet</h2>
      <p className="text-muted text-sm mb-4">Create a portfolio first to edit Contact.</p>
      <Link href="/" className={`${dashBtnPrimary} inline-flex`}>Create Portfolio</Link>
    </div>
  );
}

function TabChips({ tab, onChange, unread = 0 }) {
  return (
    <div className="builder-tabs">
      {TABS.map(({ id, label }) => {
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`inline-flex items-center gap-1.5 ${active ? "builder-tab builder-tab-active" : "builder-tab"}`}
          >
            {label}
            {id === "enquiries" && unread > 0 && (
              <span className={`${dashBadge} !bg-accent !text-white normal-case tracking-normal !text-[10px] !px-1.5 !py-0`}>
                {unread}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─── Links panel ──────────────────────────────────────────────────────────────

function LinksPanel({ socialLinks, setSocial, draftLink, setDraftLink, addCustomLink, updateCustomLink }) {
  return (
    <div className="space-y-5">
      <div className="builder-card p-6 md:p-[26px] space-y-6">
        <div>
          <h2 className="text-[15px] font-bold text-ink">Social profiles</h2>
          <p className="text-[12.5px] text-muted mt-1">Link the profiles people will check first.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SOCIAL_KEYS.map(({ key, label, icon: LucideIcon, placeholder }) => (
            <div key={key} className="space-y-1.5">
              <label className={`${labelClass} flex items-center gap-2`}>
                <LucideIcon className="w-3.5 h-3.5 text-muted" />
                {label}
              </label>
              <div className="relative">
                <LucideIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none z-[1]" />
                <input
                  type="text"
                  value={socialLinks[key] || ""}
                  onChange={(e) => setSocial(key, e.target.value)}
                  placeholder={placeholder}
                  className={`${inputClass} builder-input-icon`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="builder-card p-6 md:p-[26px] space-y-4">
        <div>
          <h2 className="text-[15px] font-bold text-ink">Custom links</h2>
          <p className="text-[12.5px] text-muted mt-1">
            Blog, resume, Notion — any label + icon you want on the contact section.
          </p>
        </div>

        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {(socialLinks.customLinks || []).map((link, i) => (
              <motion.div
                key={`custom-link-${i}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col sm:flex-row items-start gap-3 p-4 rounded-[18px] border border-border dark:border-white/[0.07] bg-subtle/50 dark:bg-white/[0.02] group/link"
              >
                <div className="shrink-0">
                  <AutoIconField
                    label="Icon"
                    preset="links"
                    value={link.icon || ""}
                    iconManual={link.iconManual}
                    suggestFrom={link.label}
                    onChange={({ icon, iconManual }) => updateCustomLink(i, { icon, iconManual })}
                    hint=""
                  />
                </div>
                <div className="flex-1 min-w-0 grid grid-cols-1 gap-3 w-full">
                  <div className="space-y-1.5">
                    <label className={labelClass}>Label</label>
                    <input
                      type="text"
                      value={link.label || ""}
                      onChange={(e) => updateCustomLink(i, { label: e.target.value })}
                      placeholder="e.g. My Blog"
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>URL</label>
                    <input
                      type="text"
                      value={link.url || ""}
                      onChange={(e) => updateCustomLink(i, { url: e.target.value })}
                      placeholder="https://…"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="flex sm:flex-col items-center gap-1 sm:pt-7 opacity-100 sm:opacity-0 sm:group-hover/link:opacity-100 transition-opacity">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg hover:bg-accent-soft dark:hover:bg-accent/10 text-muted hover:text-accent transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSocial("customLinks", socialLinks.customLinks.filter((_, j) => j !== i))}
                    className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 text-muted hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <div className="p-4 rounded-[18px] border border-dashed border-border dark:border-white/[0.1] bg-white/40 dark:bg-white/[0.02] space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">Add custom link</p>
            <div className="flex flex-col sm:flex-row items-start gap-3">
              <AutoIconField
                label="Icon"
                preset="links"
                value={draftLink.icon}
                iconManual={draftLink.iconManual}
                suggestFrom={draftLink.label}
                onChange={({ icon, iconManual }) => setDraftLink((p) => ({ ...p, icon, iconManual }))}
                hint=""
              />
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <div className="space-y-1.5">
                  <label className={labelClass}>Label</label>
                  <input
                    type="text"
                    value={draftLink.label}
                    onChange={(e) => setDraftLink((p) => ({ ...p, label: e.target.value }))}
                    placeholder="Label (e.g. My Medium Blog)"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={labelClass}>URL</label>
                  <input
                    type="text"
                    value={draftLink.url}
                    onChange={(e) => setDraftLink((p) => ({ ...p, url: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomLink();
                      }
                    }}
                    placeholder="https://…"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={addCustomLink}
              className={`${dashBtnSecondary} !h-10`}
            >
              <Plus className="w-3.5 h-3.5" /> Add link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Form builder pieces ──────────────────────────────────────────────────────

function FieldCard({ field, onUpdate, onRemove, isSelected, onSelect }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  const meta = getMeta(field.type);
  const IconCmp = meta.icon;

  const updateOption = (idx, val) => {
    const opts = [...(field.options ?? [])];
    opts[idx] = val;
    onUpdate({ options: opts });
  };
  const addOption = () => onUpdate({ options: [...(field.options ?? []), `Option ${(field.options?.length ?? 0) + 1}`] });
  const removeOption = (idx) => onUpdate({ options: (field.options ?? []).filter((_, i) => i !== idx) });

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group builder-card !rounded-[18px] overflow-hidden transition-all duration-150 ${
        isSelected ? "!border-accent/50 ring-2 ring-accent/20 shadow-lg shadow-accent/10" : ""
      }`}
    >
      <div className="flex items-center gap-3 px-4 py-3.5 cursor-pointer" onClick={onSelect}>
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="text-muted/50 hover:text-muted cursor-grab active:cursor-grabbing shrink-0 transition-colors"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <div className={`w-7 h-7 rounded-lg ${meta.bg} flex items-center justify-center shrink-0`}>
          <IconCmp className={`w-3.5 h-3.5 ${meta.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-ink truncate">
            {field.label || <span className="text-muted italic font-normal">Untitled field</span>}
          </p>
          <p className="text-[11px] text-muted mt-0.5">{meta.label}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {field.required && (
            <span className="text-[10px] font-bold uppercase tracking-wide text-rose-500 bg-rose-50 dark:bg-rose-500/10 px-1.5 py-0.5 rounded-md">
              req
            </span>
          )}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="w-6 h-6 flex items-center justify-center rounded-lg text-muted/40 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors opacity-0 group-hover:opacity-100"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <div className={`w-6 h-6 flex items-center justify-center rounded-lg ${isSelected ? "text-accent" : "text-muted/40"}`}>
            {isSelected ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </div>
        </div>
      </div>

      {isSelected && (
        <div className="border-t border-border dark:border-white/[0.06] bg-accent-soft/30 dark:bg-accent-muted/20 px-4 py-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Label</label>
              <input
                className={inputClass}
                value={field.label}
                onChange={(e) => onUpdate({ label: e.target.value })}
                placeholder="e.g. Your name"
              />
            </div>
            {!CHOICE_TYPES.has(field.type) && field.type !== "file" && (
              <div>
                <label className={labelClass}>Placeholder</label>
                <input
                  className={inputClass}
                  value={field.placeholder}
                  onChange={(e) => onUpdate({ placeholder: e.target.value })}
                  placeholder="e.g. John Doe"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onUpdate({ required: !field.required })}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl border transition-colors w-fit ${
              field.required
                ? "border-accent/40 bg-accent-soft dark:bg-accent-muted"
                : "border-border dark:border-white/[0.08] hover:border-accent/40"
            }`}
          >
            <div className={`w-8 h-4 rounded-full transition-colors flex items-center px-0.5 ${field.required ? "bg-accent" : "bg-slate-200 dark:bg-white/[0.15]"}`}>
              <div className={`w-3 h-3 rounded-full bg-white shadow transition-transform ${field.required ? "translate-x-4" : "translate-x-0"}`} />
            </div>
            <span className={`text-[12px] font-medium ${field.required ? "text-accent" : "text-muted"}`}>
              Required field
            </span>
          </button>

          {CHOICE_TYPES.has(field.type) && (
            <div>
              <label className={labelClass}>Options</label>
              <div className="space-y-2">
                {(field.options ?? []).map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="w-4 h-4 shrink-0 flex items-center justify-center">
                      {field.type === "checkbox"
                        ? <div className="w-3 h-3 rounded border border-slate-300 dark:border-slate-600" />
                        : <div className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600" />}
                    </div>
                    <input
                      className={`${inputClass} flex-1`}
                      value={opt}
                      onChange={(e) => updateOption(idx, e.target.value)}
                      placeholder={`Option ${idx + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeOption(idx)}
                      className="text-muted/40 hover:text-rose-500 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addOption}
                  className="flex items-center gap-1.5 text-[12px] text-accent hover:text-accent-hover font-medium transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add option
                </button>
              </div>
            </div>
          )}

          {field.type === "file" && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20">
              <Paperclip className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-700 dark:text-amber-400">
                Allowed: images, PDF, Word, text, ZIP. Max 10 MB per file. File storage counts toward your plan limit.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AddFieldDrawer({ onAdd }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full flex items-center justify-center gap-2 py-3 rounded-[18px] border-2 border-dashed text-[13px] font-semibold transition-all ${
          open
            ? "border-accent/50 text-accent bg-accent-soft dark:bg-accent-muted"
            : "border-border dark:border-white/[0.08] text-muted hover:border-accent/45 hover:text-accent hover:bg-accent-soft/40"
        }`}
      >
        <Plus className={`w-4 h-4 transition-transform ${open ? "rotate-45" : ""}`} />
        {open ? "Close" : "Add Field"}
      </button>

      {open && (
        <div className="builder-card mt-3 !p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted mb-3">Choose field type</p>
          <div className="grid grid-cols-2 gap-1.5">
            {FIELD_TYPES.map(({ type, label, icon: IconCmp, color, bg }) => (
              <button
                key={type}
                type="button"
                onClick={() => { onAdd(type); setOpen(false); }}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-border/70 dark:border-white/[0.06] hover:border-accent/40 hover:bg-accent-soft/50 dark:hover:bg-accent-muted/40 text-left transition-colors group"
              >
                <div className={`w-7 h-7 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                  <IconCmp className={`w-3.5 h-3.5 ${color}`} />
                </div>
                <span className="text-[12px] font-medium text-muted group-hover:text-ink transition-colors">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const PREVIEW_INPUT =
  "w-full px-3 py-2 rounded-lg border border-border dark:border-white/[0.1] bg-white/50 dark:bg-black/10 text-[13px] text-muted pointer-events-none select-none";

function PreviewField({ field }) {
  const renderInput = () => {
    if (field.type === "textarea") {
      return (
        <div className={`${PREVIEW_INPUT} h-20 flex items-start pt-2`}>
          <span>{field.placeholder || "Your message…"}</span>
        </div>
      );
    }
    if (field.type === "select") {
      return (
        <div className={`${PREVIEW_INPUT} flex items-center justify-between`}>
          <span>{field.options?.[0] ?? "Select an option…"}</span>
          <ChevronDown className="w-3.5 h-3.5 shrink-0" />
        </div>
      );
    }
    if (field.type === "radio") {
      return (
        <div className="space-y-2 pt-0.5">
          {(field.options?.length ? field.options : ["Option 1"]).map((opt, i) => (
            <div key={i} className="flex items-center gap-2 pointer-events-none">
              <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${i === 0 ? "border-accent" : "border-slate-300 dark:border-slate-600"}`}>
                {i === 0 && <div className="w-1.5 h-1.5 rounded-full bg-accent" />}
              </div>
              <span className="text-[12px] text-muted">{opt}</span>
            </div>
          ))}
        </div>
      );
    }
    if (field.type === "checkbox") {
      return (
        <div className="space-y-2 pt-0.5">
          {(field.options?.length ? field.options : ["Option 1"]).map((opt, i) => (
            <div key={i} className="flex items-center gap-2 pointer-events-none">
              <div className={`w-3.5 h-3.5 rounded border-2 flex items-center justify-center shrink-0 ${i === 0 ? "border-accent bg-accent" : "border-slate-300 dark:border-slate-600"}`}>
                {i === 0 && <span className="text-white text-[9px] font-bold leading-none">✓</span>}
              </div>
              <span className="text-[12px] text-muted">{opt}</span>
            </div>
          ))}
        </div>
      );
    }
    if (field.type === "file") {
      return (
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 border-dashed border-border dark:border-white/[0.1] text-[12px] text-muted pointer-events-none">
          <Paperclip className="w-3.5 h-3.5 text-accent shrink-0" />
          Click to attach files
        </div>
      );
    }
    const placeholder = field.placeholder ||
      (field.type === "email" ? "you@example.com" :
       field.type === "phone" ? "+1 555 000 0000" :
       field.type === "date" ? "MM / DD / YYYY" :
       field.type === "url" ? "https://" : "Your answer…");
    return <div className={PREVIEW_INPUT}>{placeholder}</div>;
  };

  return (
    <div className="space-y-1.5">
      <p className="text-[12px] font-semibold text-ink">
        {field.label || <span className="italic font-normal text-muted">Untitled</span>}
        {field.required && <span className="text-rose-400 ml-0.5">*</span>}
      </p>
      {renderInput()}
    </div>
  );
}

function FormPreview({ fields, isEnabled }) {
  return (
    <div className="builder-card overflow-hidden !p-0">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-subtle/70 dark:bg-white/[0.03] border-b border-border dark:border-white/[0.06]">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-400/70" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/70" />
        </div>
        <div className="flex-1 mx-3">
          <div className="h-5 rounded-md bg-subtle dark:bg-white/[0.05] flex items-center px-2.5 gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
            <div className="h-1.5 w-24 rounded-full bg-slate-200 dark:bg-white/[0.06]" />
          </div>
        </div>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${isEnabled ? "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-subtle text-muted"}`}>
          {isEnabled ? "● Live" : "○ Off"}
        </span>
      </div>

      {fields.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center px-6">
          <div className="w-12 h-12 rounded-2xl bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent">
            <Send className="w-5 h-5" />
          </div>
          <p className="text-[13px] font-medium text-muted">Form preview</p>
          <p className="text-[12px] text-muted/80">Add fields on the left to see them here</p>
        </div>
      ) : (
        <div className="p-5 space-y-4">
          {fields.map((field) => (
            <PreviewField key={field.id} field={field} />
          ))}
          <div className="pt-2">
            <div className={`${dashBtnPrimary} cursor-default select-none pointer-events-none`}>
              <Send className="w-3.5 h-3.5" />
              Send Message
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FormPanel({
  fields, setFields, isEnabled, setIsEnabled, selectedId, setSelectedId,
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const [showTemplates, setShowTemplates] = useState(false);

  const handleDragEnd = ({ active, over }) => {
    if (over && active.id !== over.id) {
      setFields((prev) => {
        const oldIdx = prev.findIndex((f) => f.id === active.id);
        const newIdx = prev.findIndex((f) => f.id === over.id);
        return arrayMove(prev, oldIdx, newIdx).map((f, i) => ({ ...f, order: i }));
      });
    }
  };

  const addField = (type) => {
    const f = { ...newField(type), order: fields.length };
    setFields((prev) => [...prev, f]);
    setSelectedId(f.id);
  };

  const applyTemplate = (tpl) => {
    if (fields.length > 0) {
      const ok = window.confirm(
        `Replace your current ${fields.length} field${fields.length === 1 ? "" : "s"} with “${tpl.name}”? You can still edit after.`
      );
      if (!ok) return;
    }
    const next = instantiateTemplate(tpl, genId);
    setFields(next);
    setIsEnabled(true);
    setSelectedId(null);
    setShowTemplates(false);
  };

  const updateField = (id, patch) =>
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  const removeField = (id) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  return (
    <div className="space-y-5">
      <div
        className={`builder-card !p-4 flex items-center justify-between transition-all ${
          isEnabled ? "!border-emerald-200 dark:!border-emerald-500/30 !bg-emerald-50/60 dark:!bg-emerald-500/5" : ""
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isEnabled ? "bg-emerald-100 dark:bg-emerald-500/15" : "bg-accent-soft dark:bg-accent-muted"}`}>
            {isEnabled
              ? <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              : <EyeOff className="w-4 h-4 text-accent" />}
          </div>
          <div>
            <p className={`text-[13px] font-semibold ${isEnabled ? "text-emerald-700 dark:text-emerald-400" : "text-ink"}`}>
              {isEnabled ? "Form is live on your portfolio" : "Form is hidden from visitors"}
            </p>
            <p className="text-[11px] text-muted mt-0.5">
              {isEnabled ? "Visitors can now submit enquiries" : "Enable to start receiving enquiries"}
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isEnabled}
          aria-label="Toggle contact form"
          onClick={() => setIsEnabled((v) => !v)}
          className={`builder-switch ${isEnabled ? "is-on" : ""}`}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-5 items-start">
        <div className="builder-card p-5 md:p-6 space-y-3">
          <div className="flex items-center justify-between mb-1 gap-3 flex-wrap">
            <div>
              <h2 className="text-[14px] font-bold text-ink">Form fields</h2>
              <p className="text-[12px] text-muted mt-0.5">
                {fields.length} field{fields.length !== 1 ? "s" : ""} · drag to reorder
              </p>
            </div>
            <div className="flex items-center gap-2">
              {fields.length > 0 && (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-muted">
                  <Settings2 className="w-3.5 h-3.5" />
                  Click field to configure
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowTemplates((v) => !v)}
                className={`${dashBtnSecondary} !h-9 !min-h-9 !px-3 text-[12px]`}
              >
                <LayoutTemplate className="w-3.5 h-3.5" />
                {showTemplates ? "Hide templates" : "Templates"}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {(showTemplates || fields.length === 0) && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="rounded-[18px] border border-border dark:border-white/[0.08] bg-subtle/50 dark:bg-white/[0.02] p-4 md:p-5"
              >
                <FormTemplatePicker onPick={applyTemplate} compact={fields.length > 0 && showTemplates} />
                {fields.length === 0 && (
                  <p className="text-center text-[11.5px] text-muted mt-4">
                    Or skip templates and{" "}
                    <span className="font-semibold text-ink">Add Field</span> below to build from scratch.
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {fields.map((field) => (
                  <FieldCard
                    key={field.id}
                    field={field}
                    isSelected={selectedId === field.id}
                    onSelect={() => setSelectedId(selectedId === field.id ? null : field.id)}
                    onUpdate={(patch) => updateField(field.id, patch)}
                    onRemove={() => removeField(field.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <AddFieldDrawer onAdd={addField} />
        </div>

        <div className="xl:sticky xl:top-6 space-y-3">
          <div>
            <h2 className="text-[14px] font-bold text-ink">Live preview</h2>
            <p className="text-[12px] text-muted mt-0.5">Exactly how visitors see it</p>
          </div>
          <FormPreview fields={fields} isEnabled={isEnabled} />
        </div>
      </div>
    </div>
  );
}

// ─── Enquiries panel ──────────────────────────────────────────────────────────

function StorageBar({ usedMB, limitMB }) {
  const pct = Math.min(100, (usedMB / limitMB) * 100);
  const warn = pct >= 80;
  const full = pct >= 100;

  return (
    <div className="builder-card !p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between text-[12px]">
        <span className="flex items-center gap-1.5 text-muted">
          <HardDrive className="w-3.5 h-3.5" /> File storage
        </span>
        <span className={`font-semibold tabular-nums ${full ? "text-rose-500" : warn ? "text-amber-500" : "text-ink"}`}>
          {usedMB} MB / {limitMB} MB
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-subtle dark:bg-white/[0.07] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${full ? "bg-rose-500" : warn ? "bg-amber-400" : "bg-accent"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {full && (
        <p className="text-[11px] text-rose-500 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 shrink-0" />
          Storage limit reached. New file submissions are blocked. Upgrade to continue.
        </p>
      )}
      {warn && !full && (
        <p className="text-[11px] text-amber-500">
          Approaching storage limit. Consider upgrading.
        </p>
      )}
    </div>
  );
}

function SubmissionCard({ submission, fields, onToggleRead, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const fieldMap = Object.fromEntries((fields ?? []).map((f) => [f.id, f.label]));

  return (
    <div
      className={`builder-card !p-0 overflow-hidden transition-colors ${
        submission.isRead
          ? ""
          : "!border-accent/25 dark:!border-accent/30 !bg-accent-soft/40 dark:!bg-accent-muted/30"
      }`}
    >
      <div
        className="flex items-center gap-3 px-4 py-3.5 cursor-pointer hover:bg-accent-soft/30 dark:hover:bg-accent-muted/20 transition-colors"
        onClick={() => {
          setExpanded((v) => !v);
          if (!submission.isRead) onToggleRead(submission._id, true);
        }}
      >
        {submission.isRead ? (
          <div className="w-8 h-8 rounded-xl bg-subtle dark:bg-white/[0.06] flex items-center justify-center shrink-0">
            <MailOpen className="w-4 h-4 text-muted" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-accent-soft dark:bg-accent-muted flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4 text-accent" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className={`text-sm truncate ${submission.isRead ? "text-muted" : "text-ink font-semibold"}`}>
            {Object.values(submission.data ?? {}).slice(0, 2).filter(Boolean).join(" · ") || "Submission"}
          </p>
          <p className="text-[11px] text-muted mt-0.5">
            {new Date(submission.createdAt).toLocaleString()}
            {submission.files?.length > 0 && (
              <span className="ml-2 inline-flex items-center gap-0.5">
                <Paperclip className="w-3 h-3" />{submission.files.length} file{submission.files.length > 1 ? "s" : ""}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onToggleRead(submission._id, !submission.isRead); }}
            className="p-2 rounded-xl text-muted hover:text-accent hover:bg-accent-soft dark:hover:bg-accent-muted transition-colors"
            title={submission.isRead ? "Mark unread" : "Mark read"}
          >
            {submission.isRead ? <Mail className="w-3.5 h-3.5" /> : <MailOpen className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onDelete(submission._id); }}
            className="p-2 rounded-xl text-muted hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border dark:border-white/[0.06] px-4 py-4 space-y-3 bg-subtle/40 dark:bg-white/[0.02]">
          {Object.entries(submission.data ?? {}).map(([fieldId, value]) => (
            <div key={fieldId}>
              <p className="text-[11px] font-semibold text-muted uppercase tracking-wide mb-0.5">
                {fieldMap[fieldId] ?? fieldId}
              </p>
              {Array.isArray(value) ? (
                <div className="space-y-1">
                  {value.map((v, i) => (
                    <a key={i} href={v} target="_blank" rel="noopener noreferrer" className="text-sm text-accent underline block truncate">{v}</a>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink whitespace-pre-wrap">{value}</p>
              )}
            </div>
          ))}

          {submission.files?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-muted uppercase tracking-wide mb-1">Attachments</p>
              <div className="space-y-1.5">
                {submission.files.map((file, i) => (
                  <a
                    key={i}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-[12px] text-accent hover:underline"
                  >
                    <Paperclip className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{file.originalName}</span>
                    <span className="text-muted shrink-0">({(file.size / 1024).toFixed(1)} KB)</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EnquiriesPanel({
  submissions, fields, storage, total, page, pages, setPage,
  onToggleRead, onDelete, loading,
}) {
  const unread = submissions.filter((s) => !s.isRead).length;

  if (loading) {
    return (
      <div className="builder-card p-10 text-center text-muted text-sm">
        Loading enquiries…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-bold text-ink">Inbox</h2>
          <p className="text-[12.5px] text-muted mt-0.5">Submissions from your public contact form.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {unread > 0 && (
            <span className={`${dashBadge} bg-accent text-white normal-case tracking-normal !text-[11px] !px-2.5 shadow-md shadow-accent/25`}>
              {unread} new
            </span>
          )}
          <span className="text-[12px] text-muted tabular-nums">{total} total</span>
        </div>
      </div>

      {storage && <StorageBar usedMB={storage.usedMB} limitMB={storage.limitMB} />}

      {submissions.length === 0 ? (
        <div className="builder-card flex flex-col items-center justify-center py-16 text-center !p-10">
          <div className="w-14 h-14 rounded-xl bg-accent-soft dark:bg-accent-muted flex items-center justify-center mb-4 text-accent">
            <Mail className="w-7 h-7" />
          </div>
          <p className="text-[14px] font-semibold text-ink">No enquiries yet</p>
          <p className="text-[12px] text-muted mt-1 max-w-xs">
            Submissions from your contact form will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {submissions.map((s) => (
            <SubmissionCard
              key={s._id}
              submission={s}
              fields={fields}
              onToggleRead={onToggleRead}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className={`${dashBtnSecondary} !h-9 !w-9 !px-0 disabled:opacity-40`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-[13px] text-muted tabular-nums">
            {page} / {pages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page === pages}
            className={`${dashBtnSecondary} !h-9 !w-9 !px-0 disabled:opacity-40`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main hub ─────────────────────────────────────────────────────────────────

function ContactHub() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = normalizeTab(searchParams.get("tab"));

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Links
  const [socialLinks, setSocialLinks] = useState({ ...DEFAULT_SOCIAL, customLinks: [] });
  const [linksLoaded, setLinksLoaded] = useState(false);
  const [draftLink, setDraftLink] = useState({ ...EMPTY_CUSTOM_LINK });

  // Form
  const [fields, setFields] = useState([]);
  const [isEnabled, setIsEnabled] = useState(false);
  const [formLoaded, setFormLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // Enquiries
  const [submissions, setSubmissions] = useState([]);
  const [enquiryFields, setEnquiryFields] = useState([]);
  const [storage, setStorage] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);
  const [enquiriesLoadedOnce, setEnquiriesLoadedOnce] = useState(false);
  const [inboxUnreadHint, setInboxUnreadHint] = useState(0);

  const portfolioId = primaryPortfolio?.id;

  const setTab = (next) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "links") params.delete("tab");
    else params.set("tab", next);
    const q = params.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };

  const loadEditorData = useCallback(async () => {
    if (!portfolioId) { setLoading(false); return; }
    setLoading(true);
    try {
      const [linksRes, formRes] = await Promise.all([
        fetch(`/api/portfolios/${portfolioId}/sections/socialLinks`),
        fetch(`/api/portfolios/${portfolioId}/contact-form`),
      ]);
      if (linksRes.ok) {
        const data = await linksRes.json();
        const raw = data.socialLinks || {};
        setSocialLinks({
          ...DEFAULT_SOCIAL,
          ...raw,
          customLinks: (Array.isArray(raw.customLinks) ? raw.customLinks : []).map((link) => ({
            label: link.label || "",
            url: link.url || "",
            icon: link.icon || "",
            iconManual: Boolean(link.icon),
          })),
        });
        setLinksLoaded(true);
      }
      if (formRes.ok) {
        const data = await formRes.json();
        setFields(data.contactForm?.fields ?? []);
        setIsEnabled(data.contactForm?.isEnabled ?? false);
        setEnquiryFields(data.contactForm?.fields ?? []);
        setFormLoaded(true);
      }
    } catch (_) {}
    setLoading(false);
  }, [portfolioId]);

  useEffect(() => { loadEditorData(); }, [loadEditorData]);

  const loadEnquiries = useCallback(async (p = 1) => {
    if (!portfolioId) return;
    setEnquiriesLoading(true);
    try {
      const subRes = await fetch(
        `/api/portfolios/${portfolioId}/contact-form/submissions?page=${p}`
      );
      if (subRes.ok) {
        const data = await subRes.json();
        setSubmissions(data.submissions ?? []);
        setTotal(data.total ?? 0);
        setPages(data.pages ?? 1);
        setStorage(data.storage ?? null);
        setInboxUnreadHint((data.submissions ?? []).filter((s) => !s.isRead).length);
      }
      setEnquiriesLoadedOnce(true);
    } finally {
      setEnquiriesLoading(false);
    }
  }, [portfolioId]);

  useEffect(() => {
    if (formLoaded) setEnquiryFields(fields);
  }, [formLoaded, fields]);

  useEffect(() => {
    if (tab === "enquiries" && portfolioId) loadEnquiries(page);
  }, [tab, page, portfolioId, loadEnquiries]);

  const setSocial = (key, value) => setSocialLinks((p) => ({ ...p, [key]: value }));

  const addCustomLink = () => {
    if (!draftLink.label.trim() || !draftLink.url.trim()) return;
    setSocial("customLinks", [...(socialLinks.customLinks || []), {
      label: draftLink.label.trim(),
      url: draftLink.url.trim(),
      icon: draftLink.icon || "",
      iconManual: Boolean(draftLink.iconManual),
    }]);
    setDraftLink({ ...EMPTY_CUSTOM_LINK });
  };

  const updateCustomLink = (index, patch) => {
    const next = (socialLinks.customLinks || []).map((link, i) =>
      i === index ? { ...link, ...patch } : link
    );
    setSocial("customLinks", next);
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!portfolioId) return;
    if (!linksLoaded || !formLoaded) {
      setMessage({ text: "Couldn't load your contact settings. Reload the page before making changes.", type: "error" });
      return;
    }

    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const jobs = [];
      if (linksLoaded) {
        jobs.push(
          fetch(`/api/portfolios/${portfolioId}/sections/socialLinks`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...socialLinks,
              customLinks: (socialLinks.customLinks || []).map(({ iconManual, ...link }) => link),
            }),
          }).then(async (res) => ({ ok: res.ok, data: await res.json().catch(() => ({})) }))
        );
      }
      if (formLoaded) {
        jobs.push(
          fetch(`/api/portfolios/${portfolioId}/contact-form`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fields, isEnabled }),
          }).then(async (res) => ({ ok: res.ok, data: await res.json().catch(() => ({})) }))
        );
      }
      const results = await Promise.all(jobs);
      const failed = results.find((r) => !r.ok || r.data?.success === false);
      if (failed) {
        setMessage({ text: failed.data?.error || "Save failed.", type: "error" });
      } else {
        setMessage({ text: "Contact saved.", type: "success" });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        if (formLoaded) setEnquiryFields(fields);
      }
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const toggleRead = async (id, isRead) => {
    setSubmissions((prev) => {
      const next = prev.map((s) => (s._id === id ? { ...s, isRead } : s));
      setInboxUnreadHint(next.filter((s) => !s.isRead).length);
      return next;
    });
    await fetch(`/api/portfolios/${portfolioId}/contact-form/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead }),
    });
  };

  const deleteSubmission = async (id) => {
    setSubmissions((prev) => {
      const next = prev.filter((s) => s._id !== id);
      setInboxUnreadHint(next.filter((s) => !s.isRead).length);
      return next;
    });
    setTotal((t) => t - 1);
    const res = await fetch(`/api/portfolios/${portfolioId}/contact-form/submissions/${id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) {
      showToast?.("Couldn't delete that enquiry.", "error");
      loadEnquiries(page).catch(() => {});
    }
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading contact…" />;
  if (!primaryPortfolio) return <NoPortfolioPrompt />;

  const showSave = tab === "links" || tab === "form";

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5 pb-2">
      <DashPageHeader
        className="mb-0"
        actions={
          <TabChips
            tab={tab}
            onChange={(id) => {
              setTab(id);
              if (id === "enquiries" && !enquiriesLoadedOnce) setPage(1);
            }}
            unread={inboxUnreadHint}
          />
        }
      />

      {message.text && showSave && <MessageBanner text={message.text} type={message.type} />}

      {tab === "links" && (
        <LinksPanel
          socialLinks={socialLinks}
          setSocial={setSocial}
          draftLink={draftLink}
          setDraftLink={setDraftLink}
          addCustomLink={addCustomLink}
          updateCustomLink={updateCustomLink}
        />
      )}

      {tab === "form" && (
        <FormPanel
          fields={fields}
          setFields={setFields}
          isEnabled={isEnabled}
          setIsEnabled={setIsEnabled}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
        />
      )}

      {tab === "enquiries" && (
        <EnquiriesPanel
          submissions={submissions}
          fields={enquiryFields}
          storage={storage}
          total={total}
          page={page}
          pages={pages}
          setPage={setPage}
          onToggleRead={toggleRead}
          onDelete={deleteSubmission}
          loading={enquiriesLoading && !enquiriesLoadedOnce}
        />
      )}

      {showSave && <SaveBar saving={saving} saved={saved} saveLabel="Save all" />}
    </form>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<LoadingPage message="Loading contact…" />}>
      <ContactHub />
    </Suspense>
  );
}
