"use client";

import { DeparturesTemplateView } from "./template";

export default function DeparturesTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <DeparturesTemplateView {...props} />;
}
