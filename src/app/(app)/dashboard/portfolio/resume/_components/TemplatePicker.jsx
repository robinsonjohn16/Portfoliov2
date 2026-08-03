'use client';

/**
 * Template tab — grid of the 10 registry templates (src/lib/resume/templates.js),
 * grouped by category, each card a real render (not a hand-drawn mock).
 *
 * Picking a card calls onSelectTemplate(id); the page wires that to
 * commit(applyTemplate(doc, id)) so it lands as one undo step.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_TEMPLATE_ID, RESUME_TEMPLATES } from "@/lib/resume/templates";
import { applyTemplate } from "@/lib/resume/seed";
import { renderResumeHtml } from "@/lib/resume/render";

const CATEGORY_LABELS = {
  traditional: "Traditional",
  modern: "Modern",
  creative: "Creative",
  specialist: "Specialist",
};
const CATEGORY_ORDER = ["traditional", "modern", "creative", "specialist"];

// a4 @ 96dpi — matches ResumePreview.jsx's PAGE_PX.a4, so thumbnails and the
// full preview scale identically regardless of the doc's actual page size.
const THUMB_PAGE = { w: 794, h: 1123 };

function groupByCategory(templates) {
  const byCategory = {};
  for (const t of templates) (byCategory[t.category] ||= []).push(t);
  return CATEGORY_ORDER.filter((c) => byCategory[c].length).map((category) => ({
    category,
    items: byCategory[category],
  }));
}

/** Same wrapRef + ResizeObserver scaling trick as ResumePreview.jsx, one per card. */
function TemplateThumb({ html, name }) {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(0.22);

  useEffect(() => {
    if (!wrapRef.current) return;
    const obs = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / THUMB_PAGE.w));
    obs.observe(wrapRef.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      className="w-full overflow-hidden rounded-[10px] border border-border dark:border-white/10 bg-white"
      style={{ aspectRatio: `${THUMB_PAGE.w} / ${THUMB_PAGE.h}` }}
    >
      {html ? (
        <div className="origin-top-left" style={{ width: THUMB_PAGE.w, height: THUMB_PAGE.h, transform: `scale(${scale})` }}>
          {/* Inert — the card button is the interactive element, not the iframe. */}
          <iframe
            srcDoc={html}
            title={`${name} template preview`}
            aria-hidden="true"
            tabIndex={-1}
            sandbox="allow-same-origin"
            style={{ width: THUMB_PAGE.w, height: THUMB_PAGE.h, border: "none", pointerEvents: "none" }}
          />
        </div>
      ) : (
        <div className="w-full h-full animate-pulse bg-subtle dark:bg-white/[0.04]" />
      )}
    </div>
  );
}

function TemplateCard({ template, selected, html, onSelect }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`Use ${template.name} template`}
      onClick={onSelect}
      className={`builder-card !rounded-[16px] p-2 text-left transition-transform duration-200 hover:-translate-y-[2px] border-2 ${
        selected
          ? "!border-accent shadow-[0_10px_24px_rgba(43,108,255,0.16)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.3)]"
          : "!border-white/95 dark:!border-white/[0.09]"
      }`}
    >
      <TemplateThumb html={html} name={template.name} />
      <div className="mt-2 px-0.5">
        <div className="text-[12px] font-bold text-ink truncate">{template.name}</div>
        <div className="text-[10.5px] text-muted leading-snug mt-0.5 line-clamp-2">{template.description}</div>
      </div>
    </button>
  );
}

const GROUPS = groupByCategory(RESUME_TEMPLATES);

/**
 * @param {boolean} active - whether the Template tab is the one currently shown.
 *   Thumbnails start building the first time this flips true, and (because this
 *   component stays mounted across tab switches — see BlockInspector) never
 *   have to rebuild just because the user looked at another tab.
 */
export default function TemplatePicker({ active, doc, portfolio, onSelectTemplate }) {
  const [everOpened, setEverOpened] = useState(false);
  useEffect(() => {
    if (active) setEverOpened(true);
  }, [active]);

  const selectedId = doc?.templateId || DEFAULT_TEMPLATE_ID;

  // ponytail: keyed on portfolio + doc.blocks, deliberately NOT on the whole
  // doc — a color-picker drag or margin tweak on the Page/Theme tabs touches
  // doc.page/doc.theme on every keystroke, and re-running 10 full HTML
  // renders per keystroke would jank the page. Ceiling: thumbnails freeze
  // whatever page/theme values were current when blocks last changed (most
  // presets overwrite them anyway); they won't live-update for the handful of
  // theme keys a preset leaves alone (e.g. accent on templates that don't set
  // one). Upgrade path: a debounced page/theme-keyed recompute if that's
  // reported as confusing in practice.
  const thumbs = useMemo(() => {
    if (!everOpened) return null;
    return RESUME_TEMPLATES.map((t) => ({
      id: t.id,
      html: renderResumeHtml(applyTemplate(doc, t.id), portfolio, { forPrint: false }),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [everOpened, portfolio, doc.blocks]);

  const htmlById = useMemo(() => Object.fromEntries((thumbs || []).map((t) => [t.id, t.html])), [thumbs]);

  return (
    <div className="space-y-5">
      <p className="text-[11.5px] text-muted leading-relaxed">
        Picking a template restyles the Page and Theme tabs to match its preset — any colors or layout
        you&apos;ve hand-tuned there get overwritten. Undo (Ctrl/Cmd+Z) brings them back.
      </p>
      {GROUPS.map(({ category, items }) => (
        <div key={category}>
          <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-muted mb-2">
            {CATEGORY_LABELS[category] || category}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {items.map((t) => (
              <TemplateCard
                key={t.id}
                template={t}
                selected={t.id === selectedId}
                html={htmlById[t.id]}
                onSelect={() => onSelectTemplate(t.id)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
