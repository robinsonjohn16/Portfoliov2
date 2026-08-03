/**
 * Resume template registry — one entry per selectable template.
 *
 * A template is CSS + a page/theme preset, never markup. render.js emits the
 * same semantic classes (`.block-title`, `.entry-row`, `.tag`, ...) for every
 * template; this file only restyles them. Adding a template is one object
 * literal here — it never touches the per-block renderer functions.
 *
 * CSS SCOPING: authored, not centrally prefixed. Every rule below starts with
 * `.tpl-<id>` (the class render.js puts on `.page` alongside `.tpl-<id>`).
 * ponytail: chose authored-scoping over render.js centrally rewriting each
 * template's raw CSS through a real CSS parser — a hand-rolled selector
 * prefixer is a bug farm (multi-selector rules, pseudo-elements, @media) for
 * a feature nobody asked for yet. Ceiling: a template author must remember
 * the `.tpl-<id>` prefix by hand; __check.mjs enforces it so a slip fails
 * loudly instead of leaking styles. Upgrade path if this ever bites: swap in
 * a real CSS parser (postcss-prefix-selector) for machine-enforced scoping.
 *
 * Colors arrive pre-escaped from render.js as `v.accent` / `v.ink` / `v.muted`
 * — interpolate those directly, never re-read `theme`.
 */

// Mirrors render.js's FONT_STACKS. Duplicated (not imported) to dodge a
// render.js <-> templates.js circular import; it's three lines, not worth it.
const FONT_STACKS = {
  system: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', Times, serif",
  mono: "'Courier New', Courier, monospace",
};

export const DEFAULT_TEMPLATE_ID = "classic";

