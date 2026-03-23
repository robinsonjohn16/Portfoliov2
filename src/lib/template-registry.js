import EleganceTemplate from "@/components/templates/elegance/page";
import MinimalTemplate from "@/components/templates/minimal/page";
import CareTemplate from "@/components/templates/care/page";

export const TEMPLATE_REGISTRY = {
  elegance: EleganceTemplate,
  minimal: MinimalTemplate,
  care: CareTemplate,
};


export function getTemplateComponent(machineName) {
  if (!machineName || typeof machineName !== "string") return null;
  const key = machineName.trim().toLowerCase();
  return TEMPLATE_REGISTRY[key] || null;
}


export function getEffectiveCustomization(
  templateDefaultCustomization = {},
  portfolioCustomization = {}
) {
  return {
    ...templateDefaultCustomization,
    ...(portfolioCustomization && typeof portfolioCustomization === "object"
      ? portfolioCustomization
      : {}),
  };
}
