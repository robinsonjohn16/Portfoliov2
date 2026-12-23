"use client";

import { TillrollTemplateView } from "./template";

export default function TillrollTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <TillrollTemplateView {...props} />;
}
