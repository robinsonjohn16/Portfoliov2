'use client';
import { useState, useEffect, Suspense, lazy } from "react";
import { hasActiveAccess } from "@/lib/plans";

// We keep a small cache so we don't recreate the lazy component on every render
const previewComponentsCache = {};
function getPreviewComponent(key) {
  if (!previewComponentsCache[key]) {
    previewComponentsCache[key] = lazy(() =>
      import(`@/components/templates/${key}/preview`).catch(() =>
        import(`@/components/templates/elegance/preview`)
      )
    );
  }
  return previewComponentsCache[key];
}

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-stone-950">
      <div className="w-5 h-5 rounded-full border-2 border-stone-300 dark:border-stone-600 border-t-stone-600 dark:border-t-stone-300 animate-spin" />
    </div>
  );
}

function SubscriptionNeeded() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-stone-950 p-6">
      <div className="max-w-xs text-center">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Subscription needed</h2>
        <p className="mt-2 text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed">
          Your trial has ended. Templates stop rendering until you subscribe.
        </p>
        <a
          href="/dashboard/pricing"
          target="_top"
          className="inline-block mt-4 px-4 py-2 rounded-[10px] bg-[#4f5fe0] text-white text-[13px] font-bold"
        >
          View plans
        </a>
      </div>
    </div>
  );
}

function PreviewContent() {
  const [portfolio, setPortfolio] = useState(null);
  const [customization, setCustomization] = useState({});
  const [machineName, setMachineName] = useState("elegance");
  // null = checking, true/false = resolved
  const [accessOk, setAccessOk] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type !== "PREVIEW_UPDATE") return;
      const { portfolio: p, customization: c, machineName: m } = e.data;
      if (p !== undefined) setPortfolio(p);
      if (c !== undefined) setCustomization(c ?? {});
      if (m !== undefined) setMachineName(m || "elegance");
    };
    window.addEventListener("message", handler);
    // Listener is now registered — tell the parent we're ready to receive data.
    // This avoids the race where onLoad fires before this useEffect runs.
    window.parent.postMessage({ type: "PREVIEW_READY" }, window.location.origin);
    return () => window.removeEventListener("message", handler);
  }, []);

  useEffect(() => {
    fetch("/api/billing/subscription")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) =>
        setAccessOk(
          hasActiveAccess({
            package: data?.package,
            subscription: data?.subscription,
            payment: data?.payment,
            trialEndsAt: data?.trialEndsAt,
          })
        )
      )
      .catch(() => setAccessOk(false));
  }, []);

  if (accessOk === false) return <SubscriptionNeeded />;
  if (!portfolio || accessOk === null) return <Spinner />;

  const templateKey = machineName?.trim()?.toLowerCase() || "elegance";
  const TemplatePreview = getPreviewComponent(templateKey);

  return (
    <Suspense fallback={<Spinner />}>
      <TemplatePreview portfolio={portfolio} customization={customization} />
    </Suspense>
  );
}

export default function PreviewPage() {
  return (
    <Suspense>
      <PreviewContent />
    </Suspense>
  );
}
