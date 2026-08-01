"use client";

import { useState } from "react";
import { NeshTemplateView } from "@/components/templates/nesh/template";
// Shared demo fixture — it already covers every field in the contract.
import { defaultPortfolio } from "@/components/templates/nimbus/defaultPortfolio";

/** Blank portfolio: the "nothing filled in yet" state must still render cleanly. */
const emptyPortfolio = { id: "demo-nesh-empty" };

export default function NeshDemoPage() {
  const [filled, setFilled] = useState(true);

  return (
    <>
      <button
        type="button"
        onClick={() => setFilled((v) => !v)}
        className="fixed bottom-4 right-4 z-[200] rounded-full bg-black px-4 py-2 text-xs font-semibold text-white shadow-lg"
      >
        {filled ? "Show empty portfolio" : "Show filled portfolio"}
      </button>
      <NeshTemplateView
        portfolio={filled ? defaultPortfolio : emptyPortfolio}
        isDarkMode={false}
        previewViewport={null}
      />
    </>
  );
}
