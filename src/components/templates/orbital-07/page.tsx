import { Orbital07TemplateView } from "./template";

export default function Page(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <Orbital07TemplateView {...props} />;
}
