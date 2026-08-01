import { VoyageTemplateView } from "./template";

export default function VoyageTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <VoyageTemplateView {...props} />;
}
