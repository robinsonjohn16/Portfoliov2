"use client";

import { TransitTemplateView } from "./template";

export default function TransitTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <TransitTemplateView {...props} />;
}
