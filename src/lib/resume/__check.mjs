// Plain-node runnable check — no test framework.
// Run: node src/lib/resume/__check.mjs
import { buildSeedDoc, ensureResumeDoc, hasBlockData, applyTemplate } from "./seed.js";
import { renderResumeHtml, safeUrl, prettyUrl } from "./render.js";
import { RESUME_TEMPLATES, DEFAULT_TEMPLATE_ID, getResumeTemplate } from "./templates.js";
import { resumeIcon } from "./icons.js";

let failures = 0;
function assert(cond, msg) {
  if (cond) {
    console.log("ok   -", msg);
  } else {
    console.error("FAIL -", msg);
    failures += 1;
  }
}

// Fake portfolio: some sections populated, some deliberately empty, plus an
// HTML-injection attempt in the name to verify escaping.
const fakePortfolio = {
  profile: {
    name: "<script>x</script>",
    headline: "Senior Engineer",
    email: "test@example.com",
    phone: "555-1234",
    location: "Remote",
    website: "example.com",
    languages: [{ name: "English", level: "Native" }],
  },
  about: { summary: "Builds things.", description: "" },
  skills: [{ name: "JavaScript", level: "expert", category: "Languages", order: 0 }],
  experience: [{
    company: "Acme", role: "Engineer", startDate: "2020", endDate: "2022",
    currentlyWorking: false, description: "Did stuff", achievements: ["Shipped X"], order: 0,
  }],
  education: [{
    institution: "State University", degree: "BSc", field: "CS",
    startDate: "2016", endDate: "2020", order: 0,
  }],
  projects: [{
    title: "Cool Project", description: "A thing", technologies: ["React"],
    liveUrl: "https://x.com", order: 0,
  }],
  certifications: [], // empty on purpose
  achievements: [], // empty on purpose
  publications: [], // empty on purpose
  socialLinks: { github: "https://github.com/x" },
  sectionOrder: ["about", "skills", "experience", "education"],
};

// ── buildSeedDoc: empty sections produce no blocks ─────────────────────────
const doc1 = buildSeedDoc(fakePortfolio);
const types1 = doc1.blocks.map((b) => b.type);
assert(!types1.includes("certifications"), "empty certifications produce no block");
assert(!types1.includes("achievements"), "empty achievements produce no block");
assert(!types1.includes("publications"), "empty publications produce no block");
assert(types1.includes("header"), "header block present");
assert(types1.includes("summary"), "summary block present");
assert(types1.includes("experience"), "experience block present");
assert(types1.includes("education"), "education block present");
assert(types1.includes("skills"), "skills block present");
assert(types1.includes("languages"), "languages block present");
assert(types1.includes("socials"), "socials block present");

// ── block ids: unique and deterministic across calls ────────────────────────
const ids1 = doc1.blocks.map((b) => b.id);
assert(new Set(ids1).size === ids1.length, "block ids are unique");
const doc2 = buildSeedDoc(fakePortfolio);
const ids2 = doc2.blocks.map((b) => b.id);
assert(JSON.stringify(ids1) === JSON.stringify(ids2), "block ids deterministic across two calls");

// ── hasBlockData: free blocks always pass, bound blocks respect data ────────
assert(hasBlockData("heading", {}) === true, "free block (heading) always considered present");
assert(hasBlockData("certifications", fakePortfolio) === false, "bound block with empty data reports absent");
assert(hasBlockData("experience", fakePortfolio) === true, "bound block with data reports present");

// ── renderResumeHtml: escaping + expected content ───────────────────────────
const html = renderResumeHtml(doc1, fakePortfolio, { forPrint: true });
assert(html.includes("Experience"), "html contains Experience title");
assert(html.includes("Education"), "html contains Education title");
assert(html.includes("Skills"), "html contains Skills title");
assert(!html.includes("Certifications"), "empty certifications section omitted from html");
assert(!html.includes("Publications"), "empty publications section omitted from html");
assert(!html.includes("undefined"), "no literal 'undefined' leaked into html");
assert(!html.includes("[object Object]"), "no '[object Object]' leaked into html");
assert(!html.includes("<script>x</script>"), "raw <script> injection is not present unescaped");
assert(html.includes("&lt;script&gt;x&lt;/script&gt;"), "name is html-escaped");

