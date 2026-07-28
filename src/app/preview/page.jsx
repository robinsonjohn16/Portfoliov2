'use client';
import { useState, useEffect, Suspense, lazy } from "react";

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

function PreviewContent() {
  const [portfolio, setPortfolio] = useState(null);
  const [customization, setCustomization] = useState({});
  const [machineName, setMachineName] = useState("elegance");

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

  if (!portfolio) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-stone-950">
        <div className="w-5 h-5 rounded-full border-2 border-stone-300 dark:border-stone-600 border-t-stone-600 dark:border-t-stone-300 animate-spin" />
      </div>
    );
  }

  const templateKey = machineName?.trim()?.toLowerCase() || "elegance";
  const TemplatePreview = getPreviewComponent(templateKey);

  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-stone-950">
        <div className="w-5 h-5 rounded-full border-2 border-stone-300 dark:border-stone-600 border-t-stone-600 dark:border-t-stone-300 animate-spin" />
      </div>
    }>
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
