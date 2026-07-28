"use client";

import { NimbusTemplateView } from "@/components/templates/nimbus/template";
import { defaultPortfolio } from "@/components/templates/nimbus/defaultPortfolio";

export default function AuraReplicaPage() {
  return (
    <NimbusTemplateView
      portfolio={defaultPortfolio}
      isDarkMode={false}
      previewViewport={null}
    />
  );
}
