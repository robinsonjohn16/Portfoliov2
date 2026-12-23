import { Suspense } from "react";
import DemoClient from "./DemoClient";
import { APP_CONFIG } from "@/lib/config";
import { TEMPLATES } from "@/lib/templates";

const title = `All ${TEMPLATES.length} portfolio templates, live`;
const description = `Open every ${APP_CONFIG.appName} template on one page. Switch between them, check the phone view, then pick yours.`;
const canonical = `https://${APP_CONFIG.mainDomain.split(":")[0]}/demo`;

export const metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { type: "website", url: canonical, title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function DemoPage() {
  return (
    <Suspense>
      <DemoClient />
    </Suspense>
  );
}
