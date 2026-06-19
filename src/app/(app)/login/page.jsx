"use client";

import { useMemo, useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  ShieldCheck,
} from "lucide-react";

function GoogleIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function Alert({ type = "error", children }) {
  const styles =
    type === "success"
      ? "border-[var(--color-success)]/25 bg-[var(--color-success)]/[0.08] text-[var(--color-success)]"
      : "border-[var(--color-danger)]/25 bg-[var(--color-danger)]/[0.08] text-[var(--color-danger)]";
  const Icon = type === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div role="alert" className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${styles}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
      <span className="leading-snug">{children}</span>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard/overview";
  const errorParam = searchParams.get("error");

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const urlError = useMemo(() => {
    if (!errorParam) return "";
    const map = {
      AccessDenied: "Access to your Google account was denied. Please try again.",
      Configuration: "Sign-in is not configured on this server. Set NEXTAUTH_SECRET in .env.local.",
      UserNotRegistered: "No account found for this email.",
      AccountDisabled: "Your account is currently disabled. Please contact support.",
      EmailNotVerified: "Please verify your email before signing in.",
      CredentialsSignin: "Invalid email or password.",
    };
    return map[errorParam] || "Something went wrong. Please try again.";
  }, [errorParam]);

  const handleEmailSignIn = async (e) => {
    e.preventDefault();
    setFormError("");
    setPendingEmail("");
    setResendSuccess(false);
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
        callbackUrl,
      });
      if (res?.error) {
        if (res.error === "EmailNotVerified") {
          setFormError("Your email isn't verified yet. Check your inbox or resend the link below.");
          setPendingEmail(email);
        } else if (res.error === "AccountDisabled") {
          setFormError("Your account is currently disabled. Please contact support.");
        } else {
          setFormError("Invalid email or password.");
        }
      } else if (res?.ok) {
        router.push(callbackUrl);
      }
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!pendingEmail || resendLoading) return;
    setResendLoading(true);
    try {
      await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail }),
      });
      setResendSuccess(true);
    } catch {
      // silent — don't reveal email existence
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="relative flex flex-1 w-full min-h-0 flex-col items-center justify-start px-4 pb-12 pt-1 sm:pb-16">
      <div className="relative w-full max-w-[420px]">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-8 shadow-xl shadow-[var(--color-ink)]/[0.04] backdrop-blur-md dark:bg-[var(--color-surface-elevated)]/95 dark:shadow-black/20 md:p-9">

          {/* Header */}
          <div className="mb-7 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-accent-muted)] text-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/20">
              <Briefcase className="h-7 w-7" strokeWidth={1.75} aria-hidden />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] md:text-[1.65rem]">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-muted)]">
              Sign in to manage your portfolio.
            </p>
          </div>

          {/* URL error */}
          {urlError && !formError && (
            <div className="mb-5">
              <Alert type="error">{urlError}</Alert>
            </div>
          )}

          {/* Form error */}
          {formError && (
            <div className="mb-5 space-y-2">
              <Alert type="error">{formError}</Alert>
              {pendingEmail && !resendSuccess && (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendLoading}
                  className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent)] hover:underline disabled:opacity-60"
                >
                  {resendLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
                  Resend verification email
                </button>
              )}
              {resendSuccess && (
                <p className="flex items-center gap-1.5 text-xs text-[var(--color-success)]">
                  <CheckCircle2 className="h-3 w-3" /> Sent — check your inbox.
                </p>
              )}
            </div>
          )}

          {/* Email/password form */}
          <form onSubmit={handleEmailSignIn} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[var(--color-ink)] mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent transition-shadow"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[var(--color-ink)] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 pr-10 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent transition-shadow"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[var(--color-accent)] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--color-accent-hover)] active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none transition-all flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--color-border)]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[var(--color-surface)] px-3 text-xs text-[var(--color-muted)]">or</span>
            </div>
          </div>

          {/* Google */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="group relative flex w-full items-center justify-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-ink)] shadow-sm transition-all hover:border-[var(--color-muted)]/40 hover:bg-[var(--color-subtle)] hover:shadow-md active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin text-[var(--color-muted)]" aria-hidden />
            ) : (
              <GoogleIcon className="h-5 w-5 shrink-0" />
            )}
            Continue with Google
          </button>

          {/* Trust note */}
          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-[var(--color-subtle)]/80 px-3.5 py-3 text-xs leading-relaxed text-[var(--color-muted)] dark:bg-[var(--color-subtle)]/50">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" strokeWidth={2} aria-hidden />
            <span>Your data is secure. We never share your information with third parties.</span>
          </div>

          <p className="mt-5 text-center text-xs leading-relaxed text-[var(--color-muted)]">
            By continuing, you agree to our{" "}
            <a href="#" className="font-medium text-[var(--color-ink)] underline-offset-2 hover:text-[var(--color-accent)] hover:underline">Terms</a>{" "}
            and{" "}
            <a href="#" className="font-medium text-[var(--color-ink)] underline-offset-2 hover:text-[var(--color-accent)] hover:underline">Privacy Policy</a>.
          </p>
        </div>

        <p className="mt-8 text-center text-sm text-[var(--color-muted)]">
          New here?{" "}
          <Link
            href="/"
            className="font-semibold text-[var(--color-accent)] underline-offset-2 hover:underline"
          >
            Create your portfolio
          </Link>
        </p>
      </div>
    </div>
  );
}
