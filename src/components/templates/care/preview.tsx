"use client";
import { CareTemplateView } from "./template";

export default function CareTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <CareTemplateView {...props} />;
}
