"use client";

import { PaintchipTemplateView } from "./template";

export default function PaintchipTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <PaintchipTemplateView {...props} />;
}
