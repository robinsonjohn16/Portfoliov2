"use client";

import { MonolithTemplateView } from "./template";

export default function MonolithTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <MonolithTemplateView {...props} />;
}
