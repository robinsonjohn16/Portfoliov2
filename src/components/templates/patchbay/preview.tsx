"use client";

import { PatchbayTemplateView } from "./template";

export default function PatchbayTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <PatchbayTemplateView {...props} />;
}
