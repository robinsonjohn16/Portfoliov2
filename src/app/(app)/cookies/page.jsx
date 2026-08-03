import LegalDoc from "@/components/landing/LegalDoc";
import { APP_CONFIG } from "@/lib/config";

const brand = APP_CONFIG.appName.replace(/\.io$/i, "");

const canonical = `https://${APP_CONFIG.mainDomain.split(":")[0]}/cookies`;

export const metadata = {
  title: `Cookie Policy · ${brand}`,
  description: `How ${brand} uses cookies and similar technologies.`,
  alternates: { canonical },
  openGraph: { type: "website", url: canonical, title: `Cookie Policy · ${brand}` },
};

const SECTIONS = [
  {
    id: "what",
    title: "What are cookies?",
    paragraphs: [
      "Cookies are small text files stored on your device. Similar technologies include local storage and pixels. This policy explains how we use them on the Service.",
    ],
  },
  {
    id: "how",
    title: "How we use cookies",
    paragraphs: ["We use cookies and similar tech to:"],
    list: [
      "Keep you signed in and secure your session",
      "Remember preferences such as theme",
      "Understand basic product usage so we can improve the Service",
      "Measure traffic on published portfolios when analytics are enabled",
    ],
  },
  {
    id: "types",
    title: "Types we use",
    paragraphs: [],
    list: [
      "Essential — required for login, security, and core features. The Service may not work without these.",
      "Preferences — remember settings like light/dark theme.",
      "Analytics — help us understand feature usage in aggregate. We avoid selling this data.",
    ],
  },
  {
    id: "control",
    title: "Your choices",
    paragraphs: [
      "You can control cookies through your browser settings. Blocking essential cookies may prevent sign-in or publishing.",
      "Where a consent banner or preference center is available, you can update non-essential choices there.",
    ],
  },
  {
    id: "third",
    title: "Third parties",
    paragraphs: [
      "Some processors (for example authentication or analytics providers) may set their own cookies when you use those features. Their policies apply to that processing.",
    ],
  },
  {
    id: "updates",
    title: "Updates",
    paragraphs: [
      "We may update this Cookie Policy when our practices change. Check the “Last updated” date at the top of this page.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    paragraphs: [
      "Questions about cookies? Reach us through the Contact page.",
    ],
  },
];

export default function CookiesPage() {
  return (
    <LegalDoc
      title="Cookie Policy"
      lede={`How ${brand} uses cookies and similar technologies on the site and app.`}
      updated="July 27, 2026"
      currentPath="/cookies"
      sections={SECTIONS}
    />
  );
}
