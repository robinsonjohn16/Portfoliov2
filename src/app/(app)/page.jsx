import HomePageClient from "@/components/landing/HomePageClient";
import { APP_CONFIG } from "@/lib/config";

const title = `${APP_CONFIG.appName} – Build a Stunning Portfolio in Seconds`;
const description =
  "Turn your resume into a professional portfolio website in minutes. Choose a template, publish on your own domain, and get discovered — no coding required.";
const rootHost = APP_CONFIG.mainDomain.split(":")[0];
const siteUrl = `https://${rootHost}`;

export const metadata = {
  title,
  description,
  alternates: { canonical: siteUrl },
  openGraph: { type: "website", url: siteUrl, title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function HomePage() {
  return <HomePageClient />;
}
