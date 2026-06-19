'use client';

import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import {
  Check, ShieldCheck, Monitor, Clock4, RefreshCw,
  ArrowRight, Crown, Loader2, Zap,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";

// ─── Razorpay checkout hook ───────────────────────────────────────────────────

function useRazorpay() {
  const loadScript = useCallback(() => {
    return new Promise((resolve) => {
      if (document.getElementById("razorpay-script")) { resolve(true); return; }
      const s = document.createElement("script");
      s.id  = "razorpay-script";
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload  = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }, []);

  const openCheckout = useCallback(async ({ planId, billing, userName, userEmail, onSuccess, onError }) => {
    const loaded = await loadScript();
    if (!loaded) { onError?.("Could not load Razorpay. Check your connection."); return; }

    const subRes = await fetch("/api/payments/razorpay/create-subscription", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ planId, billing }),
    });
    const subData = await subRes.json();

    if (subRes.ok && subData.subscriptionId) {
      const options = {
        key:             process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        subscription_id: subData.subscriptionId,
        name:            "Portfolify",
        description:     `${planId} plan — ${billing}`,
        prefill:         { name: userName, email: userEmail },
        theme:           { color: "#7c3aed" },
        handler: async (response) => {
          const verify = await fetch("/api/payments/razorpay/verify", {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({
              razorpay_payment_id:      response.razorpay_payment_id,
              razorpay_order_id:        response.razorpay_order_id ?? "",
              razorpay_signature:       response.razorpay_signature,
              razorpay_subscription_id: response.razorpay_subscription_id,
              planId,
              billing,
            }),
          });
          const result = await verify.json();
          if (verify.ok) onSuccess?.(result);
          else onError?.(result.error || "Subscription activation failed");
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => onError?.(resp.error?.description || "Payment failed"));
      rzp.open();
      return;
    }

    const orderRes = await fetch("/api/payments/razorpay/create-order", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ planId, billing }),
    });
    const order = await orderRes.json();
    if (!orderRes.ok) { onError?.(order.error || "Failed to create order"); return; }

    const options = {
      key:         process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount:      order.amount,
      currency:    order.currency,
      name:        "Portfolify",
      description: `${planId} plan — ${billing}`,
      order_id:    order.orderId,
      prefill:     { name: userName, email: userEmail },
      theme:       { color: "#7c3aed" },
      handler: async (response) => {
        const verify = await fetch("/api/payments/razorpay/verify", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ ...response, planId, billing }),
        });
        const result = await verify.json();
        if (verify.ok) onSuccess?.(result);
        else onError?.(result.error || "Payment verification failed");
      },
    };
    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", (resp) => onError?.(resp.error?.description || "Payment failed"));
    rzp.open();
  }, [loadScript]);

  return { openCheckout };
}

// ─── Static data ──────────────────────────────────────────────────────────────

const FALLBACK_PACKAGES = [
  {
    _id: "free", name: "Free", machineName: "free",
    tagline: "Perfect for getting started",
    priceMonthly: 0, priceYearly: 0,
    originalMonthly: null, savePercent: null,
    isHighlighted: false, badge: null, order: 0,
    features: ["1 Portfolio", "5 Templates", "Basic Customization", "500 MB Storage", "Community Support"],
    ctaText: "Get Started",
  },
  {
    _id: "starter", name: "Starter", machineName: "starter",
    tagline: "For personal branding",
    priceMonthly: 8, priceYearly: 6,
    originalMonthly: 10, savePercent: 20,
    isHighlighted: false, badge: null, order: 1,
    features: ["1 Portfolio", "Unlimited Templates", "Custom Domain", "5 GB Storage", "Email Support", "Basic Analytics"],
    ctaText: "Get Starter",
  },
  {
    _id: "pro", name: "Pro", machineName: "pro",
    tagline: "For serious professionals",
    priceMonthly: 16, priceYearly: 13,
    originalMonthly: 20, savePercent: 20,
    isHighlighted: true, badge: "Most Popular", order: 2,
    features: ["1 Portfolio", "Everything in Starter", "Advanced Customization", "50 GB Storage", "Advanced Analytics", "Priority Support", "Remove Branding"],
    ctaText: "Get Pro",
  },
  {
    _id: "business", name: "Business", machineName: "business",
    tagline: "For teams & businesses",
    priceMonthly: 29, priceYearly: 20,
    originalMonthly: 42, savePercent: 30,
    isHighlighted: false, badge: null, order: 3,
    features: ["5 Portfolios", "Everything in Pro", "Team Collaboration", "200 GB Storage", "White-label Options", "Dedicated Support", "Custom Integrations"],
    ctaText: "Get Business",
  },
];

const PERKS = [
  { icon: ShieldCheck, label: "SSL Certificate",  sub: "Fully secured & HTTPS" },
  { icon: Monitor,     label: "Responsive Design", sub: "Looks great on all screens" },
  { icon: Clock4,      label: "99.9% Uptime",      sub: "Always online, always fast" },
  { icon: RefreshCw,   label: "Free Updates",      sub: "New features every week" },
];

// ─── Plan card ────────────────────────────────────────────────────────────────

