"use client";

import { BlueprintTemplateView } from "./template";

export default function BlueprintTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <BlueprintTemplateView {...props} />;
}
