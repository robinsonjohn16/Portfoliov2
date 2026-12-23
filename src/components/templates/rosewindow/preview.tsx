"use client";

import { RosewindowTemplateView } from "./template";

export default function RosewindowTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <RosewindowTemplateView {...props} />;
}
