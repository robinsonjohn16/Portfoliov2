"use client";

import { useEffect, useState, useCallback } from "react";
import {
  CreditCard, ShieldCheck, Zap, ExternalLink, Download,
  CheckCircle2, AlertTriangle, RefreshCw, Loader2, XCircle,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { useRouter } from "next/navigation";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    year: "numeric", month: "short", day: "numeric",
  });
}

function formatAmount(paise, currency = "INR") {
  const amount = (paise ?? 0) / 100;
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount);
  } catch {
    return `₹${amount.toFixed(2)}`;
  }
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

const PLAN_NAMES = { starter: "Starter", pro: "Pro", business: "Business" };

function planDisplayName(planId, billing) {
  const name   = PLAN_NAMES[planId] ?? capitalize(planId ?? "");
  const period = billing === "yearly" ? "Annual" : "Monthly";
  if (!name) return "—";
  return `${APP_CONFIG.appName} ${name} (${period})`;
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status, cancelAtPeriodEnd }) {
  if (cancelAtPeriodEnd && status !== "halted") {
    return (
      <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-amber-200">
        <AlertTriangle className="w-3 h-3" />
        Cancels at period end
      </span>
    );
  }
  switch (status) {
    case "active":
      return (
        <span className="inline-flex items-center gap-1.5 bg-white text-blue-700 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-blue-200">
          <ShieldCheck className="w-3 h-3" />
          Active
        </span>
      );
    case "cancelled":
      return (
        <span className="inline-flex items-center gap-1.5 bg-slate-50 text-slate-600 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-slate-200">
          <XCircle className="w-3 h-3" />
          Cancelled
        </span>
      );
    case "halted":
      return (
        <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-red-200">
          <AlertTriangle className="w-3 h-3" />
          Payment failed
        </span>
      );
    default:
      return null;
  }
}

// ─── Cancel modal ─────────────────────────────────────────────────────────────

