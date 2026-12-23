"use client";

import { PalmcourtTemplateView } from "./template";

export default function PalmcourtTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <PalmcourtTemplateView {...props} />;
}
