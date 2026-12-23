"use client";

import { LongduskTemplateView } from "./template";

export default function LongduskTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <LongduskTemplateView {...props} />;
}
