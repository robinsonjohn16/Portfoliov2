/**
 * Frontend validation helpers — mirror required fields in portfolio.schemas.js.
 * Returns { fieldName: "error message" } or {} if valid.
 */

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

export function validateExperience(item) {
  const errors = {};
  if (!item.role?.trim()) errors.role = "Role / Title is required";
  if (!item.company?.trim()) errors.company = "Company is required";
  return errors;
}

export function validateEducation(item) {
  const errors = {};
  if (!item.institution?.trim()) errors.institution = "Institution is required";
  return errors;
}

export function validateProject(item) {
  const errors = {};
  if (!item.title?.trim()) errors.title = "Project title is required";
  return errors;
}

export function validateSkill(item) {
  const errors = {};
  if (!item.name?.trim()) errors.name = "Skill name is required";
  return errors;
}

export function validateCertification(item) {
  const errors = {};
  if (!item.title?.trim()) errors.title = "Title is required";
  return errors;
}

export function validateAchievement(item) {
  const errors = {};
  if (!item.title?.trim()) errors.title = "Title is required";
  return errors;
}

export function validateTestimonial(item) {
  const errors = {};
  if (!item.name?.trim()) errors.name = "Name is required";
  if (!item.message?.trim()) errors.message = "Message is required";
  return errors;
}

export function validatePublication(item) {
  const errors = {};
  if (!item.title?.trim()) errors.title = "Title is required";
  return errors;
}

export function validateService(item) {
  const errors = {};
  if (!item.title?.trim()) errors.title = "Title is required";
  return errors;
}

/** Returns the first error message from a list of per-item error maps, or null. */
export function firstArrayError(errors) {
  for (const e of errors) {
    const first = Object.values(e)[0];
    if (first) return first;
  }
  return null;
}

/** Maps a section key to its validator function. */
export const SECTION_VALIDATORS = {
  experience: validateExperience,
  education: validateEducation,
  projects: validateProject,
  skills: validateSkill,
  certifications: validateCertification,
  achievements: validateAchievement,
  testimonials: validateTestimonial,
  publications: validatePublication,
  services: validateService,
};
