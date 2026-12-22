"use client";

import { ClockmakersParadoxTemplateView } from "@/components/templates/clockmakers-paradox/template";
import { defaultPortfolio } from "@/components/templates/clockmakers-paradox/defaultPortfolio";

export default function ClockmakersParadoxDemoPage() {
  return (
    <ClockmakersParadoxTemplateView
      portfolio={defaultPortfolio}
      isDarkMode
      previewViewport={null}
    />
  );
}
