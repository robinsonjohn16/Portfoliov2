"use client";

import { ArcanaTemplateView } from "./template";

export default function ArcanaTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <ArcanaTemplateView {...props} />;
}
