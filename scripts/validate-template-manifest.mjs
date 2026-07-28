/**
 * Validate a template manifest JSON against the real admin-import rules.
 *
 *   node scripts/validate-template-manifest.mjs <manifest.json> [machineName]
 *
 * Runs src/lib/template-manifest.js itself rather than a copy, so this can never
 * drift from what /api/admin/templates actually accepts.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const libDir = path.join(process.cwd(), "src", "lib");

// template-manifest.js imports through the "@/lib/..." alias, which bare Node cannot
// resolve. Rewrite that one specifier to a file URL and import the source as a data: module.
const source = fs
  .readFileSync(path.join(libDir, "template-manifest.js"), "utf8")
  .replace(
    "@/lib/template-customization",
    pathToFileURL(path.join(libDir, "template-customization.js")).href
  );

const { parseAndValidateTemplateManifest } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
);

const [file, machineName = ""] = process.argv.slice(2);
if (!file) {
  console.error("Usage: node scripts/validate-template-manifest.mjs <manifest.json> [machineName]");
  process.exit(2);
}

const raw = fs.readFileSync(path.resolve(file), "utf8");
const { ok, errors, warnings, normalized, parsed } = parseAndValidateTemplateManifest(raw, {
  machineName,
});

for (const w of warnings) console.warn(`warn   ${w}`);
for (const e of errors) console.error(`ERROR  ${e}`);

if (normalized) {
  const rawPresets = Array.isArray(parsed?.colorPresets) ? parsed.colorPresets.length : 0;
  console.log(
    `\ndefaults ${Object.keys(normalized.defaultCustomization).length}` +
      `  fields ${normalized.customizationFields.length}` +
      `  presets ${normalized.colorPresets.length}/${rawPresets} kept`
  );
  const dropped = Object.keys(parsed?.defaultCustomization ?? {}).filter(
    (k) => normalized.defaultCustomization[k] === undefined
  );
  if (dropped.length) console.log(`dropped on save: ${dropped.join(", ")}`);
}

console.log(ok ? "\nOK — imports cleanly." : "\nFAILED");
process.exit(ok ? 0 : 1);
