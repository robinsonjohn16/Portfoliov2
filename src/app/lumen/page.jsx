"use client";

import { LumenTemplateView } from "@/components/templates/lumen/template";
import { defaultPortfolio } from "@/components/templates/lumen/defaultPortfolio";

export default function LumenDemoPage() {
  return (
    <LumenTemplateView
      portfolio={defaultPortfolio}
      isDarkMode={true}
      previewViewport={null}
    />
  );
}
