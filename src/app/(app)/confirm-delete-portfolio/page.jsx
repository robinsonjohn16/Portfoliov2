"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import Link from "next/link";
import { Loader2, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";
import { dashBtnPrimary, dashBtnSecondary } from "@/components/dashboard/ui";
import { LoadingPage } from "@/components/ui/Loading";

function ConfirmDeleteInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const { status } = useSession();

  const [phase, setPhase] = useState("ready");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setPhase("error");
      setMessage("Missing confirmation token. Open the link from your email.");
    }
  }, [token]);

  async function confirmDelete() {
    if (!token || phase === "working") return;

    if (status === "unauthenticated") {
      const callback = `/confirm-delete-portfolio?token=${encodeURIComponent(token)}`;
      await signIn(undefined, { callbackUrl: callback });
      return;
    }

    setPhase("working");
    setMessage("");
    try {
      const res = await fetch("/api/portfolios/confirm-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPhase("error");
        setMessage(data.error || "Could not delete portfolio.");
        return;
      }
      setPhase("done");
      setMessage(data.message || "Portfolio deleted.");
      setTimeout(() => {
        router.replace(data.redirectTo || "/builder?deleted=1");
      }, 1200);
    } catch {
      setPhase("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="builder-card w-full max-w-md !p-8 text-center">
        <div
          className={`mx-auto mb-4 w-12 h-12 rounded-2xl flex items-center justify-center ${
            phase === "done"
              ? "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600"
              : "bg-rose-100 dark:bg-rose-500/15 text-rose-600"
          }`}
        >
          {phase === "done" ? <CheckCircle2 className="w-6 h-6" /> : <Trash2 className="w-6 h-6" />}
        </div>

        <h1 className="font-builder text-[22px] font-bold text-ink tracking-tight">
          {phase === "done" ? "Portfolio deleted" : "Confirm deletion"}
        </h1>
        <p className="mt-2 text-[13.5px] text-muted leading-relaxed">
          {phase === "done"
            ? "Your site and content are gone. Redirecting you to create a new portfolio…"
            : "This permanently removes your portfolio site, content, and analytics. This cannot be undone."}
        </p>

        {message && phase !== "done" && (
          <div
            className={`mt-4 flex gap-2 rounded-xl border px-3 py-2.5 text-left text-[13px] ${
              phase === "error"
                ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                : "border-border bg-subtle text-muted"
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>
        )}

        {phase !== "done" && (
          <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={confirmDelete}
              disabled={!token || phase === "working" || status === "loading"}
              className={`${dashBtnPrimary} flex-1 !h-11 !bg-rose-600 hover:!bg-rose-700 disabled:opacity-60`}
            >
              {phase === "working" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Deleting…
                </>
              ) : status === "unauthenticated" ? (
                "Sign in to confirm"
              ) : (
                "Delete portfolio"
              )}
            </button>
            <Link href="/dashboard/overview" className={`${dashBtnSecondary} flex-1 !h-11`}>
              Cancel
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ConfirmDeletePortfolioPage() {
  return (
    <Suspense fallback={<LoadingPage message="Loading…" />}>
      <ConfirmDeleteInner />
    </Suspense>
  );
}
