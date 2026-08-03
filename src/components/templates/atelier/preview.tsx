"use client";

import { AtelierTemplateView } from "./template";

export default function AtelierTemplatePreview(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <AtelierTemplateView {...props} />;
}
