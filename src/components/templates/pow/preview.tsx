"use client";

import { PowTemplateView } from "./template";

export default function PowTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <PowTemplateView {...props} />;
}
