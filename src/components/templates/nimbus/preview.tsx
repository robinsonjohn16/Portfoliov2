"use client";

import { NimbusTemplateView } from "./template";

export default function NimbusTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <NimbusTemplateView {...props} />;
}
