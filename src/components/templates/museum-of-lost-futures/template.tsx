// @ts-nocheck
"use client";

import dynamic from "next/dynamic";
import {
  TEMPLATE_DEFAULT_CUSTOMIZATION,
  TEMPLATE_CUSTOMIZATION_FIELDS,
  TEMPLATE_COLOR_PRESETS,
} from "./manifest";

export {
  TEMPLATE_DEFAULT_CUSTOMIZATION,
  TEMPLATE_CUSTOMIZATION_FIELDS,
  TEMPLATE_COLOR_PRESETS,
};

const Experience = dynamic(() => import("@/components/museum-of-lost-futures/MuseumExperience"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        minHeight: "100dvh",
        background: "#080604",
        color: "#f0d8a8",
        display: "grid",
        placeItems: "center",
        fontFamily: "Georgia, 'Times New Roman', serif",
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        fontSize: 12,
      }}
    >
      Loading experience
    </div>
  ),
});

export function MuseumOfLostFuturesTemplateView({
  portfolio,
  customization,
  isDarkMode = true,
  previewViewport = null,
}: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  void customization;
  void isDarkMode;
  void previewViewport;
  return <Experience portfolio={portfolio} />;
}
