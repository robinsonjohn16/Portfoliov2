import LegalDoc from "@/components/landing/LegalDoc";
import { APP_CONFIG } from "@/lib/config";

const brand = APP_CONFIG.appName.replace(/\.io$/i, "");
const domain = APP_CONFIG.brandDomain;

const canonical = `https://${APP_CONFIG.mainDomain.split(":")[0]}/terms`;

export const metadata = {
  title: `Terms of Service · ${brand}`,
  description: `Terms of Service for ${brand} — the portfolio builder at ${domain}.`,
  alternates: { canonical },
  openGraph: { type: "website", url: canonical, title: `Terms of Service · ${brand}` },
};

const SECTIONS = [
  {
    id: "agreement",
    title: "Agreement",
    paragraphs: [
      `These Terms of Service (“Terms”) govern your access to and use of ${brand} (the “Service”), including our website, builder, dashboard, and published portfolios on ${domain} and related subdomains.`,
      "By creating an account, uploading content, or publishing a portfolio, you agree to these Terms. If you do not agree, do not use the Service.",
    ],
  },
  {
    id: "service",
    title: "The Service",
    paragraphs: [
      `${brand} helps you turn résumés, project decks, and written bios into editable portfolio websites. Features may include file import, AI-assisted drafting, templates, analytics, custom domains, and publishing to a ${domain} subdomain.`,
      "We may change, improve, or discontinue parts of the Service. We will try to give reasonable notice when a change materially reduces core functionality for paying customers.",
    ],
  },
  {
    id: "accounts",
    title: "Accounts",
    paragraphs: [
      "You must provide accurate account information and keep your credentials secure. You are responsible for activity under your account.",
      "One published portfolio per free or standard account may apply as described in-product. You must be at least 16 years old (or the age of digital consent in your country) to use the Service.",
    ],
  },
  {
    id: "content",
    title: "Your content",
    paragraphs: [
      "You retain ownership of the content you upload or create (text, images, files, and portfolio data). You grant us a limited license to host, process, display, and transmit that content solely to operate and improve the Service.",
      "You represent that you have the rights to use the content you upload, and that it does not violate law or third-party rights.",
    ],
    list: [
      "Do not upload malware, illegal content, or material you do not have rights to use.",
      "Do not use the Service to spam, harass, or mislead others.",
      "Do not attempt to break, scrape, or overload our systems.",
    ],
  },
  {
    id: "subdomains",
    title: "Subdomains and URLs",
    paragraphs: [
      `When you publish, you may claim a subdomain such as your-name.${domain}, subject to availability and our naming rules. Reserved or abusive names may be rejected or reclaimed.`,
      "Subdomains are licensed for use with the Service; they are not sold to you. If your account is closed or a portfolio is deleted, the subdomain may become available to others.",
    ],
  },
  {
    id: "billing",
    title: "Plans and billing",
    paragraphs: [
      "Some features require a paid plan. Prices, trial length, and included features are shown at checkout or on the pricing page and may change over time.",
      "Unless stated otherwise, subscriptions renew until canceled. Fees are generally non-refundable except where required by law or stated in a specific offer.",
    ],
  },
  {
    id: "availability",
    title: "Availability and disclaimers",
    paragraphs: [
      "We aim for reliable uptime but do not guarantee uninterrupted or error-free Service. The Service is provided “as is” to the fullest extent permitted by law.",
      `To the maximum extent permitted by law, ${brand} is not liable for indirect, incidental, or consequential damages, or for loss of data, profits, or goodwill arising from your use of the Service.`,
    ],
  },
  {
    id: "termination",
    title: "Suspension and termination",
    paragraphs: [
      "We may suspend or terminate access if you violate these Terms, create legal risk, or misuse the Service. You may stop using the Service and delete your portfolio or account at any time from the dashboard where available.",
      "Provisions that by nature should survive (including ownership, disclaimers, and liability limits) will survive termination.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these Terms",
    paragraphs: [
      "We may update these Terms. The “Last updated” date at the top will change when we do. Continued use after changes become effective means you accept the updated Terms.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    paragraphs: [
      `Questions about these Terms? Reach us via the Contact page or email hello@${domain.includes("localhost") ? "portfolify.app" : domain.replace(/^www\./, "")}.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDoc
      title="Terms of Service"
      lede={`The rules for using ${brand} to build and publish your portfolio.`}
      updated="July 27, 2026"
      currentPath="/terms"
      sections={SECTIONS}
    />
  );
}
