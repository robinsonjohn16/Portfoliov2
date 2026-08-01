"use client";

import { TerminalTemplateView } from "@/components/templates/terminal/template";
import { defaultPortfolio } from "@/components/templates/terminal/defaultPortfolio";

export default function TerminalDemoPage() {
  return (
    <TerminalTemplateView
      portfolio={defaultPortfolio}
      isDarkMode={true}
      previewViewport={null}
    />
  );
}
