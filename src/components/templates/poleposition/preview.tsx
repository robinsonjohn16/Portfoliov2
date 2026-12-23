"use client";

import { PolepositionTemplateView } from "./template";

export default function PolepositionTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <PolepositionTemplateView {...props} />;
}
