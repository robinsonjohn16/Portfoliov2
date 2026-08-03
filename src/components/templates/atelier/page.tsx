import { AtelierTemplateView } from "./template";

export default function AtelierTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <AtelierTemplateView {...props} />;
}
