"use client";

import { NeshTemplateView } from "./template";

export default function NeshTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <NeshTemplateView {...props} />;
}
