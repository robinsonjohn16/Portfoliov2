'use client';

import { useState, useEffect, useCallback } from "react";
import { Check, Loader2, Mail, Building2, Sparkles } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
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
import { dashBtnPrimary, dashBtnSecondary, dashInput, dashLabel } from "@/components/dashboard/ui";

const SUPPORT_EMAIL = `support@${APP_CONFIG.brandDomain || "portfolify.io"}`;

// ─── Razorpay checkout ────────────────────────────────────────────────────────

// Money may already be captured once Razorpay calls `handler`, so a failed
// verify request must never read as "try again".
const VERIFY_UNREACHABLE =
  "Your payment went through but we couldn't confirm it yet. Please don't pay again — refresh in a minute or contact support.";

function useRazorpay() {
  const loadScript = useCallback(() => {
    return new Promise((resolve) => {
      if (window.Razorpay) { resolve(true); return; }
      // A leftover tag without window.Razorpay failed or never finished — replace it
      document.getElementById("razorpay-script")?.remove();
      const s = document.createElement("script");
      s.id = "razorpay-script";
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(Boolean(window.Razorpay));
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }, []);

  const openCheckout = useCallback(async ({ period, userName, userEmail, onSuccess, onError, onDismiss }) => {
    const loaded = await loadScript();
    if (!loaded) { onError?.("Could not load Razorpay. Check your connection."); return; }

    const subRes = await fetch("/api/payments/razorpay/create-subscription", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ period }),
    });
    const subData = await subRes.json();

    if (subRes.ok && subData.subscriptionId) {
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        subscription_id: subData.subscriptionId,
        name: APP_CONFIG.appName,
        description: `${PLAN_NAME} — ${PERIOD_LABELS[period]}`,
        prefill: { name: userName, email: userEmail },
        theme: { color: "#4f5fe0" },
        modal: { ondismiss: () => onDismiss?.() },
        handler: async (response) => {
          let verify;
          let result;
          try {
            verify = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                razorpay_subscription_id: response.razorpay_subscription_id,
                period,
              }),
            });
            result = await verify.json();
          } catch {
            onError?.(VERIFY_UNREACHABLE);
            return;
          }
          if (verify.ok) onSuccess?.(result);
          else onError?.(verify.status === 500 ? VERIFY_UNREACHABLE : result.error || "Subscription activation failed");
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => onError?.(resp.error?.description || "Payment failed"));
      rzp.open();
      return;
    }

    // Only 422 means "no recurring plan set up, sell it once"
    if (subRes.status !== 422) {
      onError?.(subData.error || "Could not start checkout. Please try again.");
      return;
    }

    const orderRes = await fetch("/api/payments/razorpay/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ period }),
    });
    const order = await orderRes.json();
    if (!orderRes.ok) { onError?.(order.error || "Failed to create order"); return; }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: APP_CONFIG.appName,
      description: `${PLAN_NAME} — ${PERIOD_LABELS[period]}`,
      order_id: order.orderId,
      prefill: { name: userName, email: userEmail },
      theme: { color: "#4f5fe0" },
      modal: { ondismiss: () => onDismiss?.() },
      handler: async (response) => {
        let verify;
        let result;
        try {
          verify = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...response, period }),
          });
          result = await verify.json();
        } catch {
          onError?.(VERIFY_UNREACHABLE);
          return;
        }
        if (verify.ok) onSuccess?.(result);
        else onError?.(verify.status === 500 ? VERIFY_UNREACHABLE : result.error || "Payment verification failed");
      },
    };
    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", (resp) => onError?.(resp.error?.description || "Payment failed"));
    rzp.open();
  }, [loadScript]);

  return { openCheckout };
}

// ─── Period cards ───────────────────────────────────────────────────────────

const PERIOD_META = {
  "1m":  { cta: "Subscribe monthly" },
  "3m":  { cta: "Subscribe" },
  "6m":  { cta: "Subscribe" },
  "12m": { cta: "Subscribe", featured: true },
};

