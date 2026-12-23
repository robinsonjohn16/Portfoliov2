"use client";

import { HornokpleaseTemplateView } from "./template";

export default function HornokpleaseTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <HornokpleaseTemplateView {...props} />;
}
