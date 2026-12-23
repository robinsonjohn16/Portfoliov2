"use client";

import { ChronographTemplateView } from "./template";

export default function ChronographTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <ChronographTemplateView {...props} />;
}
