"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronDown,
  CreditCard,
  FileUp,
  Globe2,
  Headphones,
  Image as ImageIcon,
  LayoutTemplate,
  Lock,
  Mail,
  PencilLine,
  RefreshCw,
  Smile,
  Sparkles,
  UserPlus,
  XCircle,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

const CATEGORIES = [
  { id: "general", label: "General" },
  { id: "pricing", label: "Pricing" },
  { id: "editor", label: "Editor" },
  { id: "publishing", label: "Publishing" },
];

const ITEMS = [
  {
    id: "trial",
    category: "general",
    Icon: Smile,
    q: "Is there a free trial available?",
    a: (
      <>
        Yes — you can import a PDF and preview a full portfolio with no card required.
        Want a walkthrough first?{" "}
        <Link href="/contact">Book a call here</Link>.
      </>
    ),
  },
  {
    id: "coding",
    category: "general",
    Icon: Sparkles,
    q: "Do I need coding experience?",
    a: `No. ${APP_CONFIG.appName} is fully no-code — from first draft through publish.`,
  },
  {
    id: "privacy",
    category: "general",
    Icon: Lock,
    q: "Who can see my uploaded file?",
    a: "Only you. Uploads stay private until you choose to publish.",
  },
  {
    id: "images",
    category: "general",
    Icon: ImageIcon,
    q: "Will my images stay high quality?",
    a: "Yes. Images are imported cleanly and served at the right size for each device.",
  },
  {
    id: "change-plan",
    category: "pricing",
    Icon: RefreshCw,
    q: "Can I change my plan later?",
    a: "Anytime. Upgrade, downgrade, or cancel from billing — changes apply on your next cycle.",
  },
  {
    id: "cancel",
    category: "pricing",
    Icon: XCircle,
    q: "What is your cancellation policy?",
    a: "Cancel anytime. Pro includes a 30-day money-back guarantee if you’re not satisfied.",
  },
  {
    id: "billing",
    category: "pricing",
    Icon: CreditCard,
    q: "How does billing work?",
    a: "Monthly or yearly. Yearly saves up to 30%. Invoices are emailed after each charge.",
  },
  {
    id: "invoice",
    category: "pricing",
    Icon: UserPlus,
    q: "Can other info be added to an invoice?",
    a: "Yes — add company name, VAT/GST, and billing address from your account settings before checkout.",
  },
  {
    id: "edit",
    category: "editor",
    Icon: PencilLine,
    q: "Can I edit the generated content?",
    a: "Everything is editable. Update copy, switch templates, and remove any sections you don’t need.",
  },
  {
    id: "templates",
    category: "editor",
    Icon: LayoutTemplate,
    q: "Can I switch templates later?",
    a: "Yes. Your content carries over when you change compositions from the dashboard.",
  },
  {
    id: "email",
    category: "editor",
    Icon: Mail,
    q: "How do I change my account email?",
    a: "Open Profile in the dashboard, update your email, and confirm via the verification link we send.",
  },
  {
    id: "import",
    category: "editor",
    Icon: FileUp,
    q: "What files can I import?",
    a: "Résumés and project decks as PDF work best. You can also paste a short bio and build from there.",
  },
  {
    id: "support",
    category: "publishing",
    Icon: Headphones,
    q: "How does support work?",
    a: (
      <>
        Email us anytime — we usually reply within one business day.{" "}
        <Link href="/contact">Contact the team</Link>.
      </>
    ),
  },
  {
    id: "tutorials",
    category: "publishing",
    Icon: BookOpen,
    q: "Do you provide tutorials?",
    a: "Yes — short guides cover import, editing, domains, and publishing. Start from the dashboard overview.",
  },
  {
    id: "domain",
    category: "publishing",
    Icon: Globe2,
    q: "Can I use a custom domain?",
    a: "Pro and Studio plans support custom domains. Point your DNS, then connect it from Domains in the dashboard.",
  },
];

export default function FaqSection() {
  const [category, setCategory] = useState("general");
  const [openId, setOpenId] = useState("trial");

  const visible = ITEMS.filter((item) => item.category === category);

  return (
    <section className="faq" id="faq">
      <header className="faq-head" data-reveal>
        <h2 className="faq-title">Frequently asked questions</h2>
        <p className="faq-lede">
          These are the most commonly asked questions about {APP_CONFIG.appName.replace(/\.io$/i, "")}.
          Can&apos;t find what you&apos;re looking for?{" "}
          <Link href="/contact">Chat to our friendly team!</Link>
        </p>
      </header>

      <div className="faq-tabs" role="tablist" aria-label="FAQ categories" data-reveal>
        {CATEGORIES.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={category === tab.id}
            className={`faq-tab${category === tab.id ? " is-active" : ""}`}
            onClick={() => {
              setCategory(tab.id);
              const first = ITEMS.find((i) => i.category === tab.id);
              setOpenId(first?.id ?? null);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="faq-list" data-reveal>
        {visible.map(({ id, Icon, q, a }) => {
          const open = openId === id;
          return (
            <div key={id} className={`faq-item${open ? " is-open" : ""}`}>
              <button
                type="button"
                className="faq-q"
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : id)}
              >
                <span className="faq-ico" aria-hidden="true">
                  <Icon size={18} strokeWidth={1.75} />
                </span>
                <span className="faq-q-text">{q}</span>
                <ChevronDown
                  className="faq-chevron"
                  size={18}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
              <div className="faq-body" hidden={!open}>
                <p>{a}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
