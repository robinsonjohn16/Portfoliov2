'use client';

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { RESUME_BLOCKS } from "@/lib/resume/blocks";
import { inputClass, labelClass } from "../../SectionPageLayout";
import { ResumeBlockIcon } from "./resumeIcons";
import TemplatePicker from "./TemplatePicker";

const TABS = [
  { id: "template", label: "Template" },
  { id: "block", label: "Block" },
  { id: "page", label: "Page" },
  { id: "theme", label: "Theme" },
];

// ponytail: defaultProps only carries a *value*, not its allowed range, so a
// select needs its option list from somewhere — this is that somewhere.
// Keyed by `${blockType}.${propKey}` because the same key (e.g. "style") means
// different things on different block types. Upgrade path: move this into
// blocks.js as `{ type: "select", options: [...] }` per prop.
const ENUM_OPTIONS = {
  "experience.bulletStyle": ["dot", "dash", "number"],
  "experience.descriptionMode": [
    { value: "bullets", label: "Bullets" },
    { value: "paragraph", label: "Paragraph" },
  ],
  "skills.layout": ["inline", "list", "bars"],
  "languages.layout": ["inline", "list"],
  "socials.layout": ["list", "inline"],
  "heading.level": ["h1", "h2", "h3"],
  "list.style": ["bullet", "number"],
  "divider.style": ["line", "space"],
};

function humanize(key) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 py-1">
      <span className="text-[12.5px] font-medium text-ink">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`builder-switch ${checked ? "is-on" : ""}`}
      />
    </label>
  );
}

