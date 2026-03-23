"use client";

import { useMemo, useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Loader2,
  ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const errorParam = searchParams.get("error");

  const externalError = useMemo(() => {
    if (!errorParam) return "";
    if (errorParam === "AccessDenied") {
      return "Access to your Google account was denied. Please try again and accept the permissions.";
    }
    if (errorParam === "Configuration") {
      return "Sign-in is not configured on this server (missing auth secret). If you run the app locally, set NEXTAUTH_SECRET in .env.local.";
    }
    return "Something went wrong while signing you in. Please try again.";
  }, [errorParam]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex flex-1 w-full min-h-0 flex-col items-center justify-start px-4 pb-12 pt-1 sm:pb-16">
      <div className="relative w-full max-w-[420px]">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-8 shadow-xl shadow-[var(--color-ink)]/[0.04] backdrop-blur-md dark:bg-[var(--color-surface-elevated)]/95 dark:shadow-black/20 md:p-9">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-accent-muted)] text-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/20">
              <Briefcase className="h-7 w-7" strokeWidth={1.75} aria-hidden />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] md:text-[1.65rem]">
              Welcome back
            </h1>
            <p className="mt-2 max-w-[32ch] text-sm leading-relaxed text-[var(--color-muted)]">
              Sign in with Google to manage your portfolio, templates, and
              public link.
            </p>
          </div>

          {externalError ? (
            <div
              role="alert"
              className="mb-6 flex gap-3 rounded-xl border border-[var(--color-danger)]/25 bg-[var(--color-danger)]/[0.08] px-4 py-3 text-sm text-[var(--color-danger)] dark:bg-[var(--color-danger)]/15"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                strokeWidth={2}
                aria-hidden
              />
              <span className="leading-snug">{externalError}</span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            aria-busy={loading}
            className="group relative flex w-full items-center justify-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3.5 text-sm font-semibold text-[var(--color-ink)] shadow-sm transition-all hover:border-[var(--color-muted)]/40 hover:bg-[var(--color-subtle)] hover:shadow-md active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60 dark:bg-[var(--color-subtle)] dark:hover:bg-[var(--color-border)]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)] dark:focus-visible:ring-offset-[var(--color-surface-elevated)]"
          >
            {loading ? (
              <Loader2
                className="h-5 w-5 shrink-0 animate-spin text-[var(--color-muted)]"
                aria-hidden
              />
            ) : (
              <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                aria-hidden
              >
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            <span>{loading ? "Opening Google…" : "Continue with Google"}</span>
          </button>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-[var(--color-subtle)]/80 px-3.5 py-3 text-xs leading-relaxed text-[var(--color-muted)] dark:bg-[var(--color-subtle)]/50">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
              strokeWidth={2}
              aria-hidden
            />
            <span>
              We only use your account to identify you. You can revoke access
              anytime from your Google security settings.
            </span>
          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-[var(--color-muted)]">
            By continuing, you agree to our{" "}
            <a
              href="#"
              className="font-medium text-[var(--color-ink)] underline-offset-2 hover:text-[var(--color-accent)] hover:underline"
            >
              Terms
            </a>{" "}
            and{" "}
            <a
              href="#"
              className="font-medium text-[var(--color-ink)] underline-offset-2 hover:text-[var(--color-accent)] hover:underline"
            >
              Privacy Policy
            </a>
            .
          </p>
        </div>

        <p className="mt-8 text-center text-sm text-[var(--color-muted)]">
          New here?{" "}
          <Link
            href="/"
            className="font-semibold text-[var(--color-accent)] underline-offset-2 hover:underline"
          >
            Create a portfolio
          </Link>
        </p>
      </div>
    </div>
  );
}
