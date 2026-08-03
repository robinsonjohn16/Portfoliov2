import ContactClient from "./ContactClient";
import { APP_CONFIG } from "@/lib/config";

const title = `Contact Us`;
const description = `Questions about ${APP_CONFIG.appName} plans, domains, or getting your portfolio live? Get in touch — real humans reply within one business day.`;
const rootHost = APP_CONFIG.mainDomain.split(":")[0];
const canonical = `https://${rootHost}/contact`;

export const metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { type: "website", url: canonical, title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function ContactPage() {
  return <ContactClient />;
}
