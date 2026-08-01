"use client";

import { NimbusTemplateView } from "@/components/templates/nimbus/template";
import { defaultPortfolio } from "@/components/templates/nimbus/defaultPortfolio";

export default function NimbusDemoPage() {
  return (
    <NimbusTemplateView
      portfolio={defaultPortfolio}
      isDarkMode={false}
      previewViewport={null}
    />
  );
}
