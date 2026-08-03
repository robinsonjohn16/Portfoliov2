import { RESUME_BLOCKS } from "./blocks.js";
import { hasBlockData } from "./seed.js";
import { getResumeTemplate } from "./templates.js";
import { resumeIcon } from "./icons.js";

// System-font stacks only — puppeteer must render offline & deterministically,
// so no @font-face / CDN links.
const FONT_STACKS = {
  system: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', Times, serif",
  mono: "'Courier New', Courier, monospace",
};

const HEADING_CASE_CSS = { none: "none", upper: "uppercase", capitalize: "capitalize" };

const SOCIAL_LABELS = {
  github: "GitHub", linkedin: "LinkedIn", twitter: "Twitter", instagram: "Instagram",
  youtube: "YouTube", dribbble: "Dribbble", behance: "Behance", medium: "Medium",
};

/**
 * Render a resume `doc` into a complete, self-contained, print-safe HTML
 * document. Pure function — no React, no imports beyond blocks.js/seed.js —
 * so the dashboard preview iframe, the public portfolio page, and the
 * puppeteer PDF job can all call it and get identical output.
 * @param {{page: object, theme: object, blocks: Array}} doc
 * @param {object} portfolio - full portfolio document (plain object)
 * @param {{forPrint?: boolean}} [options] forPrint=false renders a screen-preview chrome (page shadow, gray backdrop)
 * @returns {string} complete `<!DOCTYPE html>` document string
 */
