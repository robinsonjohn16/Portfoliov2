import { RESUME_BLOCKS, DEFAULT_PAGE, DEFAULT_THEME } from "./blocks.js";
import { DEFAULT_TEMPLATE_ID, getResumeTemplate } from "./templates.js";

const MAIN_TYPES = [
  "header", "summary", "experience", "projects", "education",
  "certifications", "achievements", "publications",
];
const SIDEBAR_TYPES = ["skills", "languages", "socials"];

// Maps a portfolio.sectionOrder id to the resume block type(s) it should pull
// forward in `main` — "credentials" bundles certifications + achievements to
// match the live-site grouping in lib/portfolio-sections.js.
const SECTION_ID_TO_MAIN_TYPES = {
  about: ["summary"],
  experience: ["experience"],
  projects: ["projects"],
  education: ["education"],
  credentials: ["certifications", "achievements"],
  publications: ["publications"],
};

function hasHeaderData(p) {
  const profile = p?.profile || {};
  return Boolean(
    profile.name || profile.headline || profile.email || profile.phone ||
    profile.location || profile.website
  );
}
function hasSummaryData(p) {
  const about = p?.about || {};
  return Boolean(String(about.summary || "").trim() || String(about.description || "").trim());
}
function hasArrayData(p, key) {
  return Array.isArray(p?.[key]) && p[key].length > 0;
}
function hasLanguagesData(p) {
  return Array.isArray(p?.profile?.languages) && p.profile.languages.some((l) => l?.name);
}
function hasSocialsData(p) {
  const sl = p?.socialLinks || {};
  const hasKnownLink = Object.entries(sl).some(([key, value]) => key !== "customLinks" && Boolean(value));
  const hasCustomLink = Array.isArray(sl.customLinks) && sl.customLinks.some((c) => c?.url);
  return hasKnownLink || hasCustomLink;
}

// Single source of truth for "does this block have anything to show" — shared
// by buildSeedDoc (which blocks to emit) and render.js (which blocks to skip).
const PRESENCE_CHECKS = {
  header: hasHeaderData,
  summary: hasSummaryData,
  experience: (p) => hasArrayData(p, "experience"),
  projects: (p) => hasArrayData(p, "projects"),
  education: (p) => hasArrayData(p, "education"),
  certifications: (p) => hasArrayData(p, "certifications"),
  achievements: (p) => hasArrayData(p, "achievements"),
  publications: (p) => hasArrayData(p, "publications"),
  skills: (p) => hasArrayData(p, "skills"),
  languages: hasLanguagesData,
  socials: hasSocialsData,
};

/** Bound blocks are skipped when their portfolio data is empty; free blocks always pass. */
export function hasBlockData(type, portfolio) {
  const check = PRESENCE_CHECKS[type];
  if (!check) return true; // free blocks (heading/text/list/divider/spacer)
  return check(portfolio || {});
}

/** Orders `main` block types: header first, then sectionOrder-driven groups, then any leftovers. */
function orderMainTypes(sectionOrder) {
  if (!Array.isArray(sectionOrder) || sectionOrder.length === 0) return MAIN_TYPES;
  const ordered = ["header"];
  const placed = new Set(ordered);
  for (const sectionId of sectionOrder) {
    const types = SECTION_ID_TO_MAIN_TYPES[sectionId];
    if (!types) continue;
    for (const type of types) {
      if (!placed.has(type)) {
        ordered.push(type);
        placed.add(type);
      }
    }
  }
  for (const type of MAIN_TYPES) {
    if (!placed.has(type)) ordered.push(type);
  }
  return ordered;
}

/**
 * Auto-generate a resume `doc` ({page, theme, blocks}) from a portfolio.
 * Emits blocks only for sections that actually have data. Block ids are
 * deterministic (no Date.now()/Math.random()) so the same portfolio always
 * seeds the same doc, on server or client.
 * @param {object} portfolio
 * @returns {{page: object, theme: object, blocks: Array}}
 */
export function buildSeedDoc(portfolio) {
  const p = portfolio || {};
  const mainTypes = orderMainTypes(p.sectionOrder).filter((type) => hasBlockData(type, p));
  const sidebarTypes = SIDEBAR_TYPES.filter((type) => hasBlockData(type, p));

  const ordered = [
    ...mainTypes.map((type) => ({ type, area: "main" })),
    ...sidebarTypes.map((type) => ({ type, area: "sidebar" })),
  ];

  const blocks = ordered.map(({ type, area }, index) => ({
    id: `blk-${type}-${index + 1}`,
    type,
    area,
    props: { ...(RESUME_BLOCKS[type]?.defaultProps || {}) },
    hidden: false,
  }));

  return {
    page: { ...DEFAULT_PAGE },
    theme: { ...DEFAULT_THEME },
    blocks,
    templateId: DEFAULT_TEMPLATE_ID,
  };
}

/** Entry point every consumer calls: the user's saved doc, or a fresh seed if unconfigured. */
export function ensureResumeDoc(portfolio) {
  const doc = portfolio?.resume?.doc;
  if (doc && Array.isArray(doc.blocks) && doc.blocks.length > 0) return doc;
  return buildSeedDoc(portfolio);
}

/**
 * Applies a template's page/theme preset to `doc` (picking a template is an
 * explicit "restyle me" — preset keys overwrite, keys it doesn't mention are
 * left alone) and returns a new doc; never mutates the input. This is a
 * pick-time transform only — render.js never merges presets at render time.
 * @param {{page?: object, theme?: object}} doc
 * @param {string} templateId
 * @returns {{page: object, theme: object, templateId: string}}
 */
export function applyTemplate(doc, templateId) {
  const template = getResumeTemplate(templateId);
  const base = doc || {};
  return {
    ...base,
    page: { ...(base.page || {}), ...(template.preset.page || {}) },
    theme: { ...(base.theme || {}), ...(template.preset.theme || {}) },
    templateId: template.id,
  };
}
