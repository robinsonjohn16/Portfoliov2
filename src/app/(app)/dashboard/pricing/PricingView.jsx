'use client';

import { useState, useEffect, useCallback } from "react";
import { Check, Loader2, Mail, Building2 } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import { APP_CONFIG } from "@/lib/config";
import { PLAN_PRICES, formatAmount, yearlyPerMonth } from "@/lib/plans";
import { dashBtnPrimary, dashBtnSecondary, dashInput, dashLabel } from "@/components/dashboard/ui";

const SUPPORT_EMAIL = `support@${APP_CONFIG.brandDomain || "portfolify.io"}`;

// ─── Razorpay checkout ────────────────────────────────────────────────────────

function useRazorpay() {
  const loadScript = useCallback(() => {
    return new Promise((resolve) => {
      if (document.getElementById("razorpay-script")) { resolve(true); return; }
      const s = document.createElement("script");
      s.id = "razorpay-script";
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }, []);

  const openCheckout = useCallback(async ({ planId, billing, userName, userEmail, onSuccess, onError, onDismiss }) => {
    const loaded = await loadScript();
    if (!loaded) { onError?.("Could not load Razorpay. Check your connection."); return; }

    const subRes = await fetch("/api/payments/razorpay/create-subscription", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId, billing }),
    });
    const subData = await subRes.json();

    if (subRes.ok && subData.subscriptionId) {
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        subscription_id: subData.subscriptionId,
        name: APP_CONFIG.appName,
        description: `${planId} plan — ${billing}`,
        prefill: { name: userName, email: userEmail },
        theme: { color: "#4f5fe0" },
        modal: { ondismiss: () => onDismiss?.() },
        handler: async (response) => {
          const verify = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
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
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId, billing }),
    });
    const order = await orderRes.json();
    if (!orderRes.ok) { onError?.(order.error || "Failed to create order"); return; }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: APP_CONFIG.appName,
      description: `${planId} plan — ${billing}`,
      order_id: order.orderId,
      prefill: { name: userName, email: userEmail },
      theme: { color: "#4f5fe0" },
      modal: { ondismiss: () => onDismiss?.() },
      handler: async (response) => {
        const verify = await fetch("/api/payments/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...response, planId, billing }),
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

// ─── Display plans (Free / Pro / Studio shell → free / pro / business checkout) ─

const DISPLAY_PLANS = [
  {
    id: "free",
    name: "Free",
    badge: "Starter",
    tagline: `One portfolio on a ${APP_CONFIG.brandDomain || "folio.site"} address, with the essentials.`,
    features: [
      "1 portfolio site",
      "3 templates",
      "5 AI generations / mo",
      "Basic analytics",
      `${APP_CONFIG.appName} badge`,
    ],
    cta: "Get started",
    hero: false,
  },
  {
    id: "pro",
    name: "Pro",
    badge: "Most popular",
    tagline: "For working designers and developers who need the full toolkit.",
    features: [
      "All templates",
      "Unlimited AI generations",
      "Full analytics",
      "Case study pages",
      `No ${APP_CONFIG.appName} badge`,
    ],
    cta: "Get Pro",
    hero: true,
  },
  {
    id: "business",
    name: "Studio",
    badge: "Teams",
    tagline: "Multiple sites, client sharing, and collaborator seats.",
    features: [
      "5 portfolio sites",
      "3 collaborator seats",
      "Client review links",
      "Password-protected pages",
      "Priority support",
    ],
    cta: "Upgrade",
    hero: false,
  },
];

const COMPARE_ROWS = [
  { label: "Portfolio sites", free: "1", pro: "1", studio: "5" },
  { label: "AI generations", free: "5 / mo", pro: "Unlimited", studio: "Unlimited" },
  { label: "Case study pages", free: "—", pro: "Unlimited", studio: "Unlimited" },
  { label: "Collaborators", free: "—", pro: "—", studio: "3 seats" },
  { label: "Password protection", free: "—", pro: "1 page", studio: "All pages" },
  { label: "Support", free: "Community", pro: "Email", studio: "Priority" },
];

function planPriceLabel(planId, billing) {
  if (!PLAN_PRICES[planId]) return { amount: "₹0", per: "/ forever" };
  const perMonth = billing === "yearly" ? yearlyPerMonth(planId) : PLAN_PRICES[planId].monthly;
  return {
    amount: formatAmount(perMonth, "INR", { decimals: 0 }),
    per: billing === "yearly" ? "/mo billed yearly" : "/month",
  };
}

function PlanCard({ plan, billing, isCurrent, onAction, loading }) {
  const price = planPriceLabel(PLAN_PRICES[plan.id] ? plan.id : null, billing);
  const hero = plan.hero;

  return (
    <div
      className={`relative rounded-[24px] p-[26px_26px_28px] ${
        hero
          ? "bg-gradient-to-br from-[#5a68d6] to-[#4553c4] dark:from-[#4f5cc8] dark:to-[#3a48a8] border-2 border-[#4f5fe0] dark:border-[#5a68d6] text-white shadow-[0_18px_40px_rgba(69,83,196,0.28)] dark:shadow-[0_18px_40px_rgba(0,0,0,0.4)]"
          : "builder-card !rounded-[24px] text-ink border-2 border-white/95 dark:border-white/[0.08] shadow-[0_14px_34px_rgba(43,52,99,0.07)]"
      }`}
    >
      <div
        className={`absolute top-5 right-5 text-[10.5px] font-bold rounded-lg px-2.5 py-1 ${
          hero
            ? "bg-white/20 text-white"
            : "bg-[#f1f2f9] dark:bg-white/[0.08] text-[#8d93b4]"
        }`}
      >
        {plan.badge}
      </div>

      <div className={`text-[11.5px] font-bold tracking-[0.08em] uppercase ${hero ? "opacity-70" : "text-muted"}`}>
        {plan.name}
      </div>

      <div className="flex items-end gap-1.5 mt-3">
        <div className="text-[40px] font-bold tracking-[-1.5px] leading-none tabular-nums">
          {price.amount}
        </div>
        <div className={`text-[13px] font-semibold pb-1 ${hero ? "opacity-65" : "text-muted"}`}>
          {price.per}
        </div>
      </div>

      <p className={`text-[13px] leading-[1.55] mt-3 min-h-[42px] ${hero ? "opacity-78" : "text-[#6b7196] dark:text-muted"}`}>
        {plan.tagline}
      </p>

      {isCurrent ? (
        <div
          className={`h-[46px] rounded-[14px] text-[13.5px] font-bold grid place-items-center mt-1 gap-1.5 ${
            hero
              ? "bg-white/20 text-white"
              : "bg-accent-soft dark:bg-accent-muted text-accent"
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Check className="w-4 h-4" />
            Current plan
          </span>
        </div>
      ) : (
        <button
          type="button"
          disabled={loading}
          onClick={() => onAction(plan)}
          className={`w-full h-[46px] rounded-[14px] text-[13.5px] font-bold grid place-items-center mt-1 transition-opacity hover:opacity-90 disabled:opacity-50 ${
            hero
              ? "bg-white text-accent"
              : "builder-cta text-white"
          }`}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : plan.cta}
        </button>
      )}

      <ul className="flex flex-col gap-[11px] mt-[22px]">
        {plan.features.map((feat) => (
          <li key={feat} className="flex items-center gap-2.5 text-[13px] font-medium">
            <span
              className={`w-[18px] h-[18px] rounded-full grid place-items-center shrink-0 text-[10px] font-bold ${
                hero
                  ? "bg-white/22 text-white"
                  : "bg-[#eef0fc] dark:bg-accent-muted text-[#4f5fe0]"
              }`}
            >
              ✓
            </span>
            {feat}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PricingView() {
  const { user, showToast, fetchUserProfile } = useDashboard();
  const { openCheckout } = useRazorpay();
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(null);
  const [billing, setBilling] = useState("monthly");
  const [subscription, setSubscription] = useState(null);
  const [salesForm, setSalesForm] = useState({ email: "", seats: "", need: "" });
  const [sendingEnquiry, setSendingEnquiry] = useState(false);

  useEffect(() => {
    fetch("/api/billing/subscription")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setSubscription(data?.subscription ?? null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user?.email) {
      setSalesForm((f) => (f.email ? f : { ...f, email: user.email }));
    }
  }, [user?.email]);

  const currentPlan =
    subscription?.status === "active" && subscription?.planId
      ? subscription.planId
      : "free";

  const handlePlanAction = useCallback(async (plan) => {
    if (plan.id === "free") {
      window.location.href = "/";
      return;
    }
    setUpgrading(plan.id);
    try {
      await openCheckout({
        planId: plan.id,
        billing,
        userName: user?.name,
        userEmail: user?.email,
        onSuccess: () => {
          setUpgrading(null);
          showToast("Payment successful! Your plan has been upgraded.");
          setSubscription((prev) => ({ ...prev, status: "active", planId: plan.id, billing }));
          fetchUserProfile?.();
          // Remount shared billing route so it switches to the Billing view
          window.location.assign("/dashboard/billing");
        },
        onError: (msg) => {
          setUpgrading(null);
          showToast(msg || "Payment failed.", "error");
        },
        // User closed the checkout modal — clear the spinner, stay quiet
        onDismiss: () => setUpgrading(null),
      });
    } catch {
      setUpgrading(null);
      showToast("Something went wrong. Please try again.", "error");
    }
  }, [openCheckout, billing, user, showToast, fetchUserProfile]);

  const sendEnquiry = async () => {
    const { email, seats, need } = salesForm;
    if (!email.trim()) {
      showToast("Add a work email so we can reply.", "error");
      return;
    }
    setSendingEnquiry(true);
    try {
      const res = await fetch("/api/support/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, seats, need }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Could not send enquiry.", "error");
        return;
      }
      showToast(data.message || "Enquiry sent to support. We'll reply by email.");
      setSalesForm((f) => ({ ...f, seats: "", need: "" }));
    } catch {
      showToast("Could not send enquiry. Try again.", "error");
    } finally {
      setSendingEnquiry(false);
    }
  };

  if (loading) return <LoadingPage message="Loading plans…" />;

  const yearly = billing === "yearly";

  return (
    <div className="pb-10 w-full flex flex-col gap-[22px]">
      {/* Monthly / Yearly toggle */}
      <div className="flex justify-center">
        <div className="builder-tabs">
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={!yearly ? "builder-tab builder-tab-active" : "builder-tab"}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={yearly ? "builder-tab builder-tab-active" : "builder-tab"}
          >
            Yearly · save 20%
          </button>
        </div>
      </div>

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
        {DISPLAY_PLANS.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            billing={billing}
            isCurrent={plan.id === currentPlan}
            onAction={handlePlanAction}
            loading={upgrading === plan.id}
          />
        ))}
      </div>

      {/* Compare features */}
      <div className="builder-card !rounded-[22px] p-6 md:p-[24px_26px]">
        <h2 className="text-[15px] font-bold text-ink">Compare features</h2>
        <div className="overflow-x-auto">
          <div className="min-w-[520px]">
            <div className="grid grid-cols-[1.6fr_1fr_1fr_1fr] pt-4 pb-2.5 text-[11px] font-bold text-[#a2a8c6] uppercase tracking-[0.07em]">
              <div />
              <div className="text-center">Free</div>
              <div className="text-center">Pro</div>
              <div className="text-center">Studio</div>
            </div>
            {COMPARE_ROWS.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[1.6fr_1fr_1fr_1fr] items-center py-3.5 border-t border-[#f1f2f9] dark:border-white/[0.06] text-[13px] text-ink font-medium"
              >
                <div className="font-semibold">{row.label}</div>
                <div className="text-center text-[#6b7196] dark:text-muted">{row.free}</div>
                <div className="text-center font-bold text-[#4f5fe0]">{row.pro}</div>
                <div className="text-center font-semibold text-ink">{row.studio}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact sales */}
      <div className="builder-card !rounded-[22px] p-6 md:p-[26px_28px]">
        <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-10">
          <div className="md:w-[280px] shrink-0">
            <div className="w-11 h-11 rounded-[14px] bg-accent-soft dark:bg-accent-muted grid place-items-center text-accent mb-3.5">
              <Building2 className="w-5 h-5" />
            </div>
            <h2 className="text-[17px] font-bold text-ink tracking-[-0.02em]">
              Need more than Studio?
            </h2>
            <p className="text-[13px] text-[#6b7196] dark:text-muted leading-[1.55] mt-2">
              Agencies and schools get seat pooling, SSO, and invoicing. Tell us what you need and we&apos;ll follow up.
            </p>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-flex items-center gap-2 mt-4 text-[13px] font-semibold text-accent hover:underline"
            >
              <Mail className="w-4 h-4" />
              {SUPPORT_EMAIL}
            </a>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5 min-w-0">
            <div>
              <label className={dashLabel}>Work email</label>
              <input
                type="email"
                value={salesForm.email}
                onChange={(e) => setSalesForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@company.com"
                className={dashInput}
              />
            </div>
            <div>
              <label className={dashLabel}>Seats needed</label>
              <input
                value={salesForm.seats}
                onChange={(e) => setSalesForm((f) => ({ ...f, seats: e.target.value }))}
                placeholder="25"
                className={dashInput}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={dashLabel}>What do you need?</label>
              <textarea
                rows={3}
                value={salesForm.need}
                onChange={(e) => setSalesForm((f) => ({ ...f, need: e.target.value }))}
                placeholder="e.g. 30 student seats for a spring cohort, SSO, invoicing"
                className={`${dashInput} !h-auto py-3 resize-y leading-[1.55]`}
              />
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={sendEnquiry}
                disabled={sendingEnquiry}
                className={`${dashBtnPrimary} !h-11 !px-5 disabled:opacity-60`}
              >
                {sendingEnquiry ? "Sending…" : "Send enquiry"}
              </button>
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Billing / plan question")}`}
                className={`${dashBtnSecondary} !h-11 !px-5 inline-flex items-center`}
              >
                Email support
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