// ── icons: links, chips, safe URLs ──────────────────────────────────────────

// safeUrl: allowlist behavior on the security-sensitive path.
assert(safeUrl("javascript:alert(1)") === "", "safeUrl rejects javascript: URLs");
assert(safeUrl("data:text/html,<script>alert(1)</script>") === "", "safeUrl rejects data: URLs");
assert(safeUrl("vbscript:msgbox(1)") === "", "safeUrl rejects vbscript: URLs");
assert(safeUrl("//evil.com") === "", "safeUrl rejects protocol-relative //evil.com");
assert(safeUrl("http://example.com") === "http://example.com/", "safeUrl accepts http:");
assert(safeUrl("https://example.com/a") === "https://example.com/a", "safeUrl accepts https:");
assert(safeUrl("github.com/alice") === "https://github.com/alice", "safeUrl prefixes a bare domain with https://");
assert(safeUrl("mailto:a@b.com") === "mailto:a@b.com", "safeUrl accepts a well-formed mailto:");
assert(safeUrl("tel:+1-555-1234") === "tel:+1-555-1234", "safeUrl accepts a well-formed tel:");
assert(safeUrl("mailto:not-an-email") === "", "safeUrl rejects a malformed mailto:");
assert(safeUrl("") === "", "safeUrl rejects empty input");

// prettyUrl: display text, not the raw href.
assert(prettyUrl("https://github.com/alice/") === "github.com/alice", "prettyUrl strips protocol and trailing slash");
assert(prettyUrl("http://www.example.com/") === "example.com", "prettyUrl strips www.");

// resumeIcon: known name renders, unknown name degrades to "" (never a broken glyph).
assert(resumeIcon("github").includes("<svg"), "resumeIcon('github') returns an inline svg");
assert(resumeIcon("not-a-real-icon") === "", "resumeIcon returns '' for an unknown name");

// A javascript: URL slipped into socialLinks must render as inert text —
// the literal string "javascript:" must not survive into the output at all
// (not in an href, not anywhere), and the entry must not print a raw URL.
const xssPortfolio = { ...fakePortfolio, socialLinks: { github: "javascript:alert(1)" } };
const xssDoc = buildSeedDoc(xssPortfolio);
const xssHtml = renderResumeHtml(xssDoc, xssPortfolio, { forPrint: true });
assert(!xssHtml.includes("javascript:"), "a javascript: social link is fully absent from rendered html");
assert(xssHtml.includes("GitHub"), "the rejected link still renders its label as plain text");

// Socials/projects: icons render, and a project's link text is a label, not the raw URL.
assert(html.includes("<svg"), "rendered html with socials contains inline <svg> icons");
assert(html.includes('class="r-icon"'), "rendered html contains the r-icon class");
assert(!html.includes(">https://"), "no raw https:// appears as visible link text (only inside href=\"...\")");
assert(html.includes(">Live<"), "project link uses a 'Live' label, not the raw URL");

// ── ensureResumeDoc: fallback vs saved doc ──────────────────────────────────
const seeded = ensureResumeDoc({ ...fakePortfolio, resume: {} });
assert(Array.isArray(seeded.blocks) && seeded.blocks.length > 0, "ensureResumeDoc falls back to seed when no saved doc");

const saved = ensureResumeDoc({
  ...fakePortfolio,
  resume: { doc: { blocks: [{ id: "x", type: "heading", area: "main", props: { text: "Hi" } }] } },
});
assert(saved.blocks.length === 1 && saved.blocks[0].id === "x", "ensureResumeDoc returns saved doc when it has blocks");

// ── Templates ────────────────────────────────────────────────────────────
const TEMPLATE_IDS = RESUME_TEMPLATES.map((t) => t.id);

assert(new Set(TEMPLATE_IDS).size === TEMPLATE_IDS.length, "every template id is unique");
for (const t of RESUME_TEMPLATES) {
  assert(
    Boolean(t.name && t.description && t.category && t.preset && typeof t.css === "function"),
    `template "${t.id}" has name/description/category/preset/css`
  );
}

assert(getResumeTemplate("nope-not-a-real-id").id === DEFAULT_TEMPLATE_ID, "getResumeTemplate falls back to default instead of throwing");
assert(TEMPLATE_IDS.includes(DEFAULT_TEMPLATE_ID), "DEFAULT_TEMPLATE_ID names a real template");

