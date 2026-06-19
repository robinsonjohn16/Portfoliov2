// Static imports — used by server components (e.g. /portfolio/[slug]) for SSR/SEO.
// Do NOT use this in client-only pages; use template-registry-dynamic.js instead.
import EleganceTemplate from "@/components/templates/elegance/page";
import MinimalTemplate from "@/components/templates/minimal/page";
import CareTemplate from "@/components/templates/care/page";
import AuroraTemplate from "@/components/templates/aurora/page";
import AtelierTemplate from "@/components/templates/atelier/page";
import KineticTemplate from "@/components/templates/kinetic/page";

const TEMPLATE_REGISTRY = {
  elegance: EleganceTemplate,
  minimal:  MinimalTemplate,
  care:     CareTemplate,
  aurora:   AuroraTemplate,
  atelier:  AtelierTemplate,
  kinetic:  KineticTemplate,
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
