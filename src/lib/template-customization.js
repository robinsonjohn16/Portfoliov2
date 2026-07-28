const BUILTIN_LABELS = {
  primaryColor: "Primary Color",
  secondaryColor: "Secondary Color",
  backgroundColor: "Background Color",
  textColor: "Text Color",
  textMutedColor: "Muted Text Color",
  borderRadius: "Corner Radius",
  headingFont: "Heading Font",
  bodyFont: "Body Font",
  fontSize: "Base Font Size",
  lineHeight: "Line Height",
  letterSpacing: "Letter Spacing",
};

function camelToLabel(key = "") {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (letter) => letter.toUpperCase())
    .trim();
}

function inferType(key = "", value = "") {
  const lowerKey = String(key).toLowerCase();
  const stringValue = typeof value === "string" ? value : "";

  if (lowerKey.endsWith("color")) return "color";
  if (lowerKey.includes("image") || lowerKey.includes("logo") || lowerKey.includes("favicon")) return "url";
  if (lowerKey.includes("font")) return "text";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return "number";
  if (/^-?\d+(\.\d+)?(px|rem|em|%)?$/.test(stringValue) && !stringValue.startsWith("#")) {
    return "text";
  }
  return "text";
}

function normalizeOptions(options) {
  if (!Array.isArray(options)) return [];

  return options
    .map((option) => {
      if (option && typeof option === "object") {
        const value = String(option.value ?? "").trim();
        if (!value) return null;
        return {
          value,
          label: String(option.label ?? value).trim() || value,
        };
      }

      const value = String(option ?? "").trim();
      if (!value) return null;
      return { value, label: value };
    })
    .filter(Boolean);
}

function normalizeField(field = {}, fallbackValue) {
  const key = String(field.key ?? "").trim();
  if (!key) return null;

  const defaultValue =
    field.defaultValue !== undefined ? field.defaultValue : fallbackValue;
  const type = field.type || inferType(key, defaultValue);

  return {
    key,
    label: String(field.label || BUILTIN_LABELS[key] || camelToLabel(key)).trim(),
    type,
    description: String(field.description || "").trim(),
    placeholder: String(field.placeholder || "").trim(),
    group: String(field.group || "Theme").trim(),
    defaultValue: defaultValue ?? "",
    options: normalizeOptions(field.options),
    min: field.min,
    max: field.max,
    step: field.step,
  };
}

export function createDefaultCustomizationFields(defaultCustomization = {}) {
  return Object.entries(defaultCustomization).map(([key, value]) =>
    normalizeField({ key }, value)
  );
}

export function getCustomizationFieldKeys(customizationFields = []) {
  return (Array.isArray(customizationFields) ? customizationFields : [])
    .map((field) => (typeof field === "string" ? field : field?.key))
    .filter(Boolean);
}

export function normalizeTemplateCustomizationFields(
  fields = [],
  defaultCustomization = {},
  { inferMissingFromDefaults = true } = {}
) {
  const explicit = Array.isArray(fields) ? fields : [];
  const normalized = explicit
    .map((field) =>
      normalizeField(field, defaultCustomization?.[field?.key])
    )
    .filter(Boolean);

  if (!inferMissingFromDefaults) {
    return normalized;
  }

  const seen = new Set(normalized.map((field) => field.key));
  const missingDefaults = Object.entries(defaultCustomization)
    .filter(([key]) => !seen.has(key))
    .map(([key, value]) => normalizeField({ key }, value))
    .filter(Boolean);

  return [...normalized, ...missingDefaults];
}

/** Keep only keys declared in customizationFields. */
export function pickCustomizationForFields(
  source = {},
  customizationFields = []
) {
  const keys = getCustomizationFieldKeys(customizationFields);
  if (!keys.length) {
    return source && typeof source === "object" ? { ...source } : {};
  }

  const input = source && typeof source === "object" ? source : {};
  const result = {};
  for (const key of keys) {
    if (input[key] !== undefined) {
      result[key] = input[key];
    }
  }
  return result;
}

