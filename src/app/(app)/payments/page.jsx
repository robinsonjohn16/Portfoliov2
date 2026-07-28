"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, Crown, Loader2, ShieldCheck } from "lucide-react";
import { getTemplateById } from "@/lib/templates";
import { APP_CONFIG } from "@/lib/config";

function PaymentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template");
  const template = getTemplateById(templateId);

  return (
    <>
      <div className="mk-wrap">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn btn-ghost"
          style={{ marginBottom: 24, height: "auto", padding: "8px 14px" }}
        >
          <ArrowLeft size={15} strokeWidth={2.25} aria-hidden="true" />
          Back to templates
        </button>

        <div className="mk-pay-grid">
          <div>
            <span className="mono-label accent" style={{ display: "inline-flex", gap: 8, marginBottom: 14 }}>
              <Crown size={13} strokeWidth={2.25} aria-hidden="true" />
              Premium template
            </span>
            <h1 className="section-title" style={{ fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)" }}>
              {template?.name || "Premium Template"}
            </h1>
            <p className="mk-hero-lede" style={{ margin: "12px 0 22px", textAlign: "left" }}>
              Unlock this exclusive design and elevate your professional presence.
            </p>
            <div className="mk-tpl" style={{ maxWidth: 520 }}>
              <div className="mk-tpl-media">
                <img
                  src={template?.image || "https://picsum.photos/seed/premium/800/600"}
                  alt="Premium template preview"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>

          <div className="mk-panel">
            <h2 className="section-title" style={{ fontSize: "1.4rem", marginBottom: 18 }}>
              Choose your plan
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 22 }}>
              <label className="mk-contact-item" style={{ cursor: "pointer", alignItems: "flex-start" }}>
                <input type="radio" name="plan" defaultChecked style={{ marginTop: 4 }} />
                <div style={{ flex: 1 }}>
                  <strong style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <span>Single template</span>
                    <span>$19</span>
                  </strong>
                  <span>
                    Lifetime access to {template?.name || "this template"} and future updates.
                  </span>
                </div>
              </label>

              <label className="mk-contact-item" style={{ cursor: "pointer", alignItems: "flex-start" }}>
                <input type="radio" name="plan" style={{ marginTop: 4 }} />
                <div style={{ flex: 1 }}>
                  <strong style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <span>Pro subscription</span>
                    <span>$9/mo</span>
                  </strong>
                  <span>All premium templates, custom domains, and analytics.</span>
                </div>
              </label>
            </div>

            <ul className="aw-price-list" style={{ marginBottom: 22 }}>
              {[
                "Fully customizable layout & colors",
                `Remove ${APP_CONFIG.appName} branding`,
                "SEO optimization tools",
                "Priority email support",
              ].map((feature) => (
                <li key={feature}>
                  <Check size={16} strokeWidth={2.25} aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: "100%" }}
              onClick={() => router.push("/builder")}
            >
              Continue to payment
            </button>

            <p className="mk-form-note" style={{ marginTop: 16, display: "flex", gap: 8, justifyContent: "center", alignItems: "center" }}>
              <ShieldCheck size={14} strokeWidth={2} aria-hidden="true" />
              Secure payment powered by Stripe
            </p>

            <p className="mk-form-note" style={{ marginTop: 10, textAlign: "center" }}>
              Prefer plans first? <Link href="/pricing" style={{ color: "var(--color-signal)", fontWeight: 600 }}>See pricing</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default function PaymentsPageSuspense() {
  return (
    <Suspense
      fallback={
        <div className="mk-wrap" style={{ display: "grid", placeItems: "center", minHeight: 240 }}>
          <Loader2 className="h-6 w-6 animate-spin" style={{ color: "var(--color-steel)" }} />
        </div>
      }
    >
      <PaymentsPage />
    </Suspense>
  );
}
