"use client";

import { MatchboxTemplateView } from "./template";

export default function MatchboxTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <MatchboxTemplateView {...props} />;
}