function PlanCard({ pkg, index, billing, isCurrent, onUpgrade, upgrading }) {
  const price  = billing === "yearly" ? (pkg.priceYearly ?? pkg.priceMonthly) : pkg.priceMonthly;
  const isFree = !price || price === 0;
  const isHot  = pkg.isHighlighted;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col rounded-2xl transition-all duration-300 ${
        isHot
          ? "bg-gradient-to-b from-violet-500 via-violet-600 to-violet-800 shadow-2xl shadow-violet-500/30 dark:shadow-violet-900/50 ring-1 ring-violet-400/50 -mt-4"
          : "bg-white dark:bg-[#0f0d1f] border border-slate-200 dark:border-white/[0.07] hover:border-violet-400/60 dark:hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-500/10 dark:hover:shadow-violet-900/30 hover:-translate-y-1"
      }`}
    >
      {/* Floating popular badge */}
      {pkg.badge && (
        <div className="absolute -top-4 inset-x-0 flex justify-center pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-white text-[11px] font-bold tracking-wide shadow-lg shadow-amber-500/35 border border-amber-300/50">
            <Crown className="w-3 h-3 fill-white" />
            {pkg.badge}
          </span>
        </div>
      )}

      <div className={`p-6 flex flex-col flex-1 ${pkg.badge ? "pt-7" : ""}`}>

        {/* Plan name + current badge */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-1">
            <p className={`font-bold text-[17px] ${isHot ? "text-white" : "text-slate-900 dark:text-white"}`}>
              {pkg.name}
            </p>
            {isCurrent && (
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                isHot
                  ? "bg-white/20 text-white"
                  : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20"
              }`}>
                Current
              </span>
            )}
          </div>
          <p className={`text-[12px] ${isHot ? "text-violet-200" : "text-slate-500 dark:text-slate-400"}`}>
            {pkg.tagline}
          </p>
        </div>

        {/* Price block */}
        <div className="mb-5">
          <div className="flex items-end gap-1 mb-1">
            <span className={`text-[46px] font-black leading-none tracking-tight tabular-nums ${isHot ? "text-white" : "text-slate-900 dark:text-white"}`}>
              ${price}
            </span>
            {!isFree && (
              <span className={`text-[13px] mb-2 font-medium ${isHot ? "text-violet-200" : "text-slate-400 dark:text-slate-500"}`}>
                /mo
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 h-5">
            {!isFree && billing === "yearly" && pkg.originalMonthly && (
              <>
                <span className={`text-[12px] line-through ${isHot ? "text-violet-300" : "text-slate-400 dark:text-slate-500"}`}>
                  ${pkg.originalMonthly}/mo
                </span>
                {pkg.savePercent && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    isHot
                      ? "bg-white/15 text-emerald-300"
                      : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-500/20"
                  }`}>
                    Save {pkg.savePercent}%
                  </span>
                )}
              </>
            )}
            {(isFree || billing === "monthly") && (
              <span className={`text-[12px] ${isHot ? "text-violet-200/70" : "text-slate-400 dark:text-slate-500"}`}>
                {isFree ? "Free forever" : "Billed monthly"}
              </span>
            )}
            {!isFree && billing === "yearly" && !pkg.originalMonthly && (
              <span className={`text-[12px] ${isHot ? "text-violet-200/70" : "text-slate-400 dark:text-slate-500"}`}>
                Billed yearly
              </span>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className={`border-t mb-5 ${isHot ? "border-white/[0.15]" : "border-slate-100 dark:border-white/[0.06]"}`} />

        {/* Features */}
        <ul className="space-y-3 flex-1 mb-6">
          {(pkg.features || []).map((feat, idx) => (
            <li key={idx} className={`flex items-center gap-2.5 text-[13px] ${isHot ? "text-violet-100" : "text-slate-600 dark:text-slate-300"}`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                isHot ? "bg-white/20" : "bg-violet-50 dark:bg-violet-500/15 border border-violet-100/80 dark:border-violet-500/20"
              }`}>
                <Check className={`w-3 h-3 stroke-[2.5] ${isHot ? "text-white" : "text-violet-600 dark:text-violet-400"}`} />
              </div>
              {feat}
            </li>
          ))}
        </ul>

        {/* CTA button — always at bottom */}
        {isCurrent ? (
          <div className={`flex items-center justify-center w-full h-11 rounded-2xl text-[13px] font-semibold cursor-default ${
            isHot
              ? "bg-white/10 text-white/70 border border-white/20"
              : "bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-400 dark:text-slate-500"
          }`}>
            ✓ Current Plan
          </div>
        ) : isFree ? (
          <div className={`flex items-center justify-center w-full h-11 rounded-2xl text-[13px] font-semibold cursor-default border ${
            isHot
              ? "bg-white/10 text-white/70 border-white/20"
              : "border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400"
          }`}>
            Free — no payment needed
          </div>
        ) : (
          <button
            type="button"
            disabled={upgrading}
            onClick={() => onUpgrade?.(pkg.machineName, billing)}
            className={`group w-full h-11 rounded-2xl text-[13px] font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${
              isHot
                ? "bg-white hover:bg-violet-50 text-violet-700 shadow-xl shadow-black/25"
                : "bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-500/25 hover:shadow-lg hover:shadow-violet-500/35"
            }`}
          >
            {upgrading ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Processing…</>
            ) : (
              <>{pkg.ctaText || "Get Started"} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" /></>
            )}
          </button>
        )}
      </div>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPricingPage() {
  const { packageInfo, refreshUser } = useDashboard();
  const { openCheckout }  = useRazorpay();
  const [packages, setPackages]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [billing, setBilling]     = useState("yearly");
  const [upgrading, setUpgrading] = useState(false);
  const [toast, setToast]         = useState(null);

  const currentPlan = packageInfo?.machineName ?? "free";

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 5000);
  }, []);

  const handleUpgrade = useCallback(async (planId, billingCycle) => {
    setUpgrading(true);
    try {
      await openCheckout({
        planId,
        billing:   billingCycle,
        userName:  undefined,
        userEmail: undefined,
        onSuccess: () => {
          showToast("Payment successful! Your plan has been upgraded.", "success");
          refreshUser?.();
        },
        onError: (msg) => {
          showToast(msg || "Payment failed. Please try again.", "error");
        },
      });
    } finally {
      setUpgrading(false);
    }
  }, [openCheckout, showToast, refreshUser]);

  useEffect(() => {
    async function load() {
      try {
        const res  = await fetch("/api/pricing");
        const data = await res.json().catch(() => ({}));
        if (res.ok && Array.isArray(data.packages) && data.packages.length >= 2) {
          setPackages(data.packages);
        } else {
          setPackages(FALLBACK_PACKAGES);
        }
      } catch {
        setPackages(FALLBACK_PACKAGES);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingPage message="Loading plans…" />;

  const sorted = [...packages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="pb-12 w-full max-w-[1280px]">

      {/* ── Header ── */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-white/[0.03] overflow-hidden mb-8">
        <div className="px-7 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6">

          {/* Left: text */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 mb-2">Pricing</p>
            <h1 className="text-[24px] font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
              Simple, honest pricing
            </h1>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">
              Start free. Upgrade when you&apos;re ready. No hidden fees.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-[12px] text-slate-400 dark:text-slate-500">Current plan</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-700 dark:text-blue-400 text-[11px] font-bold capitalize">
                {currentPlan}
              </span>
            </div>
          </div>

          {/* Right: billing toggle */}
          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Billing cycle</p>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.08]">
              {[
                { id: "monthly", label: "Monthly", badge: null },
                { id: "yearly",  label: "Yearly",  badge: "Save 30%" },
              ].map(({ id, label, badge }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setBilling(id)}
                  className={`relative inline-flex items-center gap-2 px-5 py-2 rounded-lg text-[13px] font-semibold transition-all duration-200 ${
                    billing === id
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                  }`}
                >
                  {label}
                  {badge && (
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                      billing === id
                        ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                        : "bg-slate-200 dark:bg-white/[0.08] text-slate-500 dark:text-slate-400"
                    }`}>
                      {badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Yearly billing saves up to <span className="text-emerald-600 dark:text-emerald-400 font-semibold">$120/year</span>
            </p>
          </div>
        </div>

        {/* Perks strip */}
        <div className="border-t border-slate-100 dark:border-white/[0.05] px-7 py-3 bg-slate-50/60 dark:bg-white/[0.02] flex flex-wrap items-center gap-x-6 gap-y-1.5">
          {PERKS.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400">
              <Icon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* ── Toast ── */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-[13px] font-medium ${
          toast.type === "error"
            ? "bg-red-50 text-red-700 border border-red-200"
            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
        }`}>
          {toast.msg}
        </div>
      )}

      {/* ── Plan cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 items-end pt-5 mb-8">
        {sorted.map((pkg, i) => (
          <PlanCard
            key={pkg._id ?? pkg.machineName}
            pkg={pkg}
            index={i}
            billing={billing}
            isCurrent={pkg.machineName === currentPlan}
            onUpgrade={handleUpgrade}
            upgrading={upgrading}
          />
        ))}
      </div>


      {/* ── Bottom CTA ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-700 px-8 py-9 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/[0.06] rounded-full -translate-y-1/2 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/[0.04] rounded-full translate-y-1/2 -translate-x-1/4" />
        </div>

        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-amber-300" />
            <p className="font-bold text-[19px] text-white">Not sure which plan is right?</p>
          </div>
          <p className="text-violet-200 text-[13px] leading-relaxed">
            Start free — no credit card needed. Upgrade anytime with one click.
          </p>
        </div>

        <div className="relative flex items-center gap-3 shrink-0">
          <button
            type="button"
            className="h-11 px-7 rounded-2xl bg-white text-violet-700 text-[13px] font-bold shadow-lg shadow-black/20 hover:bg-violet-50 transition-colors"
          >
            Start for free
          </button>
          <button
            type="button"
            className="group inline-flex items-center gap-2 h-11 px-5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[13px] font-semibold transition-colors"
          >
            Talk to sales
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

    </div>
  );
}
