"use client";

import { BlueplateTemplateView } from "./template";

export default function BlueplateTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <BlueplateTemplateView {...props} />;
}
