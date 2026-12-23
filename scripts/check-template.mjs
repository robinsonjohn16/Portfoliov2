/**
 * Audit one template folder against the contract in src/lib/template-contract.js.
 *
 *   npm run check-template <machineName>
 *
 * Static source analysis — no DB, no build. Field checks are substring matches, so a
 * reported "missing" field is definitely unhandled; a field that shows as handled may
 * still be handled badly. Exit 0 = no errors.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const libDir = path.join(root, "src", "lib");
const asModule = (src) =>
  import(`data:text/javascript;base64,${Buffer.from(src).toString("base64")}`);

// ── load the contract without dragging in lucide-react ──────────────────────────
const sectionsSrc = fs.readFileSync(path.join(libDir, "portfolio-sections.js"), "utf8");
const LIVE_SECTION_IDS = [
  ...(sectionsSrc.match(/export const LIVE_SECTION_IDS = \[([\s\S]*?)\]/)?.[1] ?? "").matchAll(
    /"([^"]+)"/g
  ),
].map((m) => m[1]);

const stubUrl = `data:text/javascript;base64,${Buffer.from(
  `export const LIVE_SECTION_IDS = ${JSON.stringify(LIVE_SECTION_IDS)};`
).toString("base64")}`;

const { PORTFOLIO_FIELD_CONTRACT } = await asModule(
  fs
    .readFileSync(path.join(libDir, "template-contract.js"), "utf8")
    .replace("@/lib/portfolio-sections", stubUrl)
);

const { validateTemplateManifest } = await asModule(
  fs
    .readFileSync(path.join(libDir, "template-manifest.js"), "utf8")
    .replace(
      "@/lib/template-customization",
      pathToFileURL(path.join(libDir, "template-customization.js")).href
    )
);

/** Fields whose absence is a real gap for the end user, not a style choice. */
const CRITICAL = {
  profile: ["name", "headline", "tagline", "avatar", "email", "location", "resumeUrl", "availability"],
  about: ["summary", "description", "aboutImage", "highlights"],
  skills: ["name", "category", "level", "icon"],
  projects: ["title", "description", "thumbnail", "images", "category", "tags", "technologies", "liveUrl", "githubUrl", "featured"],
  experience: ["role", "company", "achievements", "currentlyWorking", "startDate", "endDate"],
  education: ["institution", "degree", "field", "grade"],
  certifications: ["title", "issuer", "credentialUrl"],
  achievements: ["title", "organization", "date"],
  testimonials: ["name", "message", "avatar", "rating", "role", "company"],
  publications: ["title", "publisher", "url", "date"],
  services: ["title", "description", "price", "ctaUrl", "hidden"],
  socialLinks: ["customLinks"],
};

const REQUIRED_HELPERS = [
  ["getOrderedLiveSections", "section order"],
  ["isSectionVisible", "section visibility"],
  ["getSectionTitle", "user-defined headings"],
  ["resolveNavbar", "navbar"],
  ["buildAutoNavLinks", "navbar"],
];

// ── target ─────────────────────────────────────────────────────────────────────
const machineName = (process.argv[2] ?? "").trim().toLowerCase();
if (!machineName) {
  console.error("Usage: npm run check-template <machineName>");
  process.exit(2);
}

const dir = path.join(root, "src", "components", "templates", machineName);
const errors = [];
const warns = [];

if (!fs.existsSync(dir)) {
  console.error(`No template folder at src/components/templates/${machineName}`);
  process.exit(2);
}
if (!/^[a-z][a-z0-9-]*$/.test(machineName)) {
  errors.push(`Folder name "${machineName}" is not a valid machineName (^[a-z][a-z0-9-]*$).`);
}

const pick = (base) =>
  [`${base}.tsx`, `${base}.jsx`].map((f) => path.join(dir, f)).find(fs.existsSync) ?? null;

const files = { page: pick("page"), template: pick("template"), preview: pick("preview") };
for (const [role, file] of Object.entries(files)) {
  if (!file) errors.push(`Missing ${role}.tsx — required by the dynamic import in the render path.`);
}
if (!files.template) {
  report();
  process.exit(1);
}

