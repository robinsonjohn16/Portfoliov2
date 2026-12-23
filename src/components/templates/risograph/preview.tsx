"use client";

import { RisographTemplateView } from "./template";

export default function RisographTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <RisographTemplateView {...props} />;
}
