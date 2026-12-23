"use client";

import { HerbariumTemplateView } from "./template";

export default function HerbariumTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <HerbariumTemplateView {...props} />;
}