// Fully-populated portfolio — fills the sections `fakePortfolio` deliberately
// left empty, so every block type (incl. certifications/achievements/publications) renders.
const fullPortfolio = {
  ...fakePortfolio,
  certifications: [{ title: "AWS SA", issuer: "Amazon", issueDate: "2023", order: 0 }],
  achievements: [{ title: "Hackathon Winner", organization: "DevFest", date: "2022", description: "1st place", order: 0 }],
  publications: [{ title: "Scaling Postgres", publisher: "Self", date: "2021", order: 0 }],
};

const renderedByTemplate = {};
for (const id of TEMPLATE_IDS) {
  const doc = applyTemplate(buildSeedDoc(fullPortfolio), id);
  const html = renderResumeHtml(doc, fullPortfolio, { forPrint: true });
  renderedByTemplate[id] = html;

  assert(html.includes(`tpl-${id}`), `template "${id}" html contains tpl-${id}`);
  assert(!html.includes("undefined"), `template "${id}" html has no literal 'undefined'`);
  assert(!html.includes("[object Object]"), `template "${id}" html has no '[object Object]'`);
  assert(!html.includes("NaN"), `template "${id}" html has no 'NaN'`);
  if (id === "ats") {
    assert(html.includes(".tpl-ats .r-icon"), "tpl-ats hides .r-icon (rule present in its CSS layer)");
  }
  assert(html.length > 2000, `template "${id}" html is non-trivially long`);

  // Every "`.tpl-<id>`" (leading dot = CSS selector, not the body class attr)
  // must live inside the <style> block — i.e. the template CSS never leaks
  // into the body as literal text.
  const styleStart = html.indexOf("<style>");
  const styleEnd = html.indexOf("</style>");
  const selectorNeedle = `.tpl-${id}`;
  let cursor = html.indexOf(selectorNeedle);
  let allInsideStyle = cursor !== -1;
  while (cursor !== -1) {
    if (cursor < styleStart || cursor > styleEnd) allInsideStyle = false;
    cursor = html.indexOf(selectorNeedle, cursor + 1);
  }
  assert(allInsideStyle, `template "${id}" CSS (".tpl-${id}" selectors) appears only inside <style>`);
}

// Every template CSS rule must be scoped under its own .tpl-<id> prefix —
// catches a rule that would leak and clobber every other template. Checked
// directly against template.css() output (not the rendered HTML), so stray
// comment text around the <style> insertion point can't confuse the parser.
for (const t of RESUME_TEMPLATES) {
  const css = t.css({ accent: "#123456", ink: "#111111", muted: "#999999" }).replace(/\/\*[\s\S]*?\*\//g, "");
  const selectors = css.match(/[^{}]+(?=\{)/g) || [];
  const unscoped = selectors
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((s) => !s.split(",").every((part) => part.trim().startsWith(`.tpl-${t.id}`)));
  assert(unscoped.length === 0, `template "${t.id}" CSS rules are all scoped under .tpl-${t.id} (found: ${unscoped.join(" | ")})`);
}

const uniqueRenders = new Set(Object.values(renderedByTemplate));
assert(uniqueRenders.size === TEMPLATE_IDS.length, "all 10 rendered templates are pairwise distinct");

// ── applyTemplate ────────────────────────────────────────────────────────
const inputDoc = { page: { columns: 1, margin: 5 }, theme: { accent: "#000000" }, blocks: [] };
const inputDocSnapshot = JSON.stringify(inputDoc);
const applied = applyTemplate(inputDoc, "modern");
assert(JSON.stringify(inputDoc) === inputDocSnapshot, "applyTemplate does not mutate the input doc");
assert(applied.templateId === "modern", "applyTemplate sets templateId");
assert(applied.page.columns === 2, "applyTemplate preset overwrites page keys it mentions");
assert(applied.page.margin === 5, "applyTemplate leaves page keys the preset doesn't mention alone");
assert(applied.theme.accent === "#000000", "applyTemplate leaves theme keys the preset doesn't mention alone");
assert(typeof applied.theme.fontFamily === "string" && applied.theme.fontFamily.length > 0, "applyTemplate preset overwrites theme keys it mentions");

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
