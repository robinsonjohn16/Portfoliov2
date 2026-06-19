// Dynamic (lazy) imports — used by client-only pages (builder, edit).
// Each template is a separate JS chunk, loaded only when first selected.
// This keeps the builder bundle small and avoids pulling Three.js (Nebula)
// into the initial page load.
import dynamic from "next/dynamic";

const LoadingPreview = () => (
  <div className="w-full h-full min-h-[400px] flex items-center justify-center bg-stone-50 dark:bg-stone-900">
    <div className="w-6 h-6 rounded-full border-2 border-stone-300 border-t-stone-600 animate-spin" />
  </div>
);

const TEMPLATE_REGISTRY_DYNAMIC = {
  elegance: dynamic(() => import("@/components/templates/elegance/page"), { ssr: false, loading: LoadingPreview }),
  minimal:  dynamic(() => import("@/components/templates/minimal/page"),  { ssr: false, loading: LoadingPreview }),
  care:     dynamic(() => import("@/components/templates/care/page"),     { ssr: false, loading: LoadingPreview }),
  aurora:   dynamic(() => import("@/components/templates/aurora/page"),   { ssr: false, loading: LoadingPreview }),
  noir:     dynamic(() => import("@/components/templates/noir/page"),     { ssr: false, loading: LoadingPreview }),
  atelier:  dynamic(() => import("@/components/templates/atelier/page"),  { ssr: false, loading: LoadingPreview }),
  kinetic:  dynamic(() => import("@/components/templates/kinetic/page"),  { ssr: false, loading: LoadingPreview }),
};

export function getTemplateComponent(machineName) {
  if (!machineName || typeof machineName !== "string") return null;
  const key = machineName.trim().toLowerCase();
  return TEMPLATE_REGISTRY_DYNAMIC[key] || null;
}