function ListItemsField({ label, items, onChange }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...(items || []), v]);
    setDraft("");
  };
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="space-y-1.5">
        {(items || []).map((item, i) => (
          <div key={`${item}-${i}`} className="flex items-center gap-2 px-3 py-2 rounded-[12px] bg-subtle/50 dark:bg-white/[0.04] border border-border text-[13px]">
            <span className="flex-1 text-ink truncate">{item}</span>
            <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="text-muted hover:text-danger">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
            placeholder="Add item"
            className={`${inputClass} flex-1`}
          />
          <button type="button" onClick={add} className="px-3 rounded-xl border border-border text-muted hover:text-accent hover:border-accent/40 transition-colors">
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** One control per prop, derived from the prop's JS value type — no per-block-type form. */
function PropField({ blockType, propKey, value, onChange }) {
  const label = humanize(propKey);

  if (typeof value === "boolean") {
    return <Toggle label={label} checked={value} onChange={onChange} />;
  }
  if (typeof value === "number") {
    return (
      <div>
        <label className={labelClass}>{label}</label>
        <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className={inputClass} />
      </div>
    );
  }
  if (Array.isArray(value)) {
    return <ListItemsField label={label} items={value} onChange={onChange} />;
  }

  const enumOptions = ENUM_OPTIONS[`${blockType}.${propKey}`];
  if (enumOptions) {
    return (
      <div>
        <label className={labelClass}>{label}</label>
        <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          {enumOptions.map((opt) => {
            const v = typeof opt === "string" ? opt : opt.value;
            const l = typeof opt === "string" ? humanize(opt) : opt.label;
            return <option key={v} value={v}>{l}</option>;
          })}
        </select>
      </div>
    );
  }

  if (propKey === "text") {
    return (
      <div>
        <label className={labelClass}>{label}</label>
        <textarea rows={4} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} !h-auto py-3 resize-vertical`} />
      </div>
    );
  }

  return (
    <div>
      <label className={labelClass}>{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
    </div>
  );
}

function BlockTab({ block, onUpdateBlockProps }) {
  if (!block) {
    return <p className="text-[12.5px] text-muted py-6 text-center">Select a block on the canvas to edit its settings.</p>;
  }
  const def = RESUME_BLOCKS[block.type];
  const merged = { ...(def?.defaultProps || {}), ...(block.props || {}) };
  const keys = Object.keys(def?.defaultProps || {});

  return (
    <div className="space-y-3.5">
      <div className="flex items-center gap-2.5 pb-3 border-b border-border dark:border-white/[0.06]">
        <div className="w-8 h-8 rounded-[10px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent shrink-0">
          <ResumeBlockIcon name={def?.icon} className="w-4 h-4" />
        </div>
        <span className="text-[13px] font-bold text-ink">{def?.label || block.type}</span>
      </div>
      {keys.length ? (
        keys.map((key) => (
          <PropField
            key={key}
            blockType={block.type}
            propKey={key}
            value={merged[key]}
            onChange={(v) => onUpdateBlockProps(block.id, { [key]: v })}
          />
        ))
      ) : (
        <p className="text-[12px] text-muted">This block has no editable settings.</p>
      )}
    </div>
  );
}

function PageTab({ page, onUpdatePage }) {
  return (
    <div className="space-y-3.5">
      <div>
        <label className={labelClass}>Page size</label>
        <select value={page.size || "a4"} onChange={(e) => onUpdatePage({ size: e.target.value })} className={inputClass}>
          <option value="a4">A4</option>
          <option value="letter">Letter</option>
        </select>
      </div>
      <div>
        <label className={labelClass}>Margin (mm)</label>
        <input type="number" min={0} value={page.margin ?? 18} onChange={(e) => onUpdatePage({ margin: Number(e.target.value) })} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Columns</label>
        <select value={page.columns ?? 2} onChange={(e) => onUpdatePage({ columns: Number(e.target.value) })} className={inputClass}>
          <option value={1}>1 column</option>
          <option value={2}>2 columns</option>
        </select>
      </div>
      <div>
        <label className={labelClass}>Sidebar side</label>
        <select value={page.sidebarSide || "left"} onChange={(e) => onUpdatePage({ sidebarSide: e.target.value })} className={inputClass}>
          <option value="left">Left</option>
          <option value="right">Right</option>
        </select>
      </div>
      <div>
        <label className={labelClass}>Sidebar width (%)</label>
        <input type="number" min={10} max={60} value={page.sidebarWidth ?? 32} onChange={(e) => onUpdatePage({ sidebarWidth: Number(e.target.value) })} className={inputClass} />
      </div>
    </div>
  );
}

function ColorField({ id, label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-[12.5px] font-medium text-ink">{label}</label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-9 h-9 rounded-[10px] border border-border cursor-pointer bg-transparent"
        />
        <span className="text-[11.5px] font-mono text-muted">{value}</span>
      </div>
    </div>
  );
}

function ThemeTab({ theme, onUpdateTheme }) {
  return (
    <div className="space-y-3.5">
      <ColorField id="resume-theme-accent" label="Accent" value={theme.accent || "#2563eb"} onChange={(v) => onUpdateTheme({ accent: v })} />
      <ColorField id="resume-theme-ink" label="Ink" value={theme.ink || "#0f172a"} onChange={(v) => onUpdateTheme({ ink: v })} />
      <ColorField id="resume-theme-muted" label="Muted" value={theme.muted || "#64748b"} onChange={(v) => onUpdateTheme({ muted: v })} />
      <div>
        <label className={labelClass}>Font family</label>
        <select value={theme.fontFamily || "system"} onChange={(e) => onUpdateTheme({ fontFamily: e.target.value })} className={inputClass}>
          <option value="system">System</option>
          <option value="serif">Serif</option>
          <option value="mono">Monospace</option>
        </select>
      </div>
      <div>
        <label className={labelClass}>Font size (pt)</label>
        <input type="number" step={0.5} min={7} max={16} value={theme.fontSize ?? 10.5} onChange={(e) => onUpdateTheme({ fontSize: Number(e.target.value) })} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Line height</label>
        <input type="number" step={0.05} min={1} max={2} value={theme.lineHeight ?? 1.45} onChange={(e) => onUpdateTheme({ lineHeight: Number(e.target.value) })} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Heading case</label>
        <select value={theme.headingCase || "none"} onChange={(e) => onUpdateTheme({ headingCase: e.target.value })} className={inputClass}>
          <option value="none">As typed</option>
          <option value="upper">UPPERCASE</option>
          <option value="capitalize">Capitalize</option>
        </select>
      </div>
    </div>
  );
}

/** Right pane (top half) — Template / Block / Page / Theme tabs, each deriving its controls generically. */
export default function BlockInspector({
  doc,
  portfolio,
  selectedBlock,
  onUpdateBlockProps,
  onUpdatePage,
  onUpdateTheme,
  onSelectTemplate,
}) {
  const [tab, setTab] = useState("template");

  return (
    <div className="builder-card p-4 md:p-5">
      <div className="builder-tabs mb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={tab === t.id ? "builder-tab builder-tab-active" : "builder-tab"}
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* Kept mounted (hidden, not unmounted) across tab switches so its memoized
          thumbnail renders — 10 full HTML docs — survive flipping to Block/Page/Theme
          and back, instead of rebuilding every time the tab reopens. */}
      <div className={tab === "template" ? "" : "hidden"}>
        <TemplatePicker active={tab === "template"} doc={doc} portfolio={portfolio} onSelectTemplate={onSelectTemplate} />
      </div>
      {tab === "block" && <BlockTab block={selectedBlock} onUpdateBlockProps={onUpdateBlockProps} />}
      {tab === "page" && <PageTab page={doc.page} onUpdatePage={onUpdatePage} />}
      {tab === "theme" && <ThemeTab theme={doc.theme} onUpdateTheme={onUpdateTheme} />}
    </div>
  );
}
