import { MuseumOfLostFuturesTemplateView } from "./template";

export default function Page(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <MuseumOfLostFuturesTemplateView {...props} />;
}
