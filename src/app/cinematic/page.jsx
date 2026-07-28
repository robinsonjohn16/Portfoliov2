"use client";

import { ReelTemplateView } from "@/components/templates/reel/template";
import { defaultPortfolio } from "@/components/templates/reel/defaultPortfolio";

export default function CinematicPage() {
  return (
    <ReelTemplateView
      portfolio={defaultPortfolio}
      isDarkMode
      previewViewport={null}
    />
  );
}
