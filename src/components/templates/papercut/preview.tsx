"use client";

import { PapercutTemplateView } from "./template";

export default function PapercutTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <PapercutTemplateView {...props} />;
}
