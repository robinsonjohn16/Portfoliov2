"use client";

import { MatineeTemplateView } from "./template";

export default function MatineeTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <MatineeTemplateView {...props} />;
}
