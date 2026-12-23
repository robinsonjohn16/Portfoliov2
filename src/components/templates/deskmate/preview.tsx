"use client";

import { DeskmateTemplateView } from "./template";

export default function DeskmateTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <DeskmateTemplateView {...props} />;
}
