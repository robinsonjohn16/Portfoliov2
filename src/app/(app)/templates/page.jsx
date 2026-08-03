import TemplatesClient from "./TemplatesClient";
import { APP_CONFIG } from "@/lib/config";
import { TEMPLATES } from "@/lib/templates";

const title = `Portfolio Templates – ${TEMPLATES.length} Free Designs`;
const description = `Browse ${TEMPLATES.length} fully customizable portfolio templates on ${APP_CONFIG.appName}. Pick a layout, make it yours, and publish in minutes.`;
const rootHost = APP_CONFIG.mainDomain.split(":")[0];
const canonical = `https://${rootHost}/templates`;

export const metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { type: "website", url: canonical, title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function TemplatesPage() {
  return <TemplatesClient />;
}