export function getEffectiveCustomization(
  templateDefaultCustomization = {},
  portfolioCustomization = {},
  customizationFields = []
) {
  const keys = getCustomizationFieldKeys(customizationFields);
  if (!keys.length) {
    return {
      ...templateDefaultCustomization,
      ...(portfolioCustomization && typeof portfolioCustomization === "object"
        ? portfolioCustomization
        : {}),
    };
  }

  const defaults =
    templateDefaultCustomization && typeof templateDefaultCustomization === "object"
      ? templateDefaultCustomization
      : {};
  const overrides =
    portfolioCustomization && typeof portfolioCustomization === "object"
      ? portfolioCustomization
      : {};

  const result = {};
  for (const key of keys) {
    const field = customizationFields.find((item) => item?.key === key);
    if (overrides[key] !== undefined) {
      result[key] = overrides[key];
    } else if (defaults[key] !== undefined) {
      result[key] = defaults[key];
    } else if (field?.defaultValue !== undefined) {
      result[key] = field.defaultValue;
    }
  }
  return result;
}

export function getCustomizationInitialValues(
  defaultCustomization = {},
  overrides = {}
) {
  return {
    ...(defaultCustomization && typeof defaultCustomization === "object"
      ? defaultCustomization
      : {}),
    ...(overrides && typeof overrides === "object" ? overrides : {}),
  };
}

export function getCustomizationOverrides(
  customization = {},
  defaultCustomization = {},
  customizationFields = []
) {
  const current = pickCustomizationForFields(customization, customizationFields);
  const defaults = pickCustomizationForFields(defaultCustomization, customizationFields);
  const keys = getCustomizationFieldKeys(customizationFields);
  const keyList = keys.length
    ? keys
    : [...new Set([...Object.keys(defaults), ...Object.keys(current)])];

  const overrides = {};
  keyList.forEach((key) => {
    if (current[key] !== defaults[key]) {
      overrides[key] = current[key];
    }
  });

  return overrides;
}

export const ELEGANCE_DEFAULT_CUSTOMIZATION = {
  primaryColor: "#d97706",
  secondaryColor: "#b45309",
  backgroundColor: "#faf9f6",
  textColor: "#1c1917",
  textMutedColor: "#78716c",
  borderRadius: "12px",
  headingFont: "",
  bodyFont: "",
  fontSize: "16",
  lineHeight: "1.6",
  letterSpacing: "0",
};

/** Keys with type "color" in customizationFields */
export function getColorCustomizationKeys(customizationFields = []) {
  return (Array.isArray(customizationFields) ? customizationFields : [])
    .filter((f) => f?.key && (f.type === "color" || inferType(f.key, f.defaultValue) === "color"))
    .map((f) => f.key);
}

