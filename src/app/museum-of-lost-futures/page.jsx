"use client";

import { MuseumOfLostFuturesTemplateView } from "@/components/templates/museum-of-lost-futures/template";
import { defaultPortfolio } from "@/components/templates/museum-of-lost-futures/defaultPortfolio";

export default function MuseumOfLostFuturesDemoPage() {
  return (
    <MuseumOfLostFuturesTemplateView
      portfolio={defaultPortfolio}
      isDarkMode
      previewViewport={null}
    />
  );
}