export const RESUME_TEMPLATES = [
  {
    id: "classic",
    name: "Classic",
    description: "Traditional single-column resume with a centered header. The safe default.",
    category: "traditional",
    preset: {
      page: { columns: 1 },
      theme: { fontFamily: "serif", headingCase: "none" },
    },
    css: (v) => `
      .tpl-classic { font-family: ${FONT_STACKS.serif}; }
      .tpl-classic .header { text-align: center; }
      .tpl-classic .header .contact-line { display: flex; justify-content: center; flex-wrap: wrap; }
      .tpl-classic .block-title {
        color: var(--ink);
        border-bottom: 1pt solid var(--ink);
        text-transform: none;
        letter-spacing: 0;
      }
      .tpl-classic .entry-title { font-weight: 700; }
    `,
  },
  {
    id: "ats",
    name: "ATS Safe",
    description: "Maximum parser compatibility: no color, no borders, no decorative tags.",
    category: "specialist",
    preset: {
      page: { columns: 1 },
      theme: { fontFamily: "system", accent: "#0f172a", headingCase: "none" },
    },
    css: (v) => `
      .tpl-ats { font-family: Arial, Helvetica, sans-serif; }
      .tpl-ats .header { text-align: left; }
      .tpl-ats .header .headline { color: var(--ink); font-weight: 700; }
      .tpl-ats .header .contact-line { color: var(--ink); }
      .tpl-ats .block-title {
        color: var(--ink);
        border-bottom: 1pt solid var(--ink);
        text-transform: none;
        letter-spacing: 0;
        font-weight: 700;
      }
      .tpl-ats .entry-sub, .tpl-ats .entry-dates, .tpl-ats .muted { color: var(--ink); }
      .tpl-ats .tag {
        display: inline;
        border: none;
        padding: 0;
        margin: 0;
        border-radius: 0;
        background: none;
      }
      .tpl-ats .tag::after { content: ", "; }
      .tpl-ats .tag:last-child::after { content: ""; }
      /* SVG icons confuse ATS text extractors — suppress them entirely here;
         the label text next to a hidden icon still reads fine on its own. */
      .tpl-ats .r-icon { display: none; }
      /* ponytail: skill bars are neutralized to ink, not replaced with plain
         text — a template's CSS layer can't rewrite the skills block's own
         "bars" layout choice into text without touching block markup, which
         is out of scope here. Ceiling: a user who picks the bars layout still
         gets a (colorless) bar on ATS; upgrade path is a real ATS-safe layout
         mode on the skills block itself, not a template CSS trick. */
      .tpl-ats .skills-bars .bar-track { background: none; border: 1pt solid var(--ink); border-radius: 0; }
      .tpl-ats .skills-bars .bar-fill { background: var(--ink); }
      .tpl-ats .divider-line { border-top: 1pt solid var(--ink); }
    `,
  },
  {
    id: "modern",
    name: "Modern",
    description: "Two-column layout with a tinted left sidebar and bold accent underlines.",
    category: "modern",
    preset: {
      page: { columns: 2, sidebarSide: "left", sidebarWidth: 32 },
      theme: { fontFamily: "system" },
    },
    css: (v) => `
      .tpl-modern { font-family: ${FONT_STACKS.system}; }
      .tpl-modern .sidebar {
        background: ${v.accent}12;
        padding: 10pt;
        border-radius: 4pt;
        -webkit-print-color-adjust: exact; print-color-adjust: exact;
      }
      .tpl-modern .block-title {
        text-transform: uppercase;
        font-size: .82em;
        letter-spacing: .08em;
        color: var(--accent);
        border-bottom: none;
        padding-bottom: 0;
        margin-bottom: 8pt;
      }
      .tpl-modern .block-title::after {
        content: "";
        display: block;
        width: 22pt;
        height: 2.5pt;
        margin-top: 3pt;
        background: var(--accent);
      }
    `,
  },
  {
    id: "executive",
    name: "Executive",
    description: "Airy single column with a large wide-tracked name and hairline rules above section titles.",
    category: "traditional",
    preset: {
      page: { columns: 1 },
      theme: { fontFamily: "serif", fontSize: 11, lineHeight: 1.55 },
    },
    css: (v) => `
      .tpl-executive { font-family: ${FONT_STACKS.serif}; }
      .tpl-executive .header { margin-bottom: 16pt; }
      .tpl-executive .header .name { font-size: 2.5em; font-weight: 300; letter-spacing: .1em; text-transform: uppercase; }
      .tpl-executive .block { margin-bottom: 18pt; }
      .tpl-executive .entry { margin-bottom: 12pt; }
      .tpl-executive .block-title {
        color: var(--ink);
        text-transform: uppercase;
        letter-spacing: .18em;
        font-size: .85em;
        font-weight: 600;
        border-bottom: none;
        border-top: 1pt solid var(--muted);
        padding-top: 6pt;
        padding-bottom: 0;
        margin-bottom: 8pt;
      }
    `,
  },
  {
    id: "compact",
    name: "Compact",
    description: "Dense two-column layout tuned to fit a long history on one page.",
    category: "specialist",
    preset: {
      page: { columns: 2, margin: 14 },
      theme: { fontSize: 9.3, lineHeight: 1.25 },
    },
    css: (v) => `
      .tpl-compact { font-size: .92em; line-height: 1.25; }
      .tpl-compact .block { margin-bottom: 5pt; }
      .tpl-compact .entry { margin-bottom: 3pt; }
      .tpl-compact .layout { gap: 5mm; }
      .tpl-compact .block-title {
        font-size: .85em;
        display: inline-block;
        margin-bottom: 3pt;
        padding-bottom: 1pt;
        border-bottom: 1pt solid ${v.accent}33;
      }
      .tpl-compact li { margin-bottom: 0; }
      .tpl-compact .tag { height: 1.4em; padding: 0 5pt; margin: 0 3pt 3pt 0; }
    `,
  },
  {
    id: "technical",
    name: "Technical",
    description: "Sidebar on the right with monospaced titles, dates and tags for a terminal-adjacent feel.",
    category: "specialist",
    preset: {
      page: { columns: 2, sidebarSide: "right", sidebarWidth: 30 },
      theme: { fontFamily: "system" },
    },
    css: (v) => `
      .tpl-technical { font-family: ${FONT_STACKS.system}; }
      .tpl-technical .block-title, .tpl-technical .entry-dates, .tpl-technical .tag {
        font-family: ${FONT_STACKS.mono};
      }
      .tpl-technical .block-title {
        color: var(--accent);
        text-transform: uppercase;
        font-size: .82em;
      }
      .tpl-technical .tag {
        background: ${v.accent}1a;
        border: 1pt solid ${v.accent}55;
        border-radius: 0;
        -webkit-print-color-adjust: exact; print-color-adjust: exact;
      }
      .tpl-technical .skills-bars .bar-track {
        background: ${v.muted}22;
        border-radius: 0;
        -webkit-print-color-adjust: exact; print-color-adjust: exact;
      }
      .tpl-technical .skills-bars .bar-fill {
        background: repeating-linear-gradient(90deg, var(--accent) 0 5pt, transparent 5pt 7pt);
      }
    `,
  },
  {
    id: "creative",
    name: "Creative",
    description: "Full-bleed accent sidebar panel that reverses text to white; the main column stays clean.",
    category: "creative",
    preset: {
      page: { columns: 2, sidebarSide: "left", sidebarWidth: 32 },
      theme: { fontFamily: "system" },
    },
    css: (v) => `
      .tpl-creative { font-family: ${FONT_STACKS.system}; }
      .tpl-creative .header .name { font-weight: 900; font-size: 2.15em; }
      .tpl-creative .sidebar {
        margin: calc(var(--page-margin) * -1) 0 calc(var(--page-margin) * -1) calc(var(--page-margin) * -1);
        padding: var(--page-margin) 12pt var(--page-margin) var(--page-margin);
        background: var(--accent);
        color: #fff;
        -webkit-print-color-adjust: exact; print-color-adjust: exact;
      }
      .tpl-creative .sidebar .block-title { color: #fff; border-bottom-color: rgba(255,255,255,.4); }
      .tpl-creative .sidebar .muted,
      .tpl-creative .sidebar .entry-sub,
      .tpl-creative .sidebar .entry-dates { color: rgba(255,255,255,.8); }
      .tpl-creative .sidebar a { color: #fff; }
      /* Base .tag's tint is a wash of --accent — invisible on a sidebar
         that's already solid --accent. Reverse it: translucent white fill
         instead, so the chip still reads as a chip on a dark background. */
      .tpl-creative .sidebar .tag {
        background: rgba(255,255,255,.16);
        border-color: rgba(255,255,255,.4);
        color: #fff;
      }
      .tpl-creative .sidebar .bar-track { background: rgba(255,255,255,.25); }
      .tpl-creative .sidebar .bar-fill { background: #fff; }
    `,
  },
  {
    id: "academic",
    name: "Academic",
    description: "Formal single column with hanging-indent, citation-style entries and left-aligned dates.",
    category: "specialist",
    preset: {
      page: { columns: 1 },
      theme: { fontFamily: "serif" },
    },
    css: (v) => `
      .tpl-academic { font-family: ${FONT_STACKS.serif}; }
      .tpl-academic .block-title {
        color: var(--ink);
        text-transform: uppercase;
        font-weight: 400;
        letter-spacing: .1em;
        font-size: .95em;
        border-bottom: 1pt solid var(--muted);
      }
      .tpl-academic .entry {
        padding-left: 14pt;
        text-indent: -14pt;
      }
      .tpl-academic .entry-row {
        display: grid;
        grid-template-columns: 50pt 1fr;
        gap: 6pt;
        text-indent: 0;
        align-items: baseline;
      }
      .tpl-academic .entry-row > div:first-child { grid-column: 2; }
      .tpl-academic .entry-row .entry-dates {
        grid-column: 1;
        text-align: left;
        white-space: normal;
      }
    `,
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "No rules or borders anywhere — hierarchy from whitespace, weight and size alone.",
    category: "modern",
    preset: {
      page: { columns: 1 },
      theme: { fontFamily: "system", fontSize: 10.5, lineHeight: 1.6 },
    },
    css: (v) => `
      .tpl-minimal { font-weight: 300; }
      .tpl-minimal .block { margin-bottom: 16pt; }
      .tpl-minimal .entry { margin-bottom: 12pt; }
      .tpl-minimal .header .name { font-weight: 300; letter-spacing: .02em; }
      .tpl-minimal .header .headline { font-weight: 400; }
      .tpl-minimal .block-title {
        border-bottom: none;
        color: var(--muted);
        font-size: .78em;
        text-transform: uppercase;
        letter-spacing: .12em;
        font-weight: 500;
        margin-bottom: 10pt;
      }
      /* "No borders anywhere" — but a chip needs *some* visual boundary or it
         stops reading as a chip; use a tint + weight instead of a hairline. */
      .tpl-minimal .tag { border: none; background: ${v.muted}14; font-weight: 500; }
      .tpl-minimal .divider-line { border-top: none; height: 6pt; }
    `,
  },
  {
    id: "timeline",
    name: "Timeline",
    description: "Experience and education entries sit on a left rail with a filled dot at each entry.",
    category: "modern",
    preset: {
      page: { columns: 1 },
      theme: { fontFamily: "system" },
    },
    css: (v) => `
      .tpl-timeline { font-family: ${FONT_STACKS.system}; }
      .tpl-timeline .block-experience .entry,
      .tpl-timeline .block-education .entry {
        position: relative;
        padding-left: 16pt;
        margin-left: 3pt;
        border-left: 1.5pt solid ${v.accent}55;
      }
      .tpl-timeline .block-experience .entry:last-child,
      .tpl-timeline .block-education .entry:last-child {
        border-left-color: transparent;
      }
      .tpl-timeline .block-experience .entry::before,
      .tpl-timeline .block-education .entry::before {
        content: "";
        position: absolute;
        left: -4.5pt;
        top: 3pt;
        width: 8pt;
        height: 8pt;
        border-radius: 50%;
        background: var(--accent);
      }
    `,
  },
];

const TEMPLATE_MAP = Object.fromEntries(RESUME_TEMPLATES.map((t) => [t.id, t]));

/** Looks up a template by id; falls back to the default rather than throwing —
 * a saved doc referencing a renamed/removed template must still render. */
export function getResumeTemplate(id) {
  return TEMPLATE_MAP[id] || TEMPLATE_MAP[DEFAULT_TEMPLATE_ID];
}
