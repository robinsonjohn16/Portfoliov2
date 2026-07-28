"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
} from "lucide-react";

const CODE_LENGTH = 6;

function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);

  const [resendLoading, setResendLoading] = useState(false);
  const [resendNotice, setResendNotice] = useState("");

  const inputsRef = useRef([]);

  useEffect(() => {
    if (initialEmail && inputsRef.current[0]) {
      inputsRef.current[0].focus();
    }
  }, [initialEmail]);

  const code = digits.join("");
  const codeComplete = code.length === CODE_LENGTH;

  const setDigitAt = (index, value) => {
    setDigits((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleDigitChange = (index, raw) => {
    const value = raw.replace(/\D/g, "");
    if (!value) {
      setDigitAt(index, "");
      return;
    }
    // Paste of full code into a single input
    if (value.length === CODE_LENGTH) {
      const next = value.split("").slice(0, CODE_LENGTH);
      setDigits(next);
      inputsRef.current[CODE_LENGTH - 1]?.focus();
      return;
    }
    setDigitAt(index, value[0]);
    if (index < CODE_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!text) return;
    e.preventDefault();
    const next = text.slice(0, CODE_LENGTH).split("");
    while (next.length < CODE_LENGTH) next.push("");
    setDigits(next);
    const focusIndex = Math.min(text.length, CODE_LENGTH - 1);
    inputsRef.current[focusIndex]?.focus();
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!email || !codeComplete || loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Couldn't verify the code.");
        setLoading(false);
        return;
      }
      setVerified(true);
      setLoading(false);
      // Send them to sign in after a beat
      setTimeout(() => router.push(`/login?verified=1&email=${encodeURIComponent(email)}`), 1200);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  // Auto-submit once the user fills all 6 digits
  useEffect(() => {
    if (codeComplete && email && !loading && !verified) {
      handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeComplete]);

  const handleResend = async () => {
    if (!email || resendLoading) return;
    setResendNotice("");
    setError("");
    setResendLoading(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Couldn't resend the code.");
      } else {
        setResendNotice("New code sent — check your inbox.");
        setDigits(Array(CODE_LENGTH).fill(""));
        inputsRef.current[0]?.focus();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  if (verified) {
    return (
      <div className="mk-auth">
        <div className="mk-panel" style={{ textAlign: "center" }}>
          <div style={{ margin: "0 auto 20px", width: 56, height: 56, borderRadius: 16, display: "grid", placeItems: "center", background: "rgba(37,99,235,0.12)", color: "var(--color-signal)" }}>
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="section-title" style={{ fontSize: "1.55rem" }}>Email verified</h1>
          <p className="mk-hero-lede" style={{ marginTop: 10 }}>
            Your account is now active. Redirecting you to sign in…
          </p>
          <Loader2 className="mx-auto h-5 w-5 animate-spin" style={{ marginTop: 24, color: "var(--color-steel)" }} />
        </div>
      </div>
    );
  }

  return (
    <div className="mk-auth">
      <div className="mk-panel">
          <div style={{ marginBottom: 28, textAlign: "center" }}>
            <div style={{ margin: "0 auto 18px", width: 56, height: 56, borderRadius: 16, display: "grid", placeItems: "center", background: "rgba(37,99,235,0.12)", color: "var(--color-signal)" }}>
              <Mail className="h-7 w-7" strokeWidth={1.75} />
            </div>
            <h1 className="section-title" style={{ fontSize: "1.45rem" }}>Enter your verification code</h1>
            <p className="mk-hero-lede" style={{ marginTop: 8 }}>
              We sent a 6-digit code to your email. It expires in 15 minutes.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--color-ink)]">Verification code</label>
              <div className="flex justify-between gap-2" onPaste={handlePaste}>
                {digits.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => (inputsRef.current[i] = el)}
                    type="text"
                    inputMode="numeric"
                    pattern="\d*"
                    maxLength={CODE_LENGTH}
                    value={d}
                    onChange={(e) => handleDigitChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    onFocus={(e) => e.target.select()}
                    className="h-14 w-12 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-center text-2xl font-bold text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent"
                  />
                ))}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-danger)]/25 bg-[var(--color-danger)]/[0.08] px-3.5 py-3 text-sm text-[var(--color-danger)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {resendNotice && !error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-success)]/25 bg-[var(--color-success)]/[0.08] px-3.5 py-3 text-sm text-[var(--color-success)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{resendNotice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !codeComplete || !email}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-accent)] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--color-accent-hover)] disabled:opacity-60 disabled:pointer-events-none transition-all"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Verify email
            </button>
          </form>

          <div style={{ marginTop: 20, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <button
              type="button"
              onClick={handleResend}
              disabled={!email || resendLoading}
              className="btn btn-ghost"
              style={{ height: "auto", padding: "6px 12px", fontSize: 12 }}
            >
              {resendLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
              Resend code
            </button>
            <Link href="/login" className="mk-form-note" style={{ fontWeight: 600, color: "var(--color-signal)" }}>
              Back to sign in
            </Link>
          </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPageSuspense() {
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
      <VerifyEmailPage />
    </Suspense>
  );
}
