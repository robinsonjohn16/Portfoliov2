"use client";

import { VoyageTemplateView } from "./template";

export default function VoyageTemplatePreview(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <VoyageTemplateView {...props} />;
}
