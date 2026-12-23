"use client";

import { ArcadeTemplateView } from "./template";

export default function ArcadeTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <ArcadeTemplateView {...props} />;
}
