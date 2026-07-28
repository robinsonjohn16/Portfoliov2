"use client";

import { ReelTemplateView } from "./template";

export default function ReelTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <ReelTemplateView {...props} />;
}
