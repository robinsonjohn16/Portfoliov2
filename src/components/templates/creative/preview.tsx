"use client";

import { CreativeTemplateView } from "./template";

export default function CreativeTemplatePreview(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <CreativeTemplateView {...props} />;
}
