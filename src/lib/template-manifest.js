import { normalizeTemplateCustomizationFields, normalizeColorPresets, getColorCustomizationKeys } from "@/lib/template-customization";

const FIELD_TYPES = new Set([
  "color",
  "text",
  "url",
  "boolean",
  "number",
  "select",
]);

const DEPRECATED_CUSTOMIZATION_KEYS = new Set([
  "faviconUrl",
  "logoUrl",
  "ogImageUrl",
]);

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Parse AI Studio / manifest JSON (object or string).
 * Accepts full manifest { defaultCustomization, customizationFields, cssVarMap? }
 * or a bare defaultCustomization object.
 */
export function parseTemplateManifestInput(raw) {
  if (raw === undefined || raw === null || raw === "") {
    return { defaultCustomization: {}, customizationFields: [], colorPresets: [], cssVarMap: null };
  }

  let parsed = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { defaultCustomization: {}, customizationFields: [], colorPresets: [], cssVarMap: null };
    }
    parsed = JSON.parse(trimmed);
  }

  if (!isPlainObject(parsed)) {
    throw new Error("Manifest must be a JSON object.");
  }

  if (isPlainObject(parsed.defaultCustomization)) {
    return {
      defaultCustomization: parsed.defaultCustomization,
      customizationFields: Array.isArray(parsed.customizationFields)
        ? parsed.customizationFields
        : [],
      colorPresets: Array.isArray(parsed.colorPresets) ? parsed.colorPresets : [],
      cssVarMap: isPlainObject(parsed.cssVarMap) ? parsed.cssVarMap : null,
    };
  }

  return {
    defaultCustomization: parsed,
    customizationFields: [],
    colorPresets: [],
    cssVarMap: null,
  };
}

function stripDeprecatedCustomizationKeys(defaultCustomization = {}) {
  const next = { ...defaultCustomization };
  for (const key of DEPRECATED_CUSTOMIZATION_KEYS) {
    delete next[key];
  }
  return next;
}

export function validateTemplateManifest({
  defaultCustomization = {},
  customizationFields = [],
  colorPresets = [],
  machineName = "",
} = {}) {
  const errors = [];
  const warnings = [];

  if (!isPlainObject(defaultCustomization)) {
    errors.push("defaultCustomization must be an object.");
    return { ok: false, errors, warnings, normalized: null };
  }

  const cleanedDefaults = stripDeprecatedCustomizationKeys(defaultCustomization);

  for (const key of DEPRECATED_CUSTOMIZATION_KEYS) {
    if (key in defaultCustomization) {
      warnings.push(
        `"${key}" is no longer stored in customization — users upload profile.logo instead (removed from import).`
      );
    }
  }

  const keys = Object.keys(cleanedDefaults);
  if (keys.length < 3) {
    warnings.push("Fewer than 3 customization keys — is this complete?");
  }

  const filteredFields = (Array.isArray(customizationFields) ? customizationFields : []).filter(
    (field) => field?.key && !DEPRECATED_CUSTOMIZATION_KEYS.has(field.key)
  );

  if (!Array.isArray(customizationFields)) {
    errors.push("customizationFields must be an array.");
  } else {
    for (const [index, field] of customizationFields.entries()) {
      if (!field || typeof field !== "object") {
        errors.push(`customizationFields[${index}] must be an object.`);
        continue;
      }
      if (DEPRECATED_CUSTOMIZATION_KEYS.has(field.key)) continue;
      if (!field.key || typeof field.key !== "string") {
        errors.push(`customizationFields[${index}] is missing "key".`);
      }
      if (field.type && !FIELD_TYPES.has(field.type)) {
        errors.push(
          `customizationFields[${index}].type "${field.type}" is invalid.`
        );
      }
      if (
        field.key &&
        cleanedDefaults[field.key] === undefined &&
        field.defaultValue === undefined
      ) {
        warnings.push(
          `Field "${field.key}" has no default in defaultCustomization or defaultValue.`
        );
      }
    }
  }

  const normalizedFields = normalizeTemplateCustomizationFields(
    filteredFields,
    cleanedDefaults,
    { inferMissingFromDefaults: false }
  );

  const normalizedColorPresets = normalizeColorPresets(
    colorPresets,
    normalizedFields,
    cleanedDefaults
  );

  const colorKeys = getColorCustomizationKeys(normalizedFields);
  const rawPresets = Array.isArray(colorPresets) ? colorPresets : [];

  if (colorKeys.length) {
    if (rawPresets.length < 6) {
      warnings.push(
        `Recommend at least 6 colorPresets (found ${rawPresets.length}). Each combo needs ALL color keys: ${colorKeys.join(", ")}`
      );
    }
    for (const [index, preset] of rawPresets.entries()) {
      const label = preset?.name || preset?.id || `preset ${index + 1}`;
      const raw =
        preset?.customization && typeof preset.customization === "object"
          ? preset.customization
          : preset;
      if (!raw || typeof raw !== "object") {
        errors.push(`colorPresets[${index}] must be an object with id, name, customization.`);
        continue;
      }
      for (const key of colorKeys) {
        const val = raw[key];
        if (typeof val !== "string" || !val.trim()) {
          errors.push(`Preset "${label}" missing color key "${key}".`);
        }
      }
      for (const key of Object.keys(raw)) {
        if (!colorKeys.includes(key) && cleanedDefaults[key] !== undefined) {
          errors.push(
            `Preset "${label}" includes non-color key "${key}" — only color keys allowed in customization.`
          );
        }
      }
    }
  }

  if (colorKeys.length && normalizedColorPresets.length === 0 && rawPresets.length > 0) {
    errors.push("colorPresets failed normalization — check each preset has id, name, and all color keys.");
  }

  const fieldKeys = new Set(normalizedFields.map((f) => f.key));
  const alignedDefaults = {};
  for (const key of fieldKeys) {
    if (cleanedDefaults[key] !== undefined) {
      alignedDefaults[key] = cleanedDefaults[key];
    } else {
      const field = normalizedFields.find((item) => item.key === key);
      if (field?.defaultValue !== undefined) {
        alignedDefaults[key] = field.defaultValue;
      }
    }
  }

  for (const key of keys) {
    if (!fieldKeys.has(key)) {
      warnings.push(
        `Key "${key}" is in defaultCustomization but has no customizationFields entry (ignored on save).`
      );
    }
  }

  if (machineName) {
    const mn = String(machineName).trim().toLowerCase();
    if (!/^[a-z][a-z0-9-]*$/.test(mn)) {
      errors.push(
        'machineName must start with a letter and use only lowercase letters, numbers, and hyphens.'
      );
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    normalized: {
      defaultCustomization: alignedDefaults,
      customizationFields: normalizedFields,
      colorPresets: normalizedColorPresets,
    },
  };
}

export function parseAndValidateTemplateManifest(raw, { machineName = "" } = {}) {
  const parsed = parseTemplateManifestInput(raw);
  const result = validateTemplateManifest({
    ...parsed,
    machineName,
  });
  return { ...result, parsed };
}
