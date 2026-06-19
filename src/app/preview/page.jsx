'use client';
import { useState, useEffect, Suspense } from "react";
import { useTheme } from "next-themes";
import { getTemplateComponent } from "@/lib/template-registry-dynamic";

function PreviewContent() {
  const { setTheme } = useTheme();
  const [portfolio, setPortfolio] = useState(null);
  const [customization, setCustomization] = useState({});
  const [machineName, setMachineName] = useState("elegance");

  // Portfolios are always shown in light mode
  useEffect(() => { setTheme("light"); }, [setTheme]);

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

  const TemplatePreview = getTemplateComponent(machineName) || getTemplateComponent("elegance");

  if (!portfolio) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-5 h-5 rounded-full border-2 border-stone-300 border-t-stone-600 animate-spin" />
      </div>
    );
  }

  return TemplatePreview ? (
    <TemplatePreview portfolio={portfolio} customization={customization} />
  ) : null;
}

export default function PreviewPage() {
  return (
    <Suspense>
      <PreviewContent />
    </Suspense>
  );
}
