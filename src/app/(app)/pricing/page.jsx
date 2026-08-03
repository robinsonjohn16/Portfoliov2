import PricingClient from "./PricingClient";
import { APP_CONFIG } from "@/lib/config";

const title = `Pricing – Simple Plans for Every Portfolio`;
const description = `Compare ${APP_CONFIG.appName} plans. Get a custom domain, analytics, and unlimited projects. Cancel anytime, 30-day money back.`;
const rootHost = APP_CONFIG.mainDomain.split(":")[0];
const canonical = `https://${rootHost}/pricing`;

export const metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { type: "website", url: canonical, title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function PricingPage() {
  return <PricingClient />;
}
