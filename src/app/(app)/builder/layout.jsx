import { APP_CONFIG } from "@/lib/config";

const rootHost = APP_CONFIG.mainDomain.split(":")[0];
const canonical = `https://${rootHost}/builder`;
const title = `Build Your Portfolio – ${APP_CONFIG.appName}`;
const description = "Upload your resume or enter your details manually and preview your portfolio live before you publish.";

export const metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { type: "website", url: canonical, title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function BuilderLayout({ children }) {
  return children;
}
