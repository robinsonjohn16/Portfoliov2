"use client";

import { TheLastTrainTemplateView } from "@/components/templates/the-last-train/template";
import { defaultPortfolio } from "@/components/templates/the-last-train/defaultPortfolio";

export default function TheLastTrainDemoPage() {
  return (
    <TheLastTrainTemplateView
      portfolio={defaultPortfolio}
      isDarkMode
      previewViewport={null}
    />
  );
}