function CancelModal({ periodEnd, onConfirm, onClose, cancelling }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
          <XCircle className="w-6 h-6 text-red-500" />
        </div>
        <h3 className="text-[17px] font-semibold text-slate-900 text-center mb-2">
          Cancel subscription?
        </h3>
        <p className="text-[13px] text-slate-500 text-center leading-relaxed mb-6">
          Your access continues until{" "}
          <strong className="text-slate-700">{formatDate(periodEnd)}</strong>.
          After that your account reverts to the free plan.
        </p>
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 h-10 rounded-lg border border-slate-200 text-slate-700 text-[13px] font-semibold hover:border-slate-300 transition-colors"
          >
            Keep subscription
          </button>
          <button
            onClick={onConfirm}
            disabled={cancelling}
            className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[13px] font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
          >
            {cancelling ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Cancelling…</>
            ) : "Yes, cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BillingPage() {
  const router = useRouter();

  const [billing, setBilling]     = useState(null);   // subscription data
  const [invoices, setInvoices]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showCancel, setShowCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [toast, setToast]         = useState(null);   // { msg, type }

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Fetch both subscription info and invoices
  useEffect(() => {
    async function load() {
      try {
        const [subRes, invRes] = await Promise.all([
          fetch("/api/billing/subscription"),
          fetch("/api/billing/invoices"),
        ]);
        if (subRes.ok) {
          const data = await subRes.json();
          setBilling(data);
        }
        if (invRes.ok) {
          const data = await invRes.json();
          setInvoices(data.invoices ?? []);
        }
      } catch (err) {
        console.error("Billing load error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleCancel() {
    setCancelling(true);
    try {
      const res  = await fetch("/api/billing/subscription", { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setBilling((prev) => ({
          ...prev,
          subscription: {
            ...prev?.subscription,
            status:            "cancelled",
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

  // Derived values
  const sub        = billing?.subscription ?? {};
  const pkg        = billing?.package      ?? {};
  const payment    = billing?.payment      ?? {};
  const trialEndsAt = billing?.trialEndsAt;
  const isActive   = sub.status === "active" || (!sub.status && (pkg.slug === "paid" || !!payment.paidAt));
  const isTrial    = pkg?.isTrial === true;
  const planId     = sub.planId  ?? payment.planId ?? null;
  const billingCycle = sub.billing ?? payment.billing ?? null;
  const periodEnd  = sub.currentPeriodEnd ?? trialEndsAt ?? null;
  const hasAnyPlan = isActive || isTrial;

  const displayName = hasAnyPlan
    ? (isTrial ? `${APP_CONFIG.appName} Trial` : planDisplayName(planId, billingCycle))
    : "Free Plan";

  // Price display from invoices (last paid amount)
  const lastInvoice  = invoices[0] ?? null;
  const priceDisplay = lastInvoice
    ? formatAmount(lastInvoice.amount, lastInvoice.currency)
    : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10 w-full max-w-[1280px]">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-[13px] font-medium ${
          toast.type === "error"
            ? "bg-red-50 text-red-700 border border-red-200"
            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
        }`}>
          {toast.type === "error" ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      {showCancel && (
        <CancelModal
          periodEnd={periodEnd}
          onConfirm={handleCancel}
          onClose={() => setShowCancel(false)}
          cancelling={cancelling}
        />
      )}

      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 px-6 md:px-8 py-7 text-white shadow-lg shadow-blue-500/20">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-12 w-56 h-56 bg-violet-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 text-blue-100/90 text-[12px] font-medium mb-2">
            <CreditCard className="w-3.5 h-3.5" />
            <span>Subscription</span>
          </div>
          <h1 className="text-[26px] md:text-[30px] font-semibold tracking-tight leading-tight">
            Billing &amp; payments
          </h1>
          <p className="text-blue-100/90 mt-1 text-[14px]">
            Manage your plan, payment method, and history.
          </p>
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* ── Plan card ── */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 via-indigo-50 to-violet-50 p-6 md:p-7">
          <div className="absolute top-0 right-0 p-6 opacity-[0.06]">
            <Zap className="w-32 h-32 text-blue-700 fill-current" />
          </div>
          <div className="relative">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <StatusBadge
                status={sub.status ?? (isActive ? "active" : null)}
                cancelAtPeriodEnd={sub.cancelAtPeriodEnd}
              />
              {priceDisplay && (
                <div className="text-right">
                  <span className="text-[26px] font-semibold text-slate-900 tabular-nums">
                    {priceDisplay}
                  </span>
                  <span className="text-[13px] text-slate-500 font-medium">
                    /{billingCycle === "yearly" ? "year" : "month"}
                  </span>
                </div>
              )}
            </div>

            <h2 className="text-[22px] font-semibold text-slate-900 tracking-tight">
              {displayName}
            </h2>

            {periodEnd && (
              <p className="text-slate-600 mt-1.5 text-[13px]">
                {sub.cancelAtPeriodEnd
                  ? `Access until ${formatDate(periodEnd)}.`
                  : isActive
                    ? `Renews on ${formatDate(periodEnd)}.`
                    : `Expires on ${formatDate(periodEnd)}.`}
              </p>
            )}

            {isActive && !isTrial && (
              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {["Unlimited custom domains", "Premium templates", "HD image exports", "Priority support 24/7"].map(
                  (feat) => (
                    <li key={feat} className="flex items-center gap-2 text-[13px] text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      {feat}
                    </li>
                  )
                )}
              </ul>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              {!hasAnyPlan || isTrial ? (
                <button
                  onClick={() => router.push("/dashboard/pricing")}
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold transition-colors shadow-sm shadow-blue-500/25"
                >
                  Upgrade plan
                </button>
              ) : (
                <>
                  {billingCycle === "monthly" && !sub.cancelAtPeriodEnd && (
                    <button
                      onClick={() => router.push("/dashboard/pricing")}
                      className="inline-flex items-center gap-1.5 h-10 px-5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold transition-colors shadow-sm shadow-blue-500/25"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Switch to yearly
                    </button>
                  )}
                  {isActive && !sub.cancelAtPeriodEnd && (
                    <button
                      onClick={() => setShowCancel(true)}
                      className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-white border border-slate-200 hover:border-red-300 hover:text-red-600 text-slate-700 text-[13px] font-medium transition-colors"
                    >
                      Cancel plan
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── Side cards ── */}
        <div className="space-y-5">
          {/* Payment method (static — Razorpay manages the card) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-semibold text-slate-900">Payment method</h3>
              <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-500 flex items-center justify-center">
                <CreditCard className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-md border border-slate-200 bg-slate-50">
              <div className="w-10 h-7 bg-white border border-slate-200 rounded flex items-center justify-center shrink-0">
                <span className="font-black text-blue-700 text-[10px] tracking-tighter italic">RZP</span>
              </div>
              <div className="min-w-0">
                <p className="font-medium text-slate-900 text-[13px]">Razorpay</p>
                <p className="text-[11px] text-slate-500">Managed securely by Razorpay</p>
              </div>
            </div>
          </div>

          {/* Support */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-[15px] font-semibold text-slate-900 mb-1">Need help?</h3>
            <p className="text-[13px] text-slate-500 leading-relaxed mb-3">
              Questions about invoices or your subscription? Our team is here.
            </p>
            <a
              href={`mailto:support@${APP_CONFIG.brandDomain || "portfolify.io"}`}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-semibold transition-colors"
            >
              Contact support
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* ── Billing history ── */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-[15px] font-semibold text-slate-900">Billing history</h2>
          <p className="text-[13px] text-slate-500 mt-0.5">Download invoices and review past charges.</p>
        </div>

        {invoices.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-[13px] text-slate-400">No invoices yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="bg-slate-50 text-slate-500">
                  <th className="text-left px-5 py-3 font-medium">Date</th>
                  <th className="text-left px-5 py-3 font-medium">Invoice #</th>
                  <th className="text-left px-5 py-3 font-medium">Description</th>
                  <th className="text-left px-5 py-3 font-medium">Amount</th>
                  <th className="text-left px-5 py-3 font-medium">Status</th>
                  <th className="text-right px-5 py-3 font-medium">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv._id} className="border-t border-slate-100 hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 text-slate-900 font-medium whitespace-nowrap">
                      {formatDate(inv.paidAt)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 font-mono text-[12px]">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{inv.description}</td>
                    <td className="px-5 py-3.5 text-slate-900 font-semibold tabular-nums whitespace-nowrap">
                      {formatAmount(inv.amount, inv.currency)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ring-1 ${
                        inv.status === "paid"
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                          : inv.status === "refunded"
                            ? "bg-amber-50 text-amber-700 ring-amber-200"
                            : "bg-red-50 text-red-700 ring-red-200"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          inv.status === "paid"
                            ? "bg-emerald-500"
                            : inv.status === "refunded"
                              ? "bg-amber-500"
                              : "bg-red-500"
                        }`} />
                        {capitalize(inv.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <a
                        href={`/api/billing/invoices/${inv._id}/download`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 rounded-md border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-500 hover:text-blue-600 flex items-center justify-center ml-auto transition-colors"
                        title={`Download ${inv.invoiceNumber}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
