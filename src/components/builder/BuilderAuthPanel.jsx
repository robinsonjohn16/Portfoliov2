"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  X,
  Rocket,
  Mail,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { STORAGE_KEYS } from "@/lib/config";

const PENDING_KEY = STORAGE_KEYS.pendingPortfolio;
const CODE_LENGTH = 6;

function GoogleSvg() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

/**
 * Publish-modal auth: create account only (+ Google).
 * Existing accounts are directed to /login.
 */
export default function BuilderAuthPanel({
  onClose,
  onSaveAndSignIn,
  onCredentialsSignIn,
  embedded = false,
  validateBeforeAuth,
  buildPendingPayload,
}) {
  const [step, setStep] = useState("auth");
  const [authLoading, setAuthLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [authError, setAuthError] = useState("");
  const [accountExists, setAccountExists] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPw, setRegPw] = useState("");

  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendNotice, setResendNotice] = useState("");
  const inputsRef = useRef([]);

  const code = digits.join("");
  const codeComplete = code.length === CODE_LENGTH;

  const assertReady = () => {
    if (typeof validateBeforeAuth === "function" && !validateBeforeAuth()) {
      setAuthError("Choose a valid subdomain first.");
      setAccountExists(false);
      return false;
    }
    return true;
  };

  const persistPending = () => {
    if (typeof buildPendingPayload !== "function") return;
    try {
      const payload = buildPendingPayload();
      if (payload) localStorage.setItem(PENDING_KEY, JSON.stringify(payload));
    } catch {
      /* ignore */
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAccountExists(false);
    if (!assertReady()) return;
    if (regPw.length < 8) {
      setAuthError("Password must be at least 8 characters.");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, email: regEmail, password: regPw }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409 || data.code === "ACCOUNT_EXISTS") {
          setAccountExists(true);
          setAuthError("An account with this email already exists. Please log in.");
          persistPending();
        } else {
          setAuthError(data.error || "Something went wrong.");
        }
        return;
      }
      setStep("verify");
      setDigits(Array(CODE_LENGTH).fill(""));
      setVerifyError("");
      setResendNotice("We sent a 6-digit code to your email.");
      setTimeout(() => inputsRef.current[0]?.focus(), 50);
    } catch {
      setAuthError("Something went wrong. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const submitCode = async (fullCode) => {
    if (verifyLoading) return;
    setVerifyError("");
    setResendNotice("");
    setVerifyLoading(true);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: regEmail, code: fullCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVerifyError(data.error || "Couldn't verify the code.");
        setVerifyLoading(false);
        return;
      }
      await onCredentialsSignIn(regEmail, regPw);
    } catch {
      setVerifyError("Something went wrong. Please try again.");
      setVerifyLoading(false);
    }
  };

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
    if (value.length === CODE_LENGTH) {
      const next = value.split("").slice(0, CODE_LENGTH);
      setDigits(next);
      inputsRef.current[CODE_LENGTH - 1]?.focus();
      submitCode(next.join(""));
      return;
    }
    setDigitAt(index, value[0]);
    if (index < CODE_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    } else {
      const next = [...digits];
      next[index] = value[0];
      submitCode(next.join(""));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) inputsRef.current[index - 1]?.focus();
    if (e.key === "ArrowRight" && index < CODE_LENGTH - 1) inputsRef.current[index + 1]?.focus();
  };

  const handleCodePaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!text) return;
    e.preventDefault();
    const next = text.slice(0, CODE_LENGTH).split("");
    while (next.length < CODE_LENGTH) next.push("");
    setDigits(next);
    const focusIndex = Math.min(text.length, CODE_LENGTH - 1);
    inputsRef.current[focusIndex]?.focus();
    if (next.every(Boolean)) submitCode(next.join(""));
  };

  const handleResendCode = async () => {
    if (!regEmail || resendLoading) return;
    setResendNotice("");
    setVerifyError("");
    setResendLoading(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: regEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVerifyError(data.error || "Couldn't resend the code.");
      } else {
        setResendNotice("New code sent — check your inbox.");
        setDigits(Array(CODE_LENGTH).fill(""));
        inputsRef.current[0]?.focus();
      }
    } catch {
      setVerifyError("Something went wrong. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  const loginHref = `/login?callbackUrl=${encodeURIComponent("/builder?pending=1")}${
    regEmail ? `&email=${encodeURIComponent(regEmail)}` : ""
  }`;

  const fieldCls =
    "w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-2 text-sm text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow";
  const labelCls = "block text-[11px] font-semibold text-stone-600 dark:text-stone-400 mb-0.5 px-0.5";
  const eyeBtnCls =
    "absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors";

  if (step === "verify") {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-50 tracking-tight">
            Verify your email
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            Code sent to{" "}
            <span className="font-semibold text-stone-700 dark:text-stone-300">{regEmail}</span>
          </p>
        </div>

        {resendNotice && !verifyError && (
          <div className="flex gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2.5 text-sm">
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="text-emerald-700 dark:text-emerald-300 leading-relaxed">{resendNotice}</span>
          </div>
        )}

        {verifyError && (
          <div className="flex gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3 py-2.5 text-sm">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
            <span className="text-red-700 dark:text-red-400 leading-relaxed">{verifyError}</span>
          </div>
        )}

        <div onPaste={handleCodePaste} className="flex justify-between gap-2">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                inputsRef.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="\d*"
              maxLength={CODE_LENGTH}
              value={d}
              onChange={(e) => handleDigitChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onFocus={(e) => e.target.select()}
              disabled={verifyLoading}
              className="h-12 w-11 sm:h-14 sm:w-12 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-center text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow disabled:opacity-60"
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => submitCode(code)}
          disabled={verifyLoading || !codeComplete}
          className="group w-full flex items-center justify-center gap-2 bg-gradient-to-br from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white py-3 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-500/25 disabled:opacity-60 disabled:pointer-events-none transition-all"
        >
          {verifyLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
          Verify &amp; Publish
        </button>

        <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
          <button
            type="button"
            onClick={handleResendCode}
            disabled={resendLoading}
            className="flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-60"
          >
            {resendLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
            Resend code
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("auth");
              setVerifyError("");
              setResendNotice("");
              setDigits(Array(CODE_LENGTH).fill(""));
            }}
            className="font-medium hover:text-stone-700 dark:hover:text-stone-200"
          >
            ← Different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {!embedded && (
        <div className="relative mb-1">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-0 right-0 p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
          <h2 className="text-lg font-bold text-stone-900 dark:text-stone-50 tracking-tight pr-8">
            Create your account
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Save your work and claim your subdomain.
          </p>
        </div>
      )}

      {/* Google first — visible without scrolling */}
      <button
        type="button"
        disabled={authLoading}
        onClick={() => {
          if (!assertReady()) return;
          onSaveAndSignIn("google");
        }}
        className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 transition-all text-stone-800 dark:text-stone-100 text-sm font-semibold shadow-sm disabled:opacity-60"
      >
        <GoogleSvg />
        Continue with Google
      </button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-stone-200 dark:border-stone-800" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white dark:bg-stone-950 px-3 text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
            or email
          </span>
        </div>
      </div>

      {authError && (
        <div className="flex gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3 py-2.5 text-sm">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
          <div className="min-w-0 flex-1 space-y-1">
            <span className="text-red-700 dark:text-red-400 leading-snug block text-[13px]">{authError}</span>
            {accountExists && (
              <Link
                href={loginHref}
                className="inline-flex text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Log in instead →
              </Link>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-2" noValidate>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={labelCls}>Full name</label>
            <input
              type="text"
              placeholder="Jane Doe"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              required
              className={fieldCls}
              autoComplete="name"
            />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={regEmail}
              onChange={(e) => {
                setRegEmail(e.target.value);
                setAccountExists(false);
                setAuthError("");
              }}
              required
              className={fieldCls}
              autoComplete="email"
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Password</label>
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              placeholder="At least 8 characters"
              value={regPw}
              onChange={(e) => setRegPw(e.target.value)}
              required
              className={`${fieldCls} pr-10`}
              autoComplete="new-password"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPw((v) => !v)}
              className={eyeBtnCls}
              aria-label={showPw ? "Hide password" : "Show password"}
            >
              {showPw ? <EyeOff className="h-4 w-4" strokeWidth={1.75} /> : <Eye className="h-4 w-4" strokeWidth={1.75} />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={authLoading}
          className="group w-full flex items-center justify-center gap-2 bg-gradient-to-br from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white py-2.5 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-500/25 disabled:opacity-60 disabled:pointer-events-none transition-all"
        >
          {authLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
          Create account &amp; publish
        </button>
      </form>

      <p className="text-center text-[11px] text-stone-500 dark:text-stone-400">
        Already have an account?{" "}
        <Link
          href={loginHref}
          onClick={persistPending}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          Log in
        </Link>
        {" · "}
        <Link href="/terms" className="underline-offset-2 hover:underline">
          Terms
        </Link>
        {" · "}
        <Link href="/privacy" className="underline-offset-2 hover:underline">
          Privacy
        </Link>
      </p>
    </div>
  );
}
