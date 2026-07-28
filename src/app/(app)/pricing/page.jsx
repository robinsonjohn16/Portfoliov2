"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  CreditCard,
  Globe2,
  Lock,
  Palette,
  Search,
  Shield,
  Smartphone,
  Zap,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Preview everything with no card required.",
    Icon: CreditCard,
    priceMonthly: 8,
    priceYearly: 6,
    features: [
      "Custom domain",
      "Basic analytics",
      "All templates",
      "Up to 5 projects",
      "Email support",
    ],
    cta: "Get started",
    href: "/#hero-cta",
    featured: false,
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For freelancers ready to ship a live site.",
    Icon: Globe2,
    priceMonthly: 13,
    priceYearly: 9,
    features: [
      "Everything in Starter",
      "Advanced analytics",
      "Unlimited projects",
      "Priority support",
      "Custom code",
      "Password protection",
    ],
    cta: "Publish my site",
    href: "/dashboard/pricing",
    featured: true,
  },
  {
    id: "business",
    name: "Studio",
    tagline: "For shops juggling client sites together.",
    Icon: Briefcase,
    priceMonthly: 22,
    priceYearly: 16,
    features: [
      "Everything in Pro",
      "Team members",
      "White-label portfolio",
      "Client collaborations",
      "Advanced integrations",
    ],
    cta: "Talk to us",
    href: "/contact",
    featured: false,
  },
];

const FEATURES = [
  { icon: Zap, label: "Lightning fast", desc: "Your portfolio loads instantly, everywhere." },
  { icon: Search, label: "SEO ready", desc: "Rank higher and get discovered." },
  { icon: Smartphone, label: "Mobile perfect", desc: "Looks sharp on every device." },
  { icon: Palette, label: "Beautiful templates", desc: "Compositions that make you stand out." },
];

export default function PricingPage() {
  const [cycle, setCycle] = useState("yearly");

  return (
    <>
      <header className="mk-hero">
        <span className="mono-label accent">
          <Shield size={13} strokeWidth={2.25} aria-hidden="true" />
          Simple pricing · cancel anytime
        </span>
        <h1 className="section-title">The portfolio that opens doors</h1>
        <p className="mk-hero-lede">
          Create a stunning portfolio, get your own domain, and stand out in front of the right opportunities.
        </p>
        <div className="mk-hero-meta">
          <span className="mk-chip">
            <Shield size={14} strokeWidth={2.25} aria-hidden="true" />
            30-day money back
          </span>
          <span className="mk-chip">
            <Lock size={14} strokeWidth={2.25} aria-hidden="true" />
            Secure payments
          </span>
        </div>
      </header>

      <div className="mk-cycle-wrap">
        <div className="mk-cycle" role="group" aria-label="Billing cycle">
          <button
            type="button"
            className={cycle === "monthly" ? "is-on" : undefined}
            onClick={() => setCycle("monthly")}
          >
            Monthly
          </button>
          <button
            type="button"
            className={cycle === "yearly" ? "is-on" : undefined}
            onClick={() => setCycle("yearly")}
          >
            Yearly
          </button>
          {cycle === "yearly" ? <span className="mk-cycle-save">Save up to 30%</span> : null}
        </div>
      </div>

      <div className="mk-wrap">
        <div className="aw-pricing-grid">
          {PLANS.map((plan) => (
            <article
              key={plan.id}
              className={`aw-price${plan.featured ? " is-featured" : ""}`}
            >
              {plan.featured ? (
                <span className="aw-price-badge">
                  <Zap size={12} strokeWidth={2.5} aria-hidden="true" />
                  Most popular
                </span>
              ) : null}
              <div className="aw-price-ico" aria-hidden="true">
                <plan.Icon size={18} strokeWidth={2} />
              </div>
              <div className="aw-price-top">
                <span className="aw-price-name">{plan.name}</span>
                <div className="aw-price-amount">
                  ${cycle === "yearly" ? plan.priceYearly : plan.priceMonthly}
                  <em>/mo</em>
                </div>
                <p className="aw-price-desc">{plan.tagline}</p>
              </div>
              <ul className="aw-price-list">
                {plan.features.map((f) => (
                  <li key={f}>
                    <Check size={16} strokeWidth={2.25} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={`btn ${plan.featured ? "btn-primary" : "btn-ghost"} aw-price-cta`}
              >
                {plan.cta}
                {plan.featured ? (
                  <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
                ) : (
                  <ArrowRight size={15} strokeWidth={2.25} aria-hidden="true" />
                )}
              </Link>
            </article>
          ))}
        </div>

        <p className="aw-pricing-foot" style={{ marginTop: 28 }}>
          <Lock size={13} strokeWidth={2.25} aria-hidden="true" />
          SSL, editable sections, and mobile-ready hosting on every {APP_CONFIG.appName} plan.
        </p>

        <div className="mk-feat-grid">
          {FEATURES.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="mk-feat">
              <div className="mk-feat-ico" aria-hidden="true">
                <Icon size={18} strokeWidth={2} />
              </div>
              <h3>{label}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>

        <div className="mk-cta">
          <div className="cta-panel">
            <div className="cta-copy">
              <span className="cta-kicker">
                <Zap size={13} strokeWidth={2.25} aria-hidden="true" />
                Free to preview
              </span>
              <h2>Ready when you are</h2>
              <p>Upload a PDF and see your site before you pay anything.</p>
            </div>
            <div className="cta-actions">
              <Link href="/#hero-cta" className="btn btn-primary">
                Start free
                <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