function slugifyPresetId(value = "") {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Normalize template colorPresets from manifest / admin import.
 * Each preset must include every color key from customizationFields.
 */
export function normalizeColorPresets(
  presets = [],
  customizationFields = [],
  defaultCustomization = {}
) {
  const colorKeys = getColorCustomizationKeys(customizationFields);
  if (!colorKeys.length || !Array.isArray(presets)) return [];

  return presets
    .map((preset, index) => {
      if (!preset || typeof preset !== "object") return null;
      const name = String(preset.name || preset.label || "").trim();
      const id = slugifyPresetId(preset.id || name || `preset-${index + 1}`);
      const raw = preset.customization && typeof preset.customization === "object"
        ? preset.customization
        : preset;

      const customization = {};
      for (const key of colorKeys) {
        const value = raw[key];
        if (typeof value === "string" && value.trim()) {
          customization[key] = value.trim();
        } else if (defaultCustomization[key] !== undefined) {
          customization[key] = defaultCustomization[key];
        }
      }

      if (!name || !Object.keys(customization).length) return null;
      return { id, name, customization };
    })
    .filter(Boolean);
}

function isColorLikeValue(key, value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(trimmed)) return true;
  if (/^rgba?\(/i.test(trimmed) || /^hsla?\(/i.test(trimmed)) return true;
  return inferType(key, trimmed) === "color";
}

/** Build portfolio.customization patch from a preset (color keys only). */
export function buildColorPresetPatch(preset, customizationFields = []) {
  const src =
    preset?.customization && typeof preset.customization === "object"
      ? preset.customization
      : {};

  const fieldKeys = getCustomizationFieldKeys(customizationFields);
  const declaredColorKeys = getColorCustomizationKeys(customizationFields);
  const patch = {};

  const assign = (key, value) => {
    if (value === undefined || value === null || value === "") return;
    patch[key] = typeof value === "string" ? value.trim() : value;
  };

  // 1) Declared color fields from the template
  for (const key of declaredColorKeys) assign(key, src[key]);

  // 2) Any color-like values that match known template field keys
  //    (covers keys like cardBackground that may not be typed as "color")
  for (const key of fieldKeys) {
    if (patch[key] !== undefined) continue;
    if (isColorLikeValue(key, src[key])) assign(key, src[key]);
  }

  // 3) Fallback when fields weren't passed / don't declare colors
  if (!Object.keys(patch).length) {
    for (const [key, value] of Object.entries(src)) {
      if (isColorLikeValue(key, value)) assign(key, value);
    }
  }

  return patch;
}

export const ELEGANCE_COLOR_PRESETS = [
  {
    id: "amber",
    name: "Amber",
    customization: {
      primaryColor: "#d97706",
      secondaryColor: "#b45309",
      backgroundColor: "#faf9f6",
      textColor: "#1c1917",
      textMutedColor: "#78716c",
    },
  },
  {
    id: "violet",
    name: "Violet",
    customization: {
      primaryColor: "#7c3aed",
      secondaryColor: "#6d28d9",
      backgroundColor: "#faf5ff",
      textColor: "#2e1065",
      textMutedColor: "#6b7280",
    },
  },
  {
    id: "blue",
    name: "Blue",
    customization: {
      primaryColor: "#2563eb",
      secondaryColor: "#1d4ed8",
      backgroundColor: "#f8fafc",
      textColor: "#0f172a",
      textMutedColor: "#64748b",
    },
  },
  {
    id: "emerald",
    name: "Emerald",
    customization: {
      primaryColor: "#059669",
      secondaryColor: "#047857",
      backgroundColor: "#f0fdf4",
      textColor: "#064e3b",
      textMutedColor: "#6b7280",
    },
  },
  {
    id: "rose",
    name: "Rose",
    customization: {
      primaryColor: "#e11d48",
      secondaryColor: "#be123c",
      backgroundColor: "#fff1f2",
      textColor: "#1c1917",
      textMutedColor: "#78716c",
    },
  },
  {
    id: "dark",
    name: "Dark",
    customization: {
      primaryColor: "#f8fafc",
      secondaryColor: "#e2e8f0",
      backgroundColor: "#0f172a",
      textColor: "#f8fafc",
      textMutedColor: "#94a3b8",
    },
  },
];

export const ELEGANCE_CUSTOMIZATION_FIELDS = normalizeTemplateCustomizationFields(
  [
    { key: "primaryColor", type: "color", group: "Brand" },
    { key: "secondaryColor", type: "color", group: "Brand" },
    { key: "backgroundColor", type: "color", group: "Surface" },
    { key: "textColor", type: "color", group: "Surface" },
    { key: "textMutedColor", type: "color", group: "Surface" },
    {
      key: "borderRadius",
      type: "select",
      group: "Layout",
      options: ["12px", "18px", "24px", "32px", "40px"],
    },
    { key: "headingFont", type: "text", group: "Typography", placeholder: "e.g. Space Grotesk" },
    { key: "bodyFont", type: "text", group: "Typography", placeholder: "e.g. Inter" },
    { key: "fontSize", type: "text", group: "Typography", placeholder: "e.g. 16px" },
    { key: "lineHeight", type: "text", group: "Typography", placeholder: "e.g. 1.6" },
    { key: "letterSpacing", type: "text", group: "Typography", placeholder: "e.g. 0" },
  ],
  ELEGANCE_DEFAULT_CUSTOMIZATION
);
