import { WriterTemplateView } from "./template";

export default function WriterTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <WriterTemplateView {...props} />;
}
