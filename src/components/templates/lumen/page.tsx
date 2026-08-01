import { LumenTemplateView } from "./template";

export default function LumenTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <LumenTemplateView {...props} />;
}
