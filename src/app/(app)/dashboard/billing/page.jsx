"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { Loader2, XCircle, Download, Mail, HelpCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { APP_CONFIG } from "@/lib/config";
import { PLAN_NAME, PLAN_PRICES, PERIOD_LABELS, formatAmount as formatPaise, hasBoughtPlan } from "@/lib/plans";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import { dashBtnPrimary, dashBtnSecondary, dashInput, dashLabel } from "@/components/dashboard/ui";
import PricingView from "../pricing/PricingView";

const SUPPORT_EMAIL = `support@${APP_CONFIG.brandDomain || "portfolify.io"}`;

function formatDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatCardLine(method) {
  if (method?.last4) {
    const brand = method.brand ? capitalize(String(method.brand)) : "Card";
    return `${brand}  •••• ${method.last4}`;
  }
  return null;
}

function formatExpiry(method) {
  if (!method?.expMonth || !method?.expYear) return null;
  const mm = String(method.expMonth).padStart(2, "0");
  const yy = String(method.expYear).slice(-2);
  return `${mm}/${yy}`;
}

function CancelModal({ periodEnd, onConfirm, onClose, cancelling }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 dark:bg-black/60 backdrop-blur-sm">
      <div className="builder-card w-full max-w-sm p-6 shadow-xl">
        <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-500/15 flex items-center justify-center mx-auto mb-4">
          <XCircle className="w-6 h-6 text-rose-500 dark:text-rose-400" />
        </div>
        <h3 className="text-[17px] font-semibold text-ink text-center mb-2">
          Cancel subscription?
        </h3>
        <p className="text-[13px] text-muted text-center leading-relaxed mb-6">
          Your access continues until{" "}
          <strong className="text-ink">{formatDate(periodEnd)}</strong>.
          After that your account reverts to the free plan.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-10 rounded-[12px] builder-glass text-[13px] font-semibold text-[#6b7196] dark:text-muted"
          >
            Keep subscription
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={cancelling}
            className="flex-1 h-10 rounded-[12px] bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
          >
            {cancelling ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Cancelling…
              </>
            ) : (
              "Yes, cancel"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Stat tile. Omit `pct` for a plain figure with no progress bar.
 * Note is pinned to the bottom so tiles line up with the taller plan card
 * beside them instead of leaving a void under the value.
 */
function UsageCard({ label, value, pct, note }) {
  const showBar = pct != null;
  const width = Math.max(0, Math.min(100, Number(pct) || 0));
  return (
    <div className="builder-card p-[22px_24px] flex flex-col min-h-[150px]">
      <div className="text-[12.5px] font-semibold text-[#8d93b4] dark:text-muted">{label}</div>
      <div className="text-[26px] font-bold text-ink tracking-[-0.7px] mt-1.5 leading-tight">
        {value}
      </div>
      <div className="mt-auto pt-4">
        {showBar && (
          <div className="h-[7px] rounded-[4px] bg-[#edeef7] dark:bg-white/[0.08] mb-2.5 overflow-hidden">
            <div
              className="h-full rounded-[4px] bg-gradient-to-r from-[#4b85ff] to-[#2b6cff] transition-[width] duration-500"
              style={{ width: `${width}%` }}
            />
          </div>
        )}
        <div className="text-[11.5px] text-[#a2a8c6] dark:text-muted font-medium">{note}</div>
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={<LoadingPage message="Loading billing…" />}>
      <BillingPageInner />
    </Suspense>
  );
}

function BillingPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forcePlans = searchParams.get("view") === "plans";
  const {
    showToast,
    packageInfo,
    trialEndsAt: ctxTrialEndsAt,
    userProfile,
    portfolios,
    primaryPortfolio,
    user,
  } = useDashboard();

  const [billing, setBilling] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [storage, setStorage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCancel, setShowCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [showBillingDetails, setShowBillingDetails] = useState(false);
  const [savingBilling, setSavingBilling] = useState(false);
  const [billingInfo, setBillingInfo] = useState({
    company: "",
    vat: "",
    address: "",
    email: "",
  });
  const [paymentMethod, setPaymentMethod] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const calls = [
          fetch("/api/billing/subscription"),
          fetch("/api/billing/invoices"),
          fetch("/api/billing/info"),
          fetch("/api/billing/payment-method"),
        ];
        if (primaryPortfolio?.id) {
          calls.push(
            fetch(
              `/api/portfolios/${primaryPortfolio.id}/contact-form/submissions?limit=1`
            )
          );
        }

        const [subRes, invRes, infoRes, pmRes, storageRes] = await Promise.all(calls);

        if (subRes.ok) {
          setBilling(await subRes.json());
        }
        if (invRes.ok) {
          const data = await invRes.json();
          setInvoices(data.invoices ?? []);
        }
        if (infoRes.ok) {
          const data = await infoRes.json();
          if (data.billingInfo) setBillingInfo(data.billingInfo);
        }
        if (pmRes.ok) {
          const data = await pmRes.json();
          setPaymentMethod(data.paymentMethod ?? null);
        }
        if (storageRes?.ok) {
          const data = await storageRes.json();
          setStorage(data.storage ?? null);
        }
      } catch (err) {
        console.error("Billing load error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [primaryPortfolio?.id]);

  async function handleCancel() {
    setCancelling(true);
    try {
      const res = await fetch("/api/billing/subscription", { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setBilling((prev) => ({
          ...prev,
          subscription: {
            ...prev?.subscription,
            status: "cancelled",
            cancelAtPeriodEnd: true,
          },
        }));
        showToast(data.message || "Subscription cancelled.");
      } else {
        showToast(data.error || "Could not cancel subscription.", "error");
      }
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setCancelling(false);
      setShowCancel(false);
    }
  }

  async function saveBillingInfo() {
    setSavingBilling(true);
    try {
      const res = await fetch("/api/billing/info", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(billingInfo),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Could not save billing details.", "error");
        return;
      }
      if (data.billingInfo) setBillingInfo(data.billingInfo);
      showToast("Billing details saved.");
      setShowBillingDetails(false);
    } catch {
      showToast("Could not save billing details.", "error");
    } finally {
      setSavingBilling(false);
    }
  }

  function handleUpdateCard() {
    // PCI: never collect PAN/CVC here — Razorpay checkout updates the method
    showToast("You'll update your card securely via Razorpay checkout.", "info");
    router.push("/dashboard/billing?view=plans");
  }

  const sub = billing?.subscription ?? {};
  const pkg = billing?.package ?? packageInfo ?? {};
  const payment = billing?.payment ?? {};
  const trialEndsAt = billing?.trialEndsAt ?? ctxTrialEndsAt;
  const isActive =
    sub.status === "active" ||
    // Cancelled plans keep access until the paid period ends
    (sub.status === "cancelled" &&
      sub.cancelAtPeriodEnd &&
      new Date(sub.currentPeriodEnd ?? 0) > new Date()) ||
    (!sub.status && (pkg.slug === "paid" || !!payment.paidAt));
  const isTrial = pkg?.isTrial === true;
  const period = sub.period ?? payment.period ?? null;
  const periodEnd = sub.currentPeriodEnd ?? trialEndsAt ?? null;
  const hasAnyPlan = isActive || isTrial;
  const canCancel = isActive && !isTrial && !sub.cancelAtPeriodEnd;

  const planTitle = useMemo(() => {
    if (isTrial) return `${APP_CONFIG.appName} Trial`;
    if (!hasAnyPlan) return "Free";
    const pricePaise = PLAN_PRICES[period];
    if (pricePaise != null) {
      const label = formatPaise(pricePaise, "INR", { decimals: 0 });
      return `${PLAN_NAME} · ${label} / ${PERIOD_LABELS[period] ?? period}`;
    }
    return PLAN_NAME;
  }, [isTrial, hasAnyPlan, period]);

  // Dates live in the adjacent stat card — repeating one here risked contradicting
  // it ("Renews …" next to "Plan ends …"). Show the cycle and provider instead.
  const renewLine = useMemo(() => {
    const parts = [];
    if (isTrial && periodEnd) parts.push(`Trial ends ${formatDate(periodEnd)}`);
    else if (!hasAnyPlan) parts.push("No active subscription");
    else if (period) parts.push(`Billed every ${PERIOD_LABELS[period] ?? period}`);
    parts.push("Razorpay");
    return parts.join(" · ");
  }, [isTrial, periodEnd, hasAnyPlan, period]);

  const storageUsed = storage?.usedMB ?? 0;
  const storageLimit = storage?.limitMB ?? 50;
  const storagePct = Math.min(
    100,
    Math.round((storageUsed / Math.max(storageLimit, 1)) * 100)
  );

  // Recurring subscriptions auto-charge; one-time orders simply lapse. Say which.
  const isRecurring = Boolean(sub.razorpaySubscriptionId);
  const nextAmountPaise = PLAN_PRICES[period];

  const billingCard = (() => {
    if (sub.cancelAtPeriodEnd) {
      return {
        label: "Next payment",
        value: "None",
        note: periodEnd ? `Cancelled · access to ${formatDate(periodEnd)}` : "Cancelled",
      };
    }
    if (isRecurring && nextAmountPaise != null) {
      return {
        label: "Next payment",
        value: formatPaise(nextAmountPaise, "INR", { decimals: 0 }),
        note: periodEnd ? `Auto-charged ${formatDate(periodEnd)}` : "Auto-renews",
      };
    }
    return {
      label: "Plan ends",
      value: periodEnd ? formatDate(periodEnd) : "—",
      note: "One-time payment · renew manually",
    };
  })();

  const usageCards = [
    billingCard,
    {
      label: "Storage",
      value: `${storageUsed} / ${storageLimit} MB`,
      pct: storagePct,
      note:
        portfolios.length > 0
          ? `${portfolios.length} portfolio${portfolios.length === 1 ? "" : "s"} · files & uploads`
          : "Images and PDFs",
    },
  ];

  const cardholder = userProfile?.name || user?.name || "Your name";
  const cardEmail = userProfile?.email || user?.email || "";
  const cardLine = formatCardLine(paymentMethod);

  if (loading) return <LoadingPage message="Loading billing…" />;

  // Unpaid / trial → plans & pricing on this same route
  // Paid users can open ?view=plans to change plan
  if (
    forcePlans ||
    !hasBoughtPlan({
      package: billing?.package ?? packageInfo,
      subscription: billing?.subscription,
      payment: billing?.payment,
    })
  ) {
    return <PricingView />;
  }

  return (
    <div className="flex flex-col gap-5 pb-10">
      {showCancel && (
        <CancelModal
          periodEnd={periodEnd}
          onConfirm={handleCancel}
          onClose={() => setShowCancel(false)}
          cancelling={cancelling}
        />
      )}

      {/* Top: plan + usage */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr] gap-[18px]">
        <div className="sm:col-span-2 lg:col-span-1 flex flex-col min-h-[150px] rounded-[22px] bg-gradient-to-br from-[#5a68d6] to-[#4553c4] dark:from-[#4f5cc8] dark:to-[#3a48a8] shadow-[0_14px_32px_rgba(69,83,196,0.28)] dark:shadow-[0_14px_32px_rgba(0,0,0,0.35)] p-6 md:p-[24px_26px] text-white">
          <div className="text-[12.5px] font-semibold opacity-85">Current plan</div>
          <div className="text-[26px] font-bold tracking-[-0.6px] mt-1.5 leading-tight">{planTitle}</div>
          <div className="text-[12.5px] opacity-85 mt-2">{renewLine}</div>
          {sub.cancelAtPeriodEnd && (
            <div className="mt-2.5 text-[11.5px] font-semibold bg-white/15 inline-flex self-start px-2.5 py-1 rounded-lg">
              Cancels at period end
            </div>
          )}
          <div className="flex flex-wrap gap-2.5 mt-auto pt-[18px]">
            <button
              type="button"
              onClick={() => router.push("/dashboard/billing?view=plans")}
              className="h-[38px] px-4 rounded-[12px] bg-white/95 text-[#3f4ec9] text-[12.5px] font-bold"
            >
              Change plan
            </button>
            {canCancel ? (
              <button
                type="button"
                onClick={() => setShowCancel(true)}
                className="h-[38px] px-4 rounded-[12px] bg-white/18 text-white text-[12.5px] font-semibold hover:bg-white/25 transition-colors"
              >
                Cancel
              </button>
            ) : !hasAnyPlan || isTrial ? (
              <button
                type="button"
                onClick={() => router.push("/dashboard/billing?view=plans")}
                className="h-[38px] px-4 rounded-[12px] bg-white/18 text-white text-[12.5px] font-semibold hover:bg-white/25 transition-colors"
              >
                Upgrade
              </button>
            ) : null}
          </div>
        </div>

        {usageCards.map((u) => (
          <UsageCard key={u.label} {...u} />
        ))}
      </div>

      {/* Bottom: invoices + payment */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-[18px]">
        <div className="builder-card p-[22px_24px] flex flex-col">
          <div className="flex items-center gap-3">
            <div>
              <div className="text-[15px] font-bold text-ink">Invoices</div>
              <p className="text-[12px] text-muted mt-0.5">
                Download receipts for your payments.
              </p>
            </div>
            <div className="flex-1" />
            {invoices.length > 0 && (
              <a
                href={`/api/billing/invoices/${invoices[0]._id}/download`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-[11px] px-3 text-[12.5px] font-semibold text-accent bg-accent-soft hover:bg-accent/15 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Latest
              </a>
            )}
          </div>

          <div className="mt-4 hidden sm:grid grid-cols-[minmax(0,1.4fr)_0.9fr_0.8fr_0.7fr_40px] gap-2 px-1 pb-2 text-[11px] font-semibold text-[#a2a8c6] dark:text-muted uppercase tracking-[0.07em]">
            <div>Invoice</div>
            <div>Date</div>
            <div>Amount</div>
            <div>Status</div>
            <div />
          </div>

          {/* flex-1 lets the card stretch to the payment card's height beside it */}
          <div className="flex-1 min-h-0">
            {invoices.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#e1e5f2] dark:border-white/10 bg-[#f7f8fd]/70 dark:bg-white/[0.02] py-11 px-5 text-center">
                <p className="text-[13.5px] font-medium text-ink">No invoices yet</p>
                <p className="text-[12.5px] text-muted mt-1.5 max-w-[260px] mx-auto leading-relaxed">
                  Paid invoices will show up here after checkout so you can download receipts anytime.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#e8ebf5] dark:border-white/10 overflow-hidden divide-y divide-[#eef0f7] dark:divide-white/10">
                {invoices.map((inv) => (
                  <div
                    key={inv._id}
                    className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.4fr)_0.9fr_0.8fr_0.7fr_40px] gap-2 sm:gap-2 items-center px-3.5 py-3.5 hover:bg-[#f7f8fd]/80 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-ink truncate font-mono tracking-tight">
                        {inv.invoiceNumber || inv._id}
                      </div>
                      {inv.description ? (
                        <div className="text-[11.5px] text-muted truncate mt-0.5 sm:hidden">
                          {inv.description}
                        </div>
                      ) : null}
                    </div>
                    <div className="text-[13px] text-[#6b7196] dark:text-muted">
                      <span className="sm:hidden text-[11px] font-semibold uppercase tracking-[0.06em] text-[#a2a8c6] mr-2">
                        Date
                      </span>
                      {formatDate(inv.paidAt)}
                    </div>
                    <div className="text-[13px] font-semibold text-ink tabular-nums">
                      <span className="sm:hidden text-[11px] font-semibold uppercase tracking-[0.06em] text-[#a2a8c6] mr-2">
                        Amount
                      </span>
                      {formatPaise(inv.amount, inv.currency || "INR")}
                    </div>
                    <div>
                      <span
                        className={`inline-flex items-center h-6 px-2 rounded-md text-[11px] font-bold tracking-[0.02em] ${
                          inv.status === "paid"
                            ? "text-[#0f7a5a] bg-[#e8f7f1] dark:bg-emerald-500/15 dark:text-emerald-400"
                            : inv.status === "refunded"
                              ? "text-[#b86a1c] bg-[#fff4e8] dark:bg-amber-500/15 dark:text-amber-400"
                              : "text-[#b4233d] bg-[#fdecee] dark:bg-rose-500/15 dark:text-rose-400"
                        }`}
                      >
                        {capitalize(inv.status || "paid")}
                      </span>
                    </div>
                    <div className="flex justify-end">
                      <a
                        href={`/api/billing/invoices/${inv._id}/download`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 rounded-[10px] grid place-items-center text-muted hover:text-accent hover:bg-accent-soft dark:hover:bg-white/10 transition-colors"
                        title="Download invoice"
                        aria-label={`Download invoice ${inv.invoiceNumber || inv._id}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="builder-card p-[22px_24px] flex flex-col">
          <div className="text-[15px] font-bold text-ink">Payment method</div>

          <div className="rounded-2xl bg-gradient-to-br from-[#2b3163] to-[#1f2450] p-5 mt-4 text-white">
            <div className="flex items-center">
              {/* EMV chip motif — the flat grey block read as a broken image */}
              <div className="w-[34px] h-[25px] rounded-[6px] bg-gradient-to-br from-[#f0d79a] to-[#c9a961] shadow-inner grid grid-rows-3 gap-px overflow-hidden p-[3px]">
                <div className="border-b border-black/15" />
                <div className="border-b border-black/15" />
                <div />
              </div>
              <div className="flex-1" />
              <div className="text-[12px] font-bold tracking-[0.06em] opacity-80">RZP</div>
            </div>
            <div
              className={`text-[16px] font-semibold mt-[22px] ${cardLine ? "tracking-[2.5px]" : ""}`}
            >
              {cardLine || (hasAnyPlan && !isTrial ? "Paid via Razorpay" : "No card on file")}
            </div>
            <div className="flex mt-3.5 text-[11.5px] opacity-80">
              <div className="truncate">{cardholder}</div>
              <div className="flex-1" />
              <div>{formatExpiry(paymentMethod) || (cardLine ? "" : "No card stored")}</div>
            </div>
          </div>

          <div className="flex gap-2.5 mt-4">
            <button
              type="button"
              onClick={handleUpdateCard}
              className="flex-1 h-10 rounded-[12px] bg-[#f1f2f9] dark:bg-white/[0.06] text-[12.5px] font-semibold text-[#2b3163] dark:text-ink"
            >
              Update card
            </button>
            <button
              type="button"
              onClick={() => {
                setShowBillingDetails((v) => !v);
                if (!billingInfo.email && cardEmail) {
                  setBillingInfo((prev) => ({ ...prev, email: prev.email || cardEmail }));
                }
              }}
              className="flex-1 h-10 rounded-[12px] builder-glass text-[12.5px] font-semibold text-[#6b7196] dark:text-muted"
            >
              Billing info
            </button>
          </div>

          <p className="mt-3 text-[11.5px] text-muted leading-relaxed">
            Cards are stored securely by Razorpay — we never see your full card number. Update card opens checkout to change your payment method.
          </p>

          {showBillingDetails && (
            <div className="mt-4 rounded-2xl bg-[#f7f8fd] dark:bg-white/[0.03] border border-[#e6e8f3] dark:border-white/10 p-4 flex flex-col gap-3">
              {[
                { key: "company", label: "Company" },
                { key: "vat", label: "VAT / Tax ID" },
                { key: "address", label: "Billing address" },
                { key: "email", label: "Billing email" },
              ].map((f) => (
                <div key={f.key}>
                  <label className={dashLabel}>{f.label}</label>
                  <input
                    value={billingInfo[f.key] || ""}
                    onChange={(e) =>
                      setBillingInfo((prev) => ({ ...prev, [f.key]: e.target.value }))
                    }
                    className={dashInput}
                  />
                </div>
              ))}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={saveBillingInfo}
                  disabled={savingBilling}
                  className="flex-1 h-[42px] rounded-[12px] bg-[#2b3163] dark:bg-accent text-white text-[13px] font-bold disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
                >
                  {savingBilling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  {savingBilling ? "Saving…" : "Save details"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBillingDetails(false)}
                  className="h-[42px] px-4 rounded-[12px] builder-glass text-[#6b7196] dark:text-muted text-[13px] font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Contact / billing support */}
      <div className="builder-card !rounded-[22px] p-6 md:p-[24px_26px]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-11 h-11 rounded-[14px] bg-accent-soft dark:bg-accent-muted grid place-items-center text-accent shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[15px] font-bold text-ink">Questions about billing?</h2>
            <p className="text-[13px] text-[#6b7196] dark:text-muted mt-1 leading-relaxed">
              Invoices, plan changes, refunds, or seat upgrades — email us and we&apos;ll help.
            </p>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-flex items-center gap-1.5 mt-2 text-[13px] font-semibold text-accent hover:underline"
            >
              <Mail className="w-3.5 h-3.5" />
              {SUPPORT_EMAIL}
            </a>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Billing support")}`}
              className={`${dashBtnPrimary} !h-10 !px-4 inline-flex items-center`}
            >
              Contact support
            </a>
            <button
              type="button"
              onClick={() => router.push("/dashboard/billing?view=plans")}
              className={`${dashBtnSecondary} !h-10 !px-4`}
            >
              View plans
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