function PeriodCard({ period, isCurrent, onAction, loading, disabled }) {
  const price = PLAN_PRICES[period];
  const perMonth = perMonthPrice(period);
  const meta = PERIOD_META[period];
  const perks = PERIOD_PERKS[period] ?? [];
  const featured = Boolean(meta.featured);
  const savings = periodSavingsPercent(period);
  const badge = featured ? "Best value" : savings > 0 ? `Save ${savings}%` : null;

  return (
    <div
      className={`relative rounded-[24px] p-[26px_26px_28px] ${
        featured
          ? "bg-gradient-to-br from-[#5a68d6] to-[#4553c4] dark:from-[#4f5cc8] dark:to-[#3a48a8] border-2 border-[#4f5fe0] dark:border-[#5a68d6] text-white shadow-[0_18px_40px_rgba(69,83,196,0.28)] dark:shadow-[0_18px_40px_rgba(0,0,0,0.4)]"
          : "builder-card !rounded-[24px] text-ink border-2 border-white/95 dark:border-white/[0.08] shadow-[0_14px_34px_rgba(43,52,99,0.07)]"
      }`}
    >
      {badge && (
        <div
          className={`absolute top-5 right-5 text-[10.5px] font-bold rounded-lg px-2.5 py-1 ${
            featured ? "bg-white/20 text-white" : "bg-[#eef0fc] dark:bg-accent-muted text-[#4f5fe0]"
          }`}
        >
          {badge}
        </div>
      )}

      <div className={`text-[11.5px] font-bold tracking-[0.08em] uppercase ${featured ? "opacity-70" : "text-muted"}`}>
        {PERIOD_LABELS[period]}
      </div>

      <div className="flex items-end gap-1.5 mt-3">
        <div className="text-[40px] font-bold tracking-[-1.5px] leading-none tabular-nums">
          {formatAmount(price, "INR", { decimals: 0 })}
        </div>
        <div className={`text-[13px] font-semibold pb-1 ${featured ? "opacity-65" : "text-muted"}`}>
          total
        </div>
      </div>

      <p className={`text-[13px] leading-[1.55] mt-3 ${featured ? "opacity-78" : "text-[#6b7196] dark:text-muted"}`}>
        {formatAmount(perMonth, "INR", { decimals: 2 })}/mo billed once every {PERIOD_LABELS[period]}
      </p>

      {isCurrent ? (
        <div
          className={`h-[46px] rounded-[14px] text-[13.5px] font-bold grid place-items-center mt-4 gap-1.5 ${
            featured ? "bg-white/20 text-white" : "bg-accent-soft dark:bg-accent-muted text-accent"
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
          disabled={disabled}
          onClick={() => onAction(period)}
          className={`w-full h-[46px] rounded-[14px] text-[13.5px] font-bold grid place-items-center mt-4 transition-opacity hover:opacity-90 disabled:opacity-50 ${
            featured ? "bg-white text-accent" : "builder-cta text-white"
          }`}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : meta.cta}
        </button>
      )}

      {perks.length > 0 && (
        <ul className="flex flex-col gap-[9px] mt-[20px]">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-2 text-[12.5px] font-semibold">
              <Sparkles className={`w-3.5 h-3.5 shrink-0 ${featured ? "opacity-85" : "text-[#4f5fe0]"}`} />
              {perk}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PricingView() {
  const { user, showToast, fetchUserProfile } = useDashboard();
  const { openCheckout } = useRazorpay();
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(null);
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

  // One-time plans lapse without a status change — let the same period be bought again
  const lapsed =
    !subscription?.razorpaySubscriptionId &&
    subscription?.currentPeriodEnd &&
    new Date(subscription.currentPeriodEnd) < new Date();
  const currentPeriod =
    subscription?.status === "active" && !lapsed ? subscription?.period : null;

  const handlePlanAction = useCallback(async (period) => {
    setUpgrading(period);
    try {
      await openCheckout({
        period,
        userName: user?.name,
        userEmail: user?.email,
        onSuccess: () => {
          setUpgrading(null);
          showToast("Payment successful! Your plan has been upgraded.");
          setSubscription((prev) => ({ ...prev, status: "active", period }));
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
  }, [openCheckout, user, showToast, fetchUserProfile]);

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

  return (
    <div className="pb-10 w-full flex flex-col gap-[22px]">
      <div className="text-center">
        <h1 className="text-[19px] font-bold text-ink">{PLAN_NAME}</h1>
        <p className="text-[13px] text-[#6b7196] dark:text-muted mt-1.5">
          One plan, everything unlocked. Pick how long you commit — longer periods cost less per month and unlock premium support.
        </p>
      </div>

      {/* Period cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
        {PERIODS.map((period) => (
          <PeriodCard
            key={period}
            period={period}
            isCurrent={period === currentPeriod}
            onAction={handlePlanAction}
            loading={upgrading === period}
            disabled={Boolean(upgrading)}
          />
        ))}
      </div>

      {/* What's included */}
      <div className="builder-card !rounded-[22px] p-6 md:p-[24px_26px]">
        <h2 className="text-[15px] font-bold text-ink">Everything included, every period</h2>
        <p className="text-[12.5px] text-[#6b7196] dark:text-muted mt-1">
          The plan never changes — only the commitment length and the support perks that come with it.
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 mt-5">
          {PLAN_FEATURES.map((feat) => (
            <li key={feat} className="flex items-center gap-2.5 text-[13px] font-medium text-ink">
              <span className="w-[18px] h-[18px] rounded-full grid place-items-center shrink-0 text-[10px] font-bold bg-[#eef0fc] dark:bg-accent-muted text-[#4f5fe0]">
                <Check className="w-3 h-3" />
              </span>
              {feat}
            </li>
          ))}
        </ul>
      </div>

      {/* Contact sales */}
      <div className="builder-card !rounded-[22px] p-6 md:p-[26px_28px]">
        <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-10">
          <div className="md:w-[280px] shrink-0">
            <div className="w-11 h-11 rounded-[14px] bg-accent-soft dark:bg-accent-muted grid place-items-center text-accent mb-3.5">
              <Building2 className="w-5 h-5" />
            </div>
            <h2 className="text-[17px] font-bold text-ink tracking-[-0.02em]">
              Need seats for a team?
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
