'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Check,
  Zap,
  Crown,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const FALLBACK_PACKAGES = [
  {
    _id: "free",
    name: "Free",
    machineName: "free",
    tagline: "Get started in seconds",
    description: "Perfect for trying FolioCraft and sharing your work with a single portfolio.",
    priceMonthly: 0,
    priceYearly: 0,
    features: [
      "1 portfolio",
      "FolioCraft subdomain (you.foliocraft.com)",
      "All core templates",
      "AI-powered generation from resume",
      "Basic customization",
      "Community support",
    ],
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
    features: [
      "Unlimited portfolios",
      "Unlimited custom domains",
      "Premium templates",
      "Advanced AI customization",
      "HD image exports",
      "Priority support 24/7",
    ],
    isHighlighted: true,
    badge: "Most popular",
    order: 1,
    ctaText: "Start Pro",
    ctaHref: "/dashboard",
  },
];

function PlanIcon({ machineName }) {
  return machineName === "pro" ? <Crown className="w-6 h-6" /> : <Zap className="w-6 h-6" />;
}

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-white dark:bg-stone-950 transition-colors min-h-[80vh]">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-1/4 w-[600px] h-[600px] bg-indigo-100/50 dark:bg-indigo-900/20 rounded-full blur-3xl opacity-60" />
        <div className="absolute top-40 right-1/4 w-[500px] h-[500px] bg-blue-100/40 dark:bg-blue-900/10 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-stone-100/80 dark:bg-stone-900/20 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 md:px-8 py-16 md:py-24 relative z-10">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-400 text-sm font-medium mb-8 transition-colors">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            Simple, transparent pricing
          </div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-stone-900 dark:text-stone-50 mb-4 transition-colors">
            Plans that scale with you
          </h1>
          <p className="text-lg text-stone-500 dark:text-stone-400 font-light transition-colors">
            Start free. Upgrade when you need custom domains and premium features.
          </p>

          {/* Billing toggle */}
          <div className="mt-10 inline-flex items-center gap-3 p-1.5 rounded-2xl bg-stone-100 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 transition-colors">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                billingCycle === "monthly"
                  ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-50 shadow-sm"
                  : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("yearly")}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                billingCycle === "yearly"
                  ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-50 shadow-sm"
                  : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              Yearly
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                Save 17%
              </span>
            </button>
          </div>
        </motion.section>

        {/* Plan cards — from pricing collection */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
          </div>
        ) : (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto"
          >
            {sortedPackages.map((plan, i) => {
              const price =
                billingCycle === "yearly" ? plan.priceYearly : plan.priceMonthly;
              const isFree = price === 0;

              return (
                <motion.article
                  key={plan._id || plan.machineName}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.15 + i * 0.1 }}
                  className={`relative rounded-3xl border-2 overflow-hidden transition-all duration-300 ${
                    plan.isHighlighted
                      ? "border-indigo-500 dark:border-indigo-500 bg-white dark:bg-stone-950 shadow-xl shadow-indigo-500/10 dark:shadow-indigo-500/5"
                      : "border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-950/80 backdrop-blur-sm hover:border-stone-300 dark:hover:border-stone-700"
                  }`}
                >
                  {plan.badge && (
                    <div className="absolute top-0 right-0 z-10">
                      <div className="bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-bl-xl flex items-center gap-1.5">
                        {plan.badge}
                      </div>
                    </div>
                  )}

                  <div className="p-8 md:p-10">
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                          plan.isHighlighted
                            ? "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400"
                            : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400"
                        }`}
                      >
                        <PlanIcon machineName={plan.machineName} />
                      </div>
                      <div>
                        <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-50 tracking-tight">
                          {plan.name}
                        </h2>
                        {plan.tagline && (
                          <p className="text-sm text-stone-500 dark:text-stone-400 font-medium">
                            {plan.tagline}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mb-6">
                      <span className="font-display text-4xl md:text-5xl font-bold text-stone-900 dark:text-stone-50 tracking-tight">
                        {isFree ? "$0" : `$${price}`}
                      </span>
                      {!isFree && (
                        <span className="text-stone-500 dark:text-stone-400 font-medium ml-1">
                          /{billingCycle === "yearly" ? "year" : "month"}
                        </span>
                      )}
                    </div>

                    {plan.description && (
                      <p className="text-stone-600 dark:text-stone-400 font-medium leading-relaxed mb-8">
                        {plan.description}
                      </p>
                    )}

                    <ul className="space-y-4 mb-10">
                      {(plan.features || []).map((feature, j) => (
                        <li
                          key={j}
                          className="flex items-center gap-3 text-sm font-medium text-stone-700 dark:text-stone-300"
                        >
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                              plan.isHighlighted
                                ? "bg-indigo-500 text-white"
                                : "bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-400"
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <Link href={plan.ctaHref || "/"}>
                      <Button
                        className={`w-full h-12 rounded-xl font-semibold text-base transition-all ${
                          plan.isHighlighted
                            ? "bg-indigo-600 hover:bg-indigo-500 text-white border-0 shadow-lg shadow-indigo-500/25"
                            : "bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-stone-200 border-0"
                        }`}
                      >
                        {plan.ctaText || "Get started"}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </motion.section>
        )}

        {/* FAQ / Help */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-20 text-center"
        >
          <div className="inline-flex items-center gap-2 text-stone-500 dark:text-stone-400 text-sm font-medium">
            <HelpCircle className="w-4 h-4" />
            Questions? Check our FAQ or contact support.
          </div>
        </motion.section>
      </div>
    </div>
  );
}
