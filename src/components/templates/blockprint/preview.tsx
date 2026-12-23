"use client";

import { BlockprintTemplateView } from "./template";

export default function BlockprintTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <BlockprintTemplateView {...props} />;
}
