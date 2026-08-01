"use client";

import { TerminalTemplateView } from "./template";

export default function TerminalTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <TerminalTemplateView {...props} />;
}
