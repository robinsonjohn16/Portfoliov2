/**
 * Fetch the full template document for a portfolio in a single DB call.
 * Replaces the old two-step pattern of getTemplateMachineName + Template.findOne({ machineName }).
 * Callers extract machineName via: doc?.machineName?.trim()?.toLowerCase() ?? "elegance"
 */
export async function resolveTemplateDoc(portfolio, Template) {
  const tid = portfolio?.templateId;
  const doc = tid
    ? await Template.findById(tid).lean()
    : await Template.findOne({ machineName: "elegance" }).lean();
  return doc ?? null;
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
  if (!str) return null;
  if (str.length === 24 && /^[a-f0-9]{24}$/i.test(str)) {
    const t = await Template.findById(str).select("_id").lean();
    return t?._id ?? null;
  }
  const t = await Template.findOne({ machineName: str.toLowerCase() }).select("_id").lean();
  return t?._id ?? null;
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
