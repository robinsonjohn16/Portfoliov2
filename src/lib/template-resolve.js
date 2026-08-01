import fs from "fs";
import path from "path";

/**
 * Fetch the full template document for a portfolio in a single DB call.
 * Replaces the old two-step pattern of getTemplateMachineName + Template.findOne({ machineName }).
 * Callers extract machineName via: doc?.machineName?.trim()?.toLowerCase() ?? "elegance"
 */
export async function resolveTemplateDoc(portfolio, Template) {
  const tid = portfolio?.templateId;
  if (tid) {
    return (await Template.findById(tid).lean()) ?? null;
  }

  // Legacy portfolios without templateId — pick default from DB
  return (await Template.findOne({ machineName: "elegance" }).lean()) ?? null;
}

/**
 * Get template machine name from portfolio.templateId (ObjectId ref to Template).
 * @param {object} portfolio - Portfolio with templateId (ObjectId or null)
 * @param {import('mongoose').Model} Template - Template model
 * @returns {Promise<string>} machineName e.g. "elegance"
 */
export async function getTemplateMachineName(portfolio, Template) {
  const doc = await resolveTemplateDoc(portfolio, Template);
  return doc?.machineName?.trim()?.toLowerCase() ?? "elegance";
}

/**
 * Resolve value to Template _id. Accepts ObjectId string or machine name.
 * @param {string} value - ObjectId string or machine name e.g. "elegance"
 * @param {import('mongoose').Model} Template - Template model
 * @returns {Promise<import('mongoose').Types.ObjectId|null>}
 */
export async function resolveTemplateId(value, Template) {
  const str = (typeof value === "string" ? value : value?.toString?.())?.trim();
  if (!str) return getDefaultTemplateId(Template);

  let doc = null;
  if (str.length === 24 && /^[a-f0-9]{24}$/i.test(str)) {
    doc = await Template.findById(str).select("_id machineName").lean();
  } else {
    doc = await Template.findOne({ machineName: str.toLowerCase() })
      .select("_id machineName")
      .lean();
  }

  if (doc?._id) {
    return doc._id;
  }

  // Explicit id/name was given but missing — don't silently pin callers to elegance.
  const err = new Error(`Template not found: ${str}`);
  err.code = "TEMPLATE_NOT_FOUND";
  throw err;
}

/**
 * Get default Template _id (elegance). Use when creating portfolio without templateId.
 * @param {import('mongoose').Model} Template
 * @returns {Promise<import('mongoose').Types.ObjectId|null>}
 */
export async function getDefaultTemplateId(Template) {
  const t = await Template.findOne({ machineName: "elegance" }).select("_id").lean();
  return t?._id ?? null;
}

/**
 * Checks if a template component folder exists in src/components/templates/.
 * Used by admin APIs to warn if a DB template has no corresponding React code.
 */
export function hasTemplateComponent(machineName) {
  if (!machineName || typeof machineName !== "string") return false;
  const key = machineName.trim().toLowerCase();
  
  try {
    const cwd = process.cwd();
    // In built Next.js apps or edge runtime, fs operations might be restricted.
    // However, this is primarily used in the admin API which runs in the Node.js runtime.
    const tsxPath = path.join(cwd, "src", "components", "templates", key, "page.tsx");
    const jsxPath = path.join(cwd, "src", "components", "templates", key, "page.jsx");
    
    return fs.existsSync(tsxPath) || fs.existsSync(jsxPath);
  } catch (err) {
    // Failsafe (e.g. edge runtime)
    return false;
  }
}

/**
 * Lists all template component folders inside src/components/templates/.
 * Used by seed scripts.
 */
export function listTemplateComponentKeys() {
  try {
    const cwd = process.cwd();
    const templatesDir = path.join(cwd, "src", "components", "templates");
    if (!fs.existsSync(templatesDir)) return [];
    
    return fs.readdirSync(templatesDir).filter((name) => {
      const fullPath = path.join(templatesDir, name);
      return fs.statSync(fullPath).isDirectory() && !name.startsWith(".");
    });
  } catch (err) {
    return [];
  }
}