export function renderResumeHtml(doc, portfolio, { forPrint = true } = {}) {
  const page = doc?.page || {};
  const theme = doc?.theme || {};
  const blocks = Array.isArray(doc?.blocks) ? doc.blocks : [];
  const p = portfolio || {};

  const visibleBlocks = blocks.filter((b) => b && !b.hidden && renderers[b.type] && hasBlockData(b.type, p));
  const mainBlocks = visibleBlocks.filter((b) => b.area !== "sidebar");
  const sidebarBlocks = visibleBlocks.filter((b) => b.area === "sidebar");

  const columns = Number(page.columns) === 1 ? 1 : 2;
  const sidebarSide = page.sidebarSide === "right" ? "right" : "left";
  const sidebarWidth = Number(page.sidebarWidth) > 0 ? Number(page.sidebarWidth) : 32;
  const margin = Number(page.margin) >= 0 ? Number(page.margin) : 18;
  const pageSize = String(page.size || "a4").toLowerCase() === "letter" ? "letter" : "A4";
  const pageWidthMm = pageSize === "letter" ? 216 : 210;
  const pageHeightMm = pageSize === "letter" ? 279 : 297;

  const fontFamily = FONT_STACKS[theme.fontFamily] || FONT_STACKS.system;
  const fontSize = Number(theme.fontSize) > 0 ? Number(theme.fontSize) : 10.5;
  const lineHeight = Number(theme.lineHeight) > 0 ? Number(theme.lineHeight) : 1.45;
  const headingCase = HEADING_CASE_CSS[theme.headingCase] || "none";
  const accent = escCss(theme.accent || "#2563eb");
  const ink = escCss(theme.ink || "#0f172a");
  const muted = escCss(theme.muted || "#64748b");

  // Template is a CSS layer + a class on .page — never a markup/merge change.
  // doc.page/doc.theme (already read above) stay the sole truth for layout &
  // color; the preset only ever gets applied at pick-time via applyTemplate.
  const template = getResumeTemplate(doc?.templateId);
  const templateCss = template.css({ accent, ink, muted });

  const mainHtml = mainBlocks.map((b) => renderBlock(b, p)).join("");
  const sidebarHtml = sidebarBlocks.map((b) => renderBlock(b, p)).join("");

  // ponytail: CSS-only pagination (break-inside: avoid per block) — not a real
  // multi-page layout engine. A single very long block can still split awkwardly.
  // Upgrade path: measure block heights server-side and paginate explicitly.
  let layoutHtml;
  let gridColumns;
  if (columns === 2) {
    gridColumns = sidebarSide === "left" ? `${sidebarWidth}% 1fr` : `1fr ${sidebarWidth}%`;
    layoutHtml = sidebarSide === "left"
      ? `<div class="layout"><aside class="sidebar">${sidebarHtml}</aside><main class="main">${mainHtml}</main></div>`
      : `<div class="layout"><main class="main">${mainHtml}</main><aside class="sidebar">${sidebarHtml}</aside></div>`;
  } else {
    gridColumns = "1fr";
    layoutHtml = `<div class="layout layout--single"><main class="main">${mainHtml}${sidebarHtml}</main></div>`;
  }

  const title = escHtml(p?.profile?.name || "Resume");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  @page { size: ${pageSize}; margin: ${margin}mm; }
  :root {
    --accent: ${accent};
    --ink: ${ink};
    --muted: ${muted};
    --font-family: ${fontFamily};
    --font-size: ${fontSize}pt;
    --line-height: ${lineHeight};
    --heading-case: ${headingCase};
    --page-margin: ${margin}mm;
  }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: var(--font-family);
    font-size: var(--font-size);
    line-height: var(--line-height);
    color: var(--ink);
    background: ${forPrint ? "#fff" : "#e2e8f0"};
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .page {
    width: ${pageWidthMm}mm;
    min-height: ${pageHeightMm}mm;
    margin: ${forPrint ? "0" : "16px auto"};
    padding: ${margin}mm;
    background: #fff;
    ${forPrint ? "" : "box-shadow: 0 1px 3px rgba(15,23,42,.15), 0 8px 24px rgba(15,23,42,.12);"}
  }
  .layout { display: grid; grid-template-columns: ${gridColumns}; gap: 8mm; align-items: start; }
  .layout--single { display: block; }
  .main, .sidebar { min-width: 0; }
  .block { break-inside: avoid; page-break-inside: avoid; margin-bottom: 10pt; }
  .block-title {
    font-size: 1.05em; font-weight: 700; color: var(--accent);
    text-transform: var(--heading-case); letter-spacing: .02em;
    margin-bottom: 6pt; padding-bottom: 2pt; border-bottom: 1pt solid ${accent}33;
  }
  h1, h2, h3 { margin: 0; }
  p { margin: 0; }
  a { color: inherit; text-decoration: none; }
  ul, ol { margin: 0; padding-left: 1.1em; }
  li { margin-bottom: 2pt; }
  .muted { color: var(--muted); }
  .header .name { font-size: 1.9em; font-weight: 800; text-transform: var(--heading-case); }
  .header .headline { font-size: 1.1em; color: var(--accent); font-weight: 600; margin-top: 2pt; }
  .header .contact-line {
    margin-top: 6pt; color: var(--muted); font-size: .92em;
    display: flex; flex-wrap: wrap; column-gap: 10pt; row-gap: 2pt;
  }
  .header .contact-line span { display: inline-flex; align-items: center; gap: 3pt; }
  .header .contact-line a { color: inherit; }
  .entry { margin-bottom: 8pt; }
  .entry:last-child { margin-bottom: 0; }
  .entry-row { display: flex; justify-content: space-between; gap: 8pt; align-items: baseline; }
  .entry-title { font-weight: 700; }
  .entry-sub { color: var(--muted); font-size: .95em; }
  .entry-dates { color: var(--muted); font-size: .88em; white-space: nowrap; }
  .skills-inline { display: flex; flex-wrap: wrap; align-items: center; gap: 4pt 6pt; }
  .skills-list li, .lang-list li, .socials-list li { list-style: none; padding-left: 0; }
  .skills-bars .skill-bar { margin-bottom: 4pt; }
  .skills-bars .bar-track { height: 4pt; background: ${muted}33; border-radius: 2pt; overflow: hidden; }
  .skills-bars .bar-fill { height: 100%; background: var(--accent); }
  /* Real chip: inline-flex so icon+label share a baseline, tinted fill
     instead of a bare hairline, consistent height so a wrapped row of chips
     stays level. Templates override this per-design (see templates.js). */
  .tag {
    display: inline-flex; align-items: center; gap: 3pt;
    height: 1.65em; padding: 0 7pt; border-radius: 8pt;
    background: ${accent}14; border: 1pt solid ${accent}2e;
    font-size: .85em; line-height: 1; margin: 0 4pt 4pt 0; color: inherit;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  a.tag { text-decoration: none; }
  .r-icon { width: 1em; height: 1em; flex: none; }
  .socials-list a { display: inline-flex; align-items: center; gap: 5pt; }
  .socials-list li { margin-bottom: 2pt; }
  .entry-sub.links-row { display: flex; flex-wrap: wrap; gap: 4pt 12pt; }
  .entry-sub.links-row a { display: inline-flex; align-items: center; gap: 4pt; color: inherit; }
  .divider-line { border: none; border-top: 1pt solid ${muted}55; margin: 6pt 0; }
  .divider-space { height: 10pt; }
  @media print {
    .page { box-shadow: none; margin: 0; }
    body { background: #fff; }
  }
  /* ── Template layer (scoped under .tpl-<id>, authored — see templates.js) ── */
  ${templateCss}
</style>
</head>
<body>
  <div class="page tpl-${template.id}">
    ${layoutHtml}
  </div>
</body>
</html>`;
}

function renderBlock(block, portfolio) {
  const renderer = renderers[block.type];
  if (!renderer) return "";
  const inner = renderer(block, portfolio);
  if (!inner) return "";
  return `<section class="block block-${block.type}">${inner}</section>`;
}

function getProps(block) {
  const defaults = RESUME_BLOCKS[block.type]?.defaultProps || {};
  return { ...defaults, ...(block.props || {}) };
}

/** Loose portfolio startDate/endDate strings → one display string, everywhere. */
function formatRange(start, end, currentlyWorking) {
  const s = String(start || "").trim();
  const e = currentlyWorking ? "Present" : String(end || "").trim();
  if (s && e) return `${s} – ${e}`;
  if (s) return s;
  if (e) return e;
  return "";
}

function levelToPercent(level) {
  const map = { beginner: 35, intermediate: 60, advanced: 80, expert: 95 };
  return map[String(level || "").toLowerCase()] ?? 70;
}

function groupBy(list, keyFn) {
  const out = {};
  for (const item of list) {
    const key = keyFn(item) || "";
    (out[key] ||= []).push(item);
  }
  return out;
}

function sortByOrder(list) {
  return [...list].sort((a, b) => (a?.order || 0) - (b?.order || 0));
}

// ─── Per-block renderers — one function per type; adding a block type is one entry. ──

function renderHeader(block, p) {
  const props = getProps(block);
  const profile = p?.profile || {};
  const name = escHtml(profile.name || "");
  if (!name && !profile.headline) return "";
  const contactParts = [];
  if (props.showEmail && profile.email) {
    contactParts.push(contactSpan("mail", safeUrl(`mailto:${profile.email}`), escHtml(profile.email)));
  }
  if (props.showPhone && profile.phone) {
    contactParts.push(contactSpan("phone", safeUrl(`tel:${profile.phone}`), escHtml(profile.phone)));
  }
  if (props.showLocation && profile.location) {
    contactParts.push(`<span>${resumeIcon("mapPin")}${escHtml(profile.location)}</span>`);
  }
  if (props.showWebsite && profile.website) {
    contactParts.push(contactSpan("globe", safeUrl(profile.website), escHtml(prettyUrl(profile.website)) || escHtml(profile.website)));
  }
  if (props.showAvailability && profile.availability) contactParts.push(`<span>${escHtml(profile.availability)}</span>`);
  return `
    <div class="header">
      <div class="name">${name}</div>
      ${profile.headline ? `<div class="headline">${escHtml(profile.headline)}</div>` : ""}
      ${contactParts.length ? `<div class="contact-line">${contactParts.join("")}</div>` : ""}
    </div>`;
}

/** Header contact-line entry: icon + text, wrapped in a real link when `href` is non-empty. */
function contactSpan(iconName, href, textHtml) {
  const icon = resumeIcon(iconName);
  return href ? `<span><a href="${escHtml(href)}">${icon}${textHtml}</a></span>` : `<span>${icon}${textHtml}</span>`;
}

function renderSummary(block, p) {
  const props = getProps(block);
  const about = p?.about || {};
  const text = String(about.summary || about.description || "").trim();
  if (!text) return "";
  return `<div class="block-title">${escHtml(props.title || "Summary")}</div><p>${escHtml(text)}</p>`;
}

function renderExperience(block, p) {
  const props = getProps(block);
  const items = sortByOrder(Array.isArray(p?.experience) ? p.experience : []);
  if (!items.length) return "";
  const limited = props.maxItems > 0 ? items.slice(0, props.maxItems) : items;
  const rows = limited.map((exp) => {
    const dates = props.showDates ? formatRange(exp.startDate, exp.endDate, exp.currentlyWorking) : "";
    const achievements = Array.isArray(exp.achievements) ? exp.achievements.filter(Boolean) : [];
    let body = "";
    if (props.descriptionMode === "paragraph") {
      const text = [exp.description, ...achievements].filter(Boolean).join(" ");
      if (text) body = `<p>${escHtml(text)}</p>`;
    } else {
      if (exp.description) body += `<p>${escHtml(exp.description)}</p>`;
      if (achievements.length) body += `<ul>${achievements.map((a) => `<li>${escHtml(a)}</li>`).join("")}</ul>`;
    }
    return `
      <div class="entry">
        <div class="entry-row">
          <div>
            <div class="entry-title">${escHtml(exp.role || "")}${exp.company ? ` <span class="entry-sub">— ${escHtml(exp.company)}</span>` : ""}</div>
            ${props.showLocation && exp.location ? `<div class="entry-sub">${escHtml(exp.location)}</div>` : ""}
          </div>
          ${dates ? `<div class="entry-dates">${escHtml(dates)}</div>` : ""}
        </div>
        ${body}
      </div>`;
  }).join("");
  return `<div class="block-title">${escHtml(props.title || "Experience")}</div>${rows}`;
}

function renderEducation(block, p) {
  const props = getProps(block);
  const items = sortByOrder(Array.isArray(p?.education) ? p.education : []);
  if (!items.length) return "";
  const limited = props.maxItems > 0 ? items.slice(0, props.maxItems) : items;
  const rows = limited.map((ed) => {
    const dates = props.showDates ? formatRange(ed.startDate, ed.endDate, false) : "";
    const degreeLine = [ed.degree, ed.field].filter(Boolean).join(", ");
    return `
      <div class="entry">
        <div class="entry-row">
          <div>
            <div class="entry-title">${escHtml(ed.institution || "")}</div>
            ${degreeLine ? `<div class="entry-sub">${escHtml(degreeLine)}</div>` : ""}
            ${props.showLocation && ed.location ? `<div class="entry-sub">${escHtml(ed.location)}</div>` : ""}
            ${props.showGrade && ed.grade ? `<div class="entry-sub">${escHtml(ed.grade)}</div>` : ""}
          </div>
          ${dates ? `<div class="entry-dates">${escHtml(dates)}</div>` : ""}
        </div>
        ${ed.description ? `<p>${escHtml(ed.description)}</p>` : ""}
      </div>`;
  }).join("");
  return `<div class="block-title">${escHtml(props.title || "Education")}</div>${rows}`;
}

function renderSkills(block, p) {
  const props = getProps(block);
  const items = sortByOrder(Array.isArray(p?.skills) ? p.skills : []);
  if (!items.length) return "";

  const groups = props.groupByCategory ? groupBy(items, (s) => s.category) : { "": items };

  const renderGroup = (list) => {
    if (props.layout === "bars") {
      return `<div class="skills-bars">${list.map((s) => `
        <div class="skill-bar">
          <div class="muted">${escHtml(s.name || "")}</div>
          <div class="bar-track"><div class="bar-fill" style="width:${levelToPercent(s.level)}%"></div></div>
        </div>`).join("")}</div>`;
    }
    if (props.layout === "list") {
      return `<ul class="skills-list">${list.map((s) => `<li>${escHtml(s.name || "")}${s.level ? ` <span class="muted">(${escHtml(s.level)})</span>` : ""}</li>`).join("")}</ul>`;
    }
    return `<div class="skills-inline">${list.map((s) => `<span class="tag">${escHtml(s.name || "")}</span>`).join("")}</div>`;
  };

  const body = Object.entries(groups)
    .map(([cat, list]) => `${cat ? `<div class="entry-sub" style="margin-bottom:3pt">${escHtml(cat)}</div>` : ""}${renderGroup(list)}`)
    .join('<div style="height:6pt"></div>');

  return `<div class="block-title">${escHtml(props.title || "Skills")}</div>${body}`;
}

function renderProjects(block, p) {
  const props = getProps(block);
  const items = sortByOrder(Array.isArray(p?.projects) ? p.projects : []);
  if (!items.length) return "";
  const limited = props.maxItems > 0 ? items.slice(0, props.maxItems) : items;
  const rows = limited.map((proj) => {
    const dates = formatRange(proj.startDate, proj.endDate, false);
    const tech = Array.isArray(proj.technologies)
      ? proj.technologies.map((t) => (typeof t === "string" ? t : t?.name)).filter(Boolean)
      : [];
    // Labelled links, never a raw URL dumped as text — href carries the URL,
    // body text is just the label + icon. "Link"/externalUrl only shows when
    // there's no Live/Code link (same gate the old raw-URL join used).
    const linkDefs = [
      ["Live", proj.liveUrl, "external"],
      ["Code", proj.githubUrl, "github"],
      [!proj.liveUrl && !proj.githubUrl ? "Link" : "", proj.externalUrl, "link"],
    ];
    const links = linkDefs
      .filter(([label, url]) => label && url)
      .map(([label, url, icon]) => {
        const href = safeUrl(url);
        return href ? `<a href="${escHtml(href)}">${resumeIcon(icon)}${escHtml(label)}</a>` : "";
      })
      .filter(Boolean);
    return `
      <div class="entry">
        <div class="entry-row">
          <div class="entry-title">${escHtml(proj.title || "")}</div>
          ${dates ? `<div class="entry-dates">${escHtml(dates)}</div>` : ""}
        </div>
        ${props.showDescription && proj.description ? `<p>${escHtml(proj.description)}</p>` : ""}
        ${props.showTech && tech.length ? `<div class="skills-inline">${tech.map((t) => `<span class="tag">${escHtml(t)}</span>`).join("")}</div>` : ""}
        ${props.showLinks && links.length ? `<div class="entry-sub links-row">${links.join("")}</div>` : ""}
      </div>`;
  }).join("");
  return `<div class="block-title">${escHtml(props.title || "Projects")}</div>${rows}`;
}

function renderCertifications(block, p) {
  const props = getProps(block);
  const items = sortByOrder(Array.isArray(p?.certifications) ? p.certifications : []);
  if (!items.length) return "";
  const limited = props.maxItems > 0 ? items.slice(0, props.maxItems) : items;
  const rows = limited.map((c) => `
    <div class="entry">
      <div class="entry-row">
        <div class="entry-title">${escHtml(c.title || "")}</div>
        ${props.showIssueDate && c.issueDate ? `<div class="entry-dates">${escHtml(c.issueDate)}</div>` : ""}
      </div>
      ${props.showIssuer && c.issuer ? `<div class="entry-sub">${escHtml(c.issuer)}</div>` : ""}
    </div>`).join("");
  return `<div class="block-title">${escHtml(props.title || "Certifications")}</div>${rows}`;
}

function renderAchievements(block, p) {
  const props = getProps(block);
  const items = sortByOrder(Array.isArray(p?.achievements) ? p.achievements : []);
  if (!items.length) return "";
  const limited = props.maxItems > 0 ? items.slice(0, props.maxItems) : items;
  const rows = limited.map((a) => `
    <div class="entry">
      <div class="entry-row">
        <div class="entry-title">${escHtml(a.title || "")}${a.organization ? ` <span class="entry-sub">— ${escHtml(a.organization)}</span>` : ""}</div>
        ${props.showDate && a.date ? `<div class="entry-dates">${escHtml(a.date)}</div>` : ""}
      </div>
      ${a.description ? `<p>${escHtml(a.description)}</p>` : ""}
    </div>`).join("");
  return `<div class="block-title">${escHtml(props.title || "Achievements")}</div>${rows}`;
}

function renderPublications(block, p) {
  const props = getProps(block);
  const items = sortByOrder(Array.isArray(p?.publications) ? p.publications : []);
  if (!items.length) return "";
  const limited = props.maxItems > 0 ? items.slice(0, props.maxItems) : items;
  const rows = limited.map((pub) => `
    <div class="entry">
      <div class="entry-row">
        <div class="entry-title">${escHtml(pub.title || "")}</div>
        ${props.showDate && pub.date ? `<div class="entry-dates">${escHtml(pub.date)}</div>` : ""}
      </div>
      ${props.showPublisher && pub.publisher ? `<div class="entry-sub">${escHtml(pub.publisher)}</div>` : ""}
    </div>`).join("");
  return `<div class="block-title">${escHtml(props.title || "Publications")}</div>${rows}`;
}

function renderLanguages(block, p) {
  const props = getProps(block);
  const items = Array.isArray(p?.profile?.languages) ? p.profile.languages.filter((l) => l?.name) : [];
  if (!items.length) return "";
  const title = `<div class="block-title">${escHtml(props.title || "Languages")}</div>`;
  if (props.layout === "list") {
    return `${title}<ul class="lang-list">${items.map((l) => `<li>${escHtml(l.name)}${l.level ? ` <span class="muted">(${escHtml(l.level)})</span>` : ""}</li>`).join("")}</ul>`;
  }
  return `${title}<div class="skills-inline">${items.map((l) => `<span class="tag">${escHtml(l.name)}${l.level ? ` · ${escHtml(l.level)}` : ""}</span>`).join("")}</div>`;
}

function renderSocials(block, p) {
  const props = getProps(block);
  const sl = p?.socialLinks || {};
  const entries = Object.entries(SOCIAL_LABELS)
    .filter(([key]) => sl[key])
    .map(([key, label]) => ({ key, label, url: sl[key] }));
  const customLinks = Array.isArray(sl.customLinks) ? sl.customLinks.filter((c) => c?.url) : [];
  for (const c of customLinks) entries.push({ key: "", label: c.label || c.url, url: c.url });
  if (!entries.length) return "";
  const title = `<div class="block-title">${escHtml(props.title || "Links")}</div>`;

  if (props.layout === "inline") {
    // Chip mode: icon + label only — the URL lives in href, never printed next to it.
    const chips = entries.map((e) => {
      const href = safeUrl(e.url);
      const icon = resumeIcon(e.key) || resumeIcon("link");
      const label = escHtml(e.label);
      return href ? `<a class="tag" href="${escHtml(href)}">${icon}${label}</a>` : `<span class="tag">${icon}${label}</span>`;
    });
    return `${title}<div class="skills-inline">${chips.join("")}</div>`;
  }

  // List mode: icon + label + pretty URL, all inside one real link — never a raw URL as a second column.
  const rows = entries.map((e) => {
    const href = safeUrl(e.url);
    const icon = resumeIcon(e.key) || resumeIcon("link");
    const label = escHtml(e.label);
    if (!href) return `<li>${icon}${label}</li>`;
    const pretty = escHtml(prettyUrl(e.url));
    return `<li><a href="${escHtml(href)}">${icon}${label}${pretty ? ` <span class="muted">${pretty}</span>` : ""}</a></li>`;
  });
  return `${title}<ul class="socials-list">${rows.join("")}</ul>`;
}

function renderHeading(block) {
  const props = getProps(block);
  const text = String(props.text || "").trim();
  if (!text) return "";
  const level = ["h1", "h2", "h3"].includes(props.level) ? props.level : "h2";
  return `<${level} class="block-title">${escHtml(text)}</${level}>`;
}

function renderText(block) {
  const props = getProps(block);
  const text = String(props.text || "").trim();
  if (!text) return "";
  return `<p>${escHtml(text).replace(/\n/g, "<br>")}</p>`;
}

function renderList(block) {
  const props = getProps(block);
  const items = Array.isArray(props.items) ? props.items.filter((i) => String(i || "").trim()) : [];
  if (!items.length) return "";
  const tag = props.style === "number" ? "ol" : "ul";
  return `<${tag}>${items.map((i) => `<li>${escHtml(i)}</li>`).join("")}</${tag}>`;
}

function renderDivider(block) {
  const props = getProps(block);
  return props.style === "space" ? `<div class="divider-space"></div>` : `<hr class="divider-line" />`;
}

function renderSpacer(block) {
  const props = getProps(block);
  const height = Number(props.height) > 0 ? Number(props.height) : 12;
  return `<div style="height:${height}pt"></div>`;
}

const renderers = {
  header: renderHeader,
  summary: renderSummary,
  experience: renderExperience,
  education: renderEducation,
  skills: renderSkills,
  projects: renderProjects,
  certifications: renderCertifications,
  achievements: renderAchievements,
  publications: renderPublications,
  languages: renderLanguages,
  socials: renderSocials,
  heading: renderHeading,
  text: renderText,
  list: renderList,
  divider: renderDivider,
  spacer: renderSpacer,
};

// SECURITY: user-supplied URLs land in `href`. escHtml() (below) only stops
// quote/tag breakout — it does nothing about a value that legitimately parses
// as `javascript:alert(1)`. safeUrl() is the allowlist: only http:/https:
// (bare domains get an https:// prefix so "github.com/x" still links), or a
// well-formed mailto:/tel: for the contact block, survive. Everything else —
// javascript:, data:, vbscript:, protocol-relative "//evil.com", garbage —
// comes back "" so the call site falls back to plain text, never a live link.
export function safeUrl(raw) {
  const s = String(raw ?? "").trim();
  if (!s || s.startsWith("//")) return ""; // protocol-relative — explicitly rejected
  if (/^mailto:/i.test(s)) return /^mailto:[^\s<>"]+@[^\s<>"]+\.[^\s<>"]+$/i.test(s) ? s : "";
  if (/^tel:/i.test(s)) return /^tel:[+\d][\d+().\-\s]*$/i.test(s) ? s : "";
  try {
    const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(s);
    const u = new URL(hasScheme ? s : `https://${s}`);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}

/** Display text for a URL: strip protocol/www/trailing slash, truncate long paths. */
export function prettyUrl(raw, maxLen = 42) {
  let s = String(raw ?? "").trim();
  if (!s) return "";
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, "");
  return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
}

// Same house pattern as invoice-template.js — HTML-escape all user content.
function escHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Theme values (accent/ink/muted colors) are user-editable strings inserted
// raw into a <style> block — restrict to characters valid in CSS color/length
// tokens so they can't break out of the custom-property declaration.
function escCss(str) {
  return String(str ?? "").replace(/[^a-zA-Z0-9#,.\-\s%]/g, "");
}
