"use client";

import { ElasticTemplateView } from "./template";

export default function ElasticTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <ElasticTemplateView {...props} />;
}
