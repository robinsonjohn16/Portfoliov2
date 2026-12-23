"use client";

import { StickerbombTemplateView } from "./template";

export default function StickerbombTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <StickerbombTemplateView {...props} />;
}
