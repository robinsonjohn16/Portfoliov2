'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Check, BadgeDollarSign, ArrowRight, Zap, ShieldCheck } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { Button } from "@/components/ui/Button";

const FALLBACK_PACKAGES = [
  {
    _id: "free",
    name: "Free",
    machineName: "free",
    tagline: "Get started in seconds",
    description: "Perfect for trying FolioCraft with a single portfolio.",
    priceMonthly: 0,
    priceYearly: 0,
    features: ["1 portfolio", "FolioCraft subdomain", "Core templates", "AI generation", "Community support"],
    isHighlighted: false,
    badge: "",
    order: 0,
    ctaText: "Get started free",
    ctaHref: "/",
  },
  {
    _id: "pro",
    name: "Pro",
    machineName: "pro",
    tagline: "For serious professionals",
    description: "Unlock custom domains, premium templates, and priority support.",
    priceMonthly: 9,
    priceYearly: 90,
    features: ["Unlimited portfolios", "Unlimited custom domains", "Premium templates", "Advanced AI", "HD exports", "Priority support 24/7"],
    isHighlighted: true,
    badge: "Best Value",
    order: 1,
    ctaText: "Start Pro",
    ctaHref: "/dashboard",
  },
];

export default function DashboardPricingPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [billingCycle, setBillingCycle] = useState("monthly");

  useEffect(() => {
    async function fetchPricing() {
      try {
        const res = await fetch("/api/pricing");
        const data = await res.json().catch(() => ({}));
        if (res.ok && Array.isArray(data.packages) && data.packages.length > 0) {
          setPackages(data.packages);
        } else {
          setPackages(FALLBACK_PACKAGES);
        }
      } catch (_) {
        setPackages(FALLBACK_PACKAGES);
      } finally {
        setLoading(false);
      }
    }
    fetchPricing();
  }, []);

  const sortedPackages = [...packages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  if (loading) {
    return <LoadingPage message="Loading plans…" />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full max-w-5xl mx-auto px-4 py-8 md:py-12"
    >
      <div className="grid md:grid-cols-2 gap-10 lg:gap-16 xl:gap-24 items-center">
        {/* Left: context + visual (like payments) */}
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 bg-accent-muted text-accent px-4 py-2 rounded-full text-sm font-semibold border border-accent/20">
            <BadgeDollarSign className="w-4 h-4" />
            Plans & packages
          </div>
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-ink">
            Choose your plan
          </h1>
          <p className="text-lg text-muted font-light max-w-md">
            Pick the plan that fits your needs. Upgrade or downgrade anytime from your dashboard.
          </p>
          <div className="relative rounded-2xl overflow-hidden border border-border bg-subtle aspect-video max-w-md flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-t from-ink/5 to-transparent" />
            <div className="relative z-10 flex flex-col items-center gap-3 text-center p-8">
              <div className="w-16 h-16 rounded-2xl bg-accent-muted border border-accent/20 flex items-center justify-center">
                <Zap className="w-8 h-8 text-accent" />
              </div>
              <p className="font-medium text-ink">Plans that scale with you</p>
              <p className="text-sm text-muted">Free to start. Pro when you need more.</p>
            </div>
          </div>
        </div>

        {/* Right: single card with plan options (like payments) */}
        <div className="bg-surface rounded-3xl p-6 md:p-8 lg:p-10 border border-border shadow-xl shadow-ink/5">
          <h2 className="text-xl md:text-2xl font-semibold text-ink mb-6">Billing</h2>

          <div className="flex items-center gap-3 mb-6">
            <div className="inline-flex p-1 rounded-xl bg-subtle border border-border">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  billingCycle === "monthly"
                    ? "bg-surface text-ink shadow-sm border border-border"
                    : "text-muted hover:text-ink"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("yearly")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                  billingCycle === "yearly"
                    ? "bg-surface text-ink shadow-sm border border-border"
                    : "text-muted hover:text-ink"
                }`}
              >
                Yearly
                <span className="px-1.5 py-0.5 rounded bg-success/15 text-success text-[10px] font-bold uppercase">
                  Save 17%
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            {sortedPackages.map((pkg) => {
              const price = billingCycle === "yearly" ? pkg.priceYearly : pkg.priceMonthly;
              const isFree = price === 0;
              return (
                <div
                  key={pkg._id || pkg.machineName}
                  className={`relative flex flex-col p-5 md:p-6 rounded-2xl cursor-default transition-colors ${
                    pkg.isHighlighted
                      ? "border-2 border-accent bg-accent-muted/30"
                      : "border border-border bg-subtle/50 hover:border-muted/50"
                  }`}
                >
                  {pkg.badge && (
                    <div className="absolute -top-2.5 right-5 bg-ink text-paper text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                      {pkg.badge}
                    </div>
                  )}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 ${
                        pkg.isHighlighted ? "border-accent bg-surface" : "border-border bg-surface"
                      }`} />
                      <span className="font-semibold text-ink">{pkg.name}</span>
                    </div>
                    <span className="text-xl font-bold text-ink">
                      {isFree ? "$0" : `$${price}`}
                      {!isFree && (
                        <span className="text-sm font-normal text-muted ml-0.5">
                          /{billingCycle === "yearly" ? "yr" : "mo"}
                        </span>
                      )}
                    </span>
                  </div>
                  <p className="text-sm text-muted ml-8 mb-4">{pkg.description || pkg.tagline}</p>
                  <Link href={pkg.ctaHref || "/"} className="ml-8">
                    <Button
                      className={`h-10 rounded-xl text-sm font-semibold ${
                        pkg.isHighlighted
                          ? "bg-accent hover:bg-accent-hover text-white border-0"
                          : "bg-ink text-paper hover:opacity-90 border-0"
                      }`}
                    >
                      {pkg.ctaText}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>

          <div className="space-y-4 mb-8">
            <h3 className="text-sm font-medium text-ink">What&apos;s included:</h3>
            <ul className="space-y-3">
              {[
                "Fully customizable layout & colors",
                "Remove FolioCraft branding (Pro)",
                "Custom domain connection (Pro)",
                "Priority support (Pro)",
              ].map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted">
                  <Check className="w-5 h-5 text-success shrink-0 mt-0.5" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-muted pt-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Secure payment powered by Stripe
          </div>
        </div>
      </div>
    </motion.div>
  );
}
