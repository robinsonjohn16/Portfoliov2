"use client";

import { VinylTemplateView } from "./template";

export default function VinylTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <VinylTemplateView {...props} />;
}