const ownSrc = fs.readFileSync(files.template, "utf8");
// Templates built on the shared kit read fields and helpers through it, so audit both files together.
// `<Sec id="about">` sets id and data-section on the section it draws.
const kitFile = path.join(root, "src", "components", "template-kit", "index.tsx");
const usesKit = /from ["']@\/components\/template-kit["']/.test(ownSrc);
const src = usesKit
  ? `${ownSrc}${fs.readFileSync(kitFile, "utf8")}`
      .replace(/<Sec id="([a-z]+)"/g, '<Sec id="$1" data-section="$1"')
      .replace(/make\("([a-z]+)"/g, '$& id="$1" data-section="$1"')
  : ownSrc;
const pageSrc = files.page ? fs.readFileSync(files.page, "utf8") : "";
const previewSrc = files.preview ? fs.readFileSync(files.preview, "utf8") : "";

// ── 1. wiring ──────────────────────────────────────────────────────────────────
// A template may be a server component with .client.tsx islands (Elegance does this).
// Only hooks/handlers in the main file make the directive mandatory.
if (!/["']use client["']/.test(src)) {
  if (/\buse(State|Effect|Ref|Memo|Callback)\s*\(|onClick=/.test(src)) {
    errors.push('template: uses hooks or event handlers but has no "use client".');
  } else {
    warns.push('template: no "use client" — server component; interactivity must live in .client.tsx islands.');
  }
}
if (previewSrc && !/["']use client["']/.test(previewSrc)) {
  errors.push('preview: missing "use client" — it renders inside the editor iframe.');
}
for (const [role, s] of [["page", pageSrc], ["preview", previewSrc]]) {
  if (s && !/from ["']\.\/template["']/.test(s)) {
    errors.push(`${role}: does not import from "./template".`);
  }
}
if (!/\.\.\.\s*\w*DEFAULT_CUSTOMIZATION/.test(src)) {
  errors.push("template: no `{ ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization }` merge.");
}
for (const prop of ["portfolio", "customization", "isDarkMode", "previewViewport"]) {
  if (!new RegExp(`\\b${prop}\\b`).test(src)) warns.push(`template: prop \`${prop}\` never used.`);
}
for (const [helper, why] of REQUIRED_HELPERS) {
  if (!src.includes(helper)) errors.push(`template: does not use ${helper}() — ${why} will not work.`);
}

// ── 2. sections ────────────────────────────────────────────────────────────────
for (const id of LIVE_SECTION_IDS) {
  const hasId = new RegExp(`id=["']${id}["']`).test(src);
  const hasData = new RegExp(`data-section=["']${id}["']`).test(src);
  if (!hasId && !hasData) errors.push(`section "${id}": not rendered at all.`);
  else if (!hasId) errors.push(`section "${id}": missing id="${id}" — anchor links break.`);
  else if (!hasData) errors.push(`section "${id}": missing data-section="${id}".`);
}
if (!/certifications/.test(src) || !/achievements/.test(src)) {
  warns.push('section "credentials" should render BOTH certifications and achievements.');
}

// ── 3. field coverage ──────────────────────────────────────────────────────────
const used = (field) => new RegExp(`\\b${field}\\b`).test(src);

// `legacy: true` marks a dead alias. `legacy: ["fullName"]` just lists old names for a
// live field — not the same thing.
const isDeadAlias = (meta) => meta?.legacy === true;

// Consumed through helpers, never read field-by-field in a template.
const HELPER_OWNED = new Set(["navbar", "sectionVisibility", "seo"]);

// Iterating the platform keys counts as handling all of them.
const dynamicSocial = /socialLinks\s*\[|Object\.(entries|keys)\(\s*socialLinks|SOCIAL_ORDER/.test(src);

for (const [section, fields] of Object.entries(PORTFOLIO_FIELD_CONTRACT)) {
  if (HELPER_OWNED.has(section)) continue;
  if (section === "socialLinks" && dynamicSocial && !used("customLinks")) {
    warns.push("socialLinks: unused `customLinks`");
    continue;
  }
  if (section === "socialLinks" && dynamicSocial) continue;

  const critical = new Set(CRITICAL[section] ?? []);
  const missingCritical = [];
  const missingOptional = [];

  for (const [field, meta] of Object.entries(fields)) {
    if (field.startsWith("_")) continue;
    if (isDeadAlias(meta)) {
      if (used(field)) {
        warns.push(`${section}: \`${field}\` is a dead alias — always undefined, use ${meta.aliasOf ?? meta.mapsTo ?? "the canonical field"}.`);
      }
      continue;
    }
    if (used(field)) continue;
    (critical.has(field) ? missingCritical : missingOptional).push(field);
  }

  if (missingCritical.length) {
    errors.push(`${section}: never reads ${missingCritical.map((f) => `\`${f}\``).join(", ")}`);
  }
  if (missingOptional.length) {
    warns.push(`${section}: unused ${missingOptional.map((f) => `\`${f}\``).join(", ")}`);
  }
}

// ── 4. star rating ─────────────────────────────────────────────────────────────
if (used("rating") && !/length:\s*5|\[1,\s*2,\s*3,\s*4,\s*5\]/.test(src)) {
  errors.push("testimonials: `rating` is read but no 5-star row found (render 5 glyphs, fill to rating).");
}

// ── 5. images ──────────────────────────────────────────────────────────────────
if (/<Image\b/.test(src) && !/unoptimized/.test(src)) {
  warns.push("next/image used without `unoptimized` — remote hosts are unconfigured, loader will throw.");
}
const hexes = [...src.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0]);
if (hexes.length > 3) {
  warns.push(
    `${hexes.length} hardcoded hex colours in template (${[...new Set(hexes)].slice(0, 4).join(", ")}…) — these ignore customization.`
  );
}

// ── 6. manifest ────────────────────────────────────────────────────────────────
const manifestFile = pick("manifest") ?? (fs.existsSync(path.join(dir, "manifest.ts")) ? path.join(dir, "manifest.ts") : null);
if (!manifestFile) {
  warns.push("No manifest.ts — customization defaults live only in the DB row.");
} else {
  let manifest = null;
  try {
    manifest = await asModule(fs.readFileSync(manifestFile, "utf8"));
  } catch (err) {
    warns.push(`manifest.ts could not be evaluated (${err.message}) — skipping config checks.`);
  }
  if (manifest) {
    const defaults = manifest.TEMPLATE_DEFAULT_CUSTOMIZATION ?? {};
    const fields = manifest.TEMPLATE_CUSTOMIZATION_FIELDS ?? [];
    const presets = manifest.TEMPLATE_COLOR_PRESETS ?? [];

    const res = validateTemplateManifest({
      defaultCustomization: defaults,
      customizationFields: fields,
      colorPresets: presets,
      machineName,
    });
    errors.push(...res.errors.map((e) => `manifest: ${e}`));
    warns.push(...res.warnings.map((w) => `manifest: ${w}`));

    const declared = new Set(Object.keys(defaults));
    for (const key of declared) {
      // The kit's colorVars() turns every xColor key into the CSS variable --x.
      const asVar = usesKit && key.endsWith("Color") && src.includes("colorVars(merged)")
        && (ownSrc.includes(`var(--${key.slice(0, -5)}`) || fs.readFileSync(path.join(root, "src/components/template-kit/kit-css.js"), "utf8").includes(`var(--${key.slice(0, -5)}`));
      if (!asVar && !new RegExp(`merged\\.${key}\\b|merged\\[["']${key}["']\\]`).test(src)) {
        (usesKit ? errors : warns).push(`manifest: \`${key}\` is declared but never read as merged.${key} — dead knob.`);
      }
    }
    for (const m of src.matchAll(/merged\.([A-Za-z_$][\w$]*)/g)) {
      if (!declared.has(m[1])) {
        errors.push(`template: reads merged.${m[1]} but manifest has no such key — renders undefined.`);
      }
    }
  }
}

// Reading the kit's source cannot show whether this template draws a field, so draw it and look.
if (usesKit) {
  const { renderCheck } = await import("./render-template.mjs");
  errors.push(...(await renderCheck(machineName)).map((p) => `render: ${p}`));
}

report();
process.exit(errors.length ? 1 : 0);

function report() {
  const seen = new Set();
  const uniq = (list) => list.filter((x) => !seen.has(x) && seen.add(x));
  for (const w of uniq(warns)) console.warn(`warn   ${w}`);
  for (const e of uniq(errors)) console.error(`ERROR  ${e}`);
  console.log(
    `\n${machineName}: ${errors.length} error(s), ${warns.length} warning(s)` +
      (errors.length ? "" : " — contract satisfied.")
  );
}
