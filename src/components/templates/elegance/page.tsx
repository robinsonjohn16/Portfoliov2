import { EleganceTemplateView } from "./template";

export default function EleganceTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <EleganceTemplateView {...props} />;
}
