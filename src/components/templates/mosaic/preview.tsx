"use client";

import { MosaicTemplateView } from "./template";

export default function MosaicTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <MosaicTemplateView {...props} />;
}
