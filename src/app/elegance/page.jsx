"use client";

import { EleganceTemplateView } from "@/components/templates/elegance/template";
import { defaultPortfolio } from "@/components/templates/elegance/defaultPortfolio";

export default function EleganceDemoPage() {
  return (
    <EleganceTemplateView
      portfolio={defaultPortfolio}
      isDarkMode={false}
      previewViewport={null}
    />
  );
}
