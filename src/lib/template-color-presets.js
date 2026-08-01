import {
  normalizeColorPresets,
  ELEGANCE_COLOR_PRESETS,
} from "@/lib/template-customization";
import { TEMPLATE_COLOR_PRESETS as WRITER_COLOR_PRESETS } from "@/components/templates/writer/manifest";
import { TEMPLATE_COLOR_PRESETS as CREATIVE_COLOR_PRESETS } from "@/components/templates/creative/manifest";
import { TEMPLATE_COLOR_PRESETS as CARE_COLOR_PRESETS } from "@/components/templates/care/manifest";
import { TEMPLATE_COLOR_PRESETS as TERMINAL_COLOR_PRESETS } from "@/components/templates/terminal/manifest";

const CODE_FALLBACKS = {
  elegance: ELEGANCE_COLOR_PRESETS,
  writer: WRITER_COLOR_PRESETS,
  creative: CREATIVE_COLOR_PRESETS,
  care: CARE_COLOR_PRESETS,
  terminal: TERMINAL_COLOR_PRESETS,
};

/** Presets for editor UI — DB first, then code fallback per machineName. */
export function resolveTemplateColorPresets(templateDoc) {
  const fields = templateDoc?.customizationFields ?? [];
  const defaults = templateDoc?.defaultCustomization ?? {};
  const fromDb = normalizeColorPresets(
    templateDoc?.colorPresets ?? [],
    fields,
    defaults
  );
  if (fromDb.length) return fromDb;

  const machineName = templateDoc?.machineName?.trim()?.toLowerCase() ?? "";
  const fallback = CODE_FALLBACKS[machineName];
  if (fallback) {
    return normalizeColorPresets(fallback, fields, defaults);
  }
  return [];
}
