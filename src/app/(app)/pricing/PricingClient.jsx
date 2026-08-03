"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Lock,
  Palette,
  Search,
  Shield,
  Smartphone,
  Sparkles,
  Zap,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import {
  PLAN_NAME,
  PERIODS,
  PERIOD_LABELS,
  PLAN_PRICES,
  PLAN_FEATURES,
  PERIOD_PERKS,
  formatAmount,
  perMonthPrice,
  periodSavingsPercent,
} from "@/lib/plans";

const FEATURES = [
  { icon: Zap, label: "Lightning fast", desc: "Your portfolio loads instantly, everywhere." },
  { icon: Search, label: "SEO ready", desc: "Rank higher and get discovered." },
  { icon: Smartphone, label: "Mobile perfect", desc: "Looks sharp on every device." },
  { icon: Palette, label: "Beautiful templates", desc: "Compositions that make you stand out." },
];

export default function PricingClient() {
  return (
    <>
      <header className="mk-hero">
        <span className="mono-label accent">
          <Shield size={13} strokeWidth={2.25} aria-hidden="true" />
          One plan · cancel anytime
        </span>
        <h1 className="section-title">The portfolio that opens doors</h1>
        <p className="mk-hero-lede">
          {PLAN_NAME} unlocks everything — custom domain, unlimited AI, full analytics. The only
          choice is how long you commit: longer periods cost less per month.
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

      <div className="mk-wrap">
        <div className="aw-pricing-grid is-periods">
          {PERIODS.map((period) => {
            const featured = period === "12m";
            const savings = periodSavingsPercent(period);
            const perks = PERIOD_PERKS[period] ?? [];
            return (
              <article key={period} className={`aw-price${featured ? " is-featured" : ""}`}>
                {featured ? (
                  <span className="aw-price-badge">
                    <Zap size={12} strokeWidth={2.5} aria-hidden="true" />
                    Best value
                  </span>
                ) : savings > 0 ? (
                  <span className="aw-price-badge">Save {savings}%</span>
                ) : null}
                <div className="aw-price-top">
                  <span className="aw-price-name">{PERIOD_LABELS[period]}</span>
                  <div className="aw-price-amount">
                    {formatAmount(PLAN_PRICES[period], "INR", { decimals: 0 })}
                    <em>total</em>
                  </div>
                  <p className="aw-price-desc">
                    {formatAmount(perMonthPrice(period), "INR", { decimals: 2 })}/mo
                  </p>
                </div>
                <ul className="aw-price-list">
                  {PLAN_FEATURES.map((f) => (
                    <li key={f}>
                      <Check size={16} strokeWidth={2.25} aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                  {perks.map((f) => (
                    <li key={f}>
                      <Sparkles size={16} strokeWidth={2.25} aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/dashboard/pricing"
                  className={`btn ${featured ? "btn-primary" : "btn-ghost"} aw-price-cta`}
                >
                  Subscribe
                  {featured ? (
                    <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
                  ) : (
                    <ArrowRight size={15} strokeWidth={2.25} aria-hidden="true" />
                  )}
                </Link>
              </article>
            );
          })}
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
