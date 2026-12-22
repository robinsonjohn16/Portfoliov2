"use client";

import { Suspense, useMemo, useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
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

/** Only follow same-origin destinations — callbackUrl is attacker-controllable. */
function safeCallbackPath(raw) {
  const fallback = "/dashboard/overview";
  if (!raw) return fallback;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return fallback;
    // A path like //evil.com is an external URL to the router and next-auth
    return `${url.pathname.replace(/^\/+/, "/")}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const errorParam = searchParams.get("error");

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState(() => searchParams.get("email") || "");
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
    const destination = safeCallbackPath(callbackUrl);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
        callbackUrl: destination,
      });
      if (res?.error) {
        if (res.error === "EmailNotVerified") {
          setFormError("Your email isn't verified yet. Check your inbox or resend the link below.");
          setPendingEmail(email);
        } else if (res.error === "AccountDisabled") {
          setFormError("Your account is currently disabled. Please contact support.");
        } else if (res.error === "TooManyAttempts") {
          setFormError("Too many attempts. Please try again later.");
        } else {
          setFormError("Invalid email or password.");
        }
      } else if (res?.ok) {
        // No portfolio → builder so they can create a new one
        try {
          const pr = await fetch("/api/portfolios");
          const pdata = pr.ok ? await pr.json() : null;
          // Failed lookup isn't "no portfolio"; /builder?pending=1 must keep its query
          if (pdata && !pdata.portfolios?.length && !destination.startsWith("/builder")) {
            router.push("/builder?welcome=1");
            return;
          }
        } catch (_) {}
        router.push(destination);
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
      await signIn("google", { callbackUrl: safeCallbackPath(callbackUrl) });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!pendingEmail || resendLoading) return;
    setResendLoading(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFormError(data.error || "Could not resend the email. Please try again.");
        return;
      }
      setResendSuccess(true);
    } catch {
      setFormError("Could not resend the email. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="mk-auth">
      <div className="mk-panel">
        <header className="mk-auth-head">
          <span className="mono-label accent">
            <LogIn size={13} strokeWidth={2.25} aria-hidden="true" />
            Account
          </span>
          <h1 className="section-title">Sign in</h1>
          <p className="mk-hero-lede">
            Welcome back. Manage your portfolio in one place.
          </p>
        </header>

        {urlError && !formError && (
          <div style={{ marginBottom: 16 }}>
            <Alert type="error">{urlError}</Alert>
          </div>
        )}

        {formError && (
          <div style={{ marginBottom: 16 }}>
            <Alert type="error">{formError}</Alert>
            {pendingEmail && !resendSuccess && (
              <button
                type="button"
                onClick={handleResend}
                disabled={resendLoading}
                className="btn btn-ghost"
                style={{ marginTop: 10, fontSize: 12, height: "auto", padding: "6px 12px" }}
              >
                {resendLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
                Resend verification email
              </button>
            )}
            {resendSuccess && (
              <p className="mk-form-note" style={{ marginTop: 10, color: "var(--color-signal)", display: "flex", gap: 6, alignItems: "center" }}>
                <CheckCircle2 className="h-3 w-3" /> Sent — check your inbox.
              </p>
            )}
            {pendingEmail && (
              <p className="mk-form-note" style={{ marginTop: 10 }}>
                <Link
                  href={`/verify-email?email=${encodeURIComponent(pendingEmail)}`}
                  style={{ fontWeight: 600, color: "var(--color-signal)" }}
                >
                  Enter verification code
                </Link>
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleEmailSignIn} className="mk-form" noValidate>
          <div className="mk-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div className="mk-field">
            <label htmlFor="password">Password</label>
            <div style={{ position: "relative" }}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                style={{ paddingRight: 42 }}
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{
                  position: "absolute",
                  right: 8,
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: 0,
                  background: "transparent",
                  color: "var(--color-steel)",
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                  width: 32,
                  height: 32,
                }}
              >
                {showPassword ? <EyeOff className="h-4 w-4" strokeWidth={1.75} /> : <Eye className="h-4 w-4" strokeWidth={1.75} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: "100%" }}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign in
          </button>
        </form>

        <p className="mk-form-note" style={{ textAlign: "center", margin: "18px 0 12px" }}>or</p>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="btn btn-ghost"
          style={{ width: "100%" }}
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          ) : (
            <GoogleIcon className="h-5 w-5 shrink-0" />
          )}
          Continue with Google
        </button>

        <div className="mk-contact-item" style={{ marginTop: 22 }}>
          <ShieldCheck size={16} strokeWidth={2} aria-hidden />
          <span>Your data is secure. We never share your information with third parties.</span>
        </div>

        <p className="mk-form-note" style={{ textAlign: "center", marginTop: 18 }}>
          By continuing, you agree to our{" "}
          <Link href="/terms" style={{ fontWeight: 600, color: "var(--color-signal)" }}>
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" style={{ fontWeight: 600, color: "var(--color-signal)" }}>
            Privacy Policy
          </Link>
          .
        </p>
      </div>

      <p className="mk-form-note" style={{ textAlign: "center", marginTop: 22 }}>
        New here?{" "}
        <Link href="/#hero-cta" style={{ fontWeight: 600, color: "var(--color-signal)" }}>
          Create your portfolio
        </Link>
      </p>
    </div>
  );
}

export default function LoginPageSuspense() {
  return (
    <Suspense
      fallback={
        <div className="mk-auth">
          <div className="mk-panel" style={{ textAlign: "center" }}>
            <Loader2 className="mx-auto h-5 w-5 animate-spin" style={{ color: "var(--color-steel)" }} />
          </div>
        </div>
      }
    >
      <LoginPage />
    </Suspense>
  );
}
