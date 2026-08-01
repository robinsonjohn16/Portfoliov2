"use client";
import { LumenTemplateView } from "./template";

export default function LumenTemplatePreview(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <LumenTemplateView {...props} />;
}
