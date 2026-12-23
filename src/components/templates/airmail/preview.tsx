"use client";

import { AirmailTemplateView } from "./template";

export default function AirmailTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <AirmailTemplateView {...props} />;
}
