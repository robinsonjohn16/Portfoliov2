/**
 * Single place that decides what a "Download CV" link points at. All 10
 * portfolio templates read `profile.resumeUrl` — this keeps it in sync with
 * `resume.mode` without ever persisting the derived value back to the DB.
 * @param {object} portfolio
 * @returns {string}
 */
export function resolveResumeUrl(portfolio) {
  const resume = portfolio?.resume || {};
  if (resume.mode === "upload") return resume.uploadUrl || "";
  if (resume.mode === "generated") return resume.pdfUrl || "/resume";
  return portfolio?.profile?.resumeUrl || "";
}
