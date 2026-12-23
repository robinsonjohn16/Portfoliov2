"use client";

import { SummitTemplateView } from "./template";

export default function SummitTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <SummitTemplateView {...props} />;
}
