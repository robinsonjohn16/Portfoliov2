"use client";

import { Orbital07TemplateView } from "@/components/templates/orbital-07/template";
import { defaultPortfolio } from "@/components/templates/orbital-07/defaultPortfolio";

export default function Orbital07DemoPage() {
  return (
    <Orbital07TemplateView
      portfolio={defaultPortfolio}
      isDarkMode
      previewViewport={null}
    />
  );
}
