import {
  normalizeTemplateCustomizationFields,
  normalizeColorPresets,
} from "@/lib/template-customization";

export function toMachineName(value = "") {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export { normalizeColorPresets };

export function normalizeCustomization(value) {
  if (!value) return {};
  if (typeof value === "object" && !Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? parsed
        : {};
    } catch {
      return {};
    }
  }
  return {};
}

export function normalizeCustomizationFields(value, defaultCustomization = {}) {
  const options = { inferMissingFromDefaults: false };
  if (!value) return normalizeTemplateCustomizationFields([], defaultCustomization, options);
  if (Array.isArray(value)) {
    return normalizeTemplateCustomizationFields(value, defaultCustomization, options);
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return normalizeTemplateCustomizationFields(parsed, defaultCustomization, options);
    } catch {
      return normalizeTemplateCustomizationFields([], defaultCustomization, options);
    }
  }
  return normalizeTemplateCustomizationFields([], defaultCustomization, options);
}
