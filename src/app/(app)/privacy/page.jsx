import LegalDoc from "@/components/landing/LegalDoc";
import { APP_CONFIG } from "@/lib/config";

const brand = APP_CONFIG.appName.replace(/\.io$/i, "");
const domain = APP_CONFIG.brandDomain;
const supportEmail = domain.includes("localhost")
  ? "hello@portfolify.app"
  : `hello@${domain.replace(/^www\./, "")}`;

const canonical = `https://${APP_CONFIG.mainDomain.split(":")[0]}/privacy`;

export const metadata = {
  title: `Privacy Policy · ${brand}`,
  description: `How ${brand} collects, uses, and protects your personal information.`,
  alternates: { canonical },
  openGraph: { type: "website", url: canonical, title: `Privacy Policy · ${brand}` },
};

const SECTIONS = [
  {
    id: "overview",
    title: "Overview",
    paragraphs: [
      `This Privacy Policy explains how ${brand} (“we”, “us”) collects, uses, and shares information when you use our website, builder, dashboard, and published portfolios.`,
      "We designed the product so uploads stay private until you choose to publish. This policy describes that practice and related data handling in plain language.",
    ],
  },
  {
    id: "collect",
    title: "Information we collect",
    paragraphs: [
      "We collect information you provide directly and some data generated through use of the Service.",
    ],
    list: [
      "Account details — name, email, password (hashed), and sign-in provider data if you use Google.",
      "Portfolio content — résumés, bios, images, project text, and settings you upload or enter.",
      "Publishing data — subdomain choices, custom domain records, and publish status.",
      "Usage data — approximate device/browser info, pages viewed in the app, and basic analytics events for your published site if enabled.",
      "Billing data — plan status and payment references handled by our payment processor (we do not store full card numbers).",
    ],
  },
  {
    id: "use",
    title: "How we use information",
    paragraphs: ["We use information to:"],
    list: [
      "Provide, secure, and improve the Service",
      "Parse uploads and generate editable portfolio drafts",
      "Publish and serve your portfolio when you choose to go live",
      "Send transactional email (verification, security, billing)",
      "Prevent abuse and enforce our Terms",
      "Understand product usage in aggregate so we can improve features",
    ],
    note: "We do not sell your personal information.",
  },
  {
    id: "publish",
    title: "Private until publish",
    paragraphs: [
      "Draft portfolios and uploaded files are treated as private account content until you publish. After publishing, the public pages you choose to show (and assets on those pages) become accessible on your subdomain or custom domain.",
      "You control what appears on your live site. Deleting your portfolio removes it from public view (subject to normal caching delays). Soft-deleted sites can be restored by support if needed.",
    ],
  },
  {
    id: "sharing",
    title: "Sharing",
    paragraphs: [
      "We share information only as needed to run the Service:",
    ],
    list: [
      "Infrastructure providers (hosting, storage, email delivery)",
      "Payment processors for subscriptions",
      "Analytics tools for product and (if enabled) portfolio traffic insights",
      "Authorities when required by law or to protect rights and safety",
    ],
    note: "Processors act on our instructions and must protect data appropriately.",
  },
  {
    id: "retention",
    title: "Retention",
    paragraphs: [
      "We keep account and portfolio data while your account is active and for a reasonable period afterward if needed for backups, disputes, or legal obligations. You may delete portfolios or request account deletion through the product or by contacting us.",
    ],
  },
  {
    id: "security",
    title: "Security",
    paragraphs: [
      "We use industry-standard measures such as encryption in transit, access controls, and hashed passwords. No method of transmission or storage is completely secure; please use a strong unique password and protect your sign-in methods.",
    ],
  },
  {
    id: "rights",
    title: "Your rights",
    paragraphs: [
      "Depending on where you live, you may have rights to access, correct, export, or delete personal data, or to object to certain processing. Contact us to make a request. We may need to verify your identity before responding.",
    ],
  },
  {
    id: "international",
    title: "International transfers",
    paragraphs: [
      "We may process data in countries other than your own. Where required, we use appropriate safeguards for cross-border transfers.",
    ],
  },
  {
    id: "children",
    title: "Children",
    paragraphs: [
      "The Service is not directed to children under 16. If you believe we have collected data from a child, contact us and we will take appropriate steps.",
    ],
  },
  {
    id: "changes",
    title: "Changes",
    paragraphs: [
      "We may update this Privacy Policy. The “Last updated” date will change when we do. Material changes may also be communicated in-product or by email when appropriate.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    paragraphs: [
      `Privacy questions: ${supportEmail} or use our Contact page.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="Privacy Policy"
      lede={`How ${brand} handles your account, uploads, and published portfolio data.`}
      updated="July 27, 2026"
      currentPath="/privacy"
      sections={SECTIONS}
    />
  );
}
