'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import {
  ChevronLeft,
  Monitor,
  Smartphone,
  Tablet,
  Eye,
  EyeOff,
  Rocket,
  User,
  Type,
  Code2,
  Briefcase,
  GraduationCap,
  Palette,
  LayoutTemplate,
  Sparkles,
  Plus,
  Trash2,
  X,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/Loading";
import { APP_CONFIG, STORAGE_KEYS } from "@/lib/config";
import { IPadMockup, IPhoneMockup } from "react-device-mockup";

const PENDING_KEY = STORAGE_KEYS.pendingPortfolio;

const BUILDER_DATA_KEY = STORAGE_KEYS.builderInitial;

const EDIT_SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "about", label: "About / Bio", icon: Type },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "theme", label: "Theme & Design", icon: Palette },
];

const defaultProfile = {
  fullName: "",
  professionalTitle: "",
  email: "",
  phone: "",
  location: "",
  profileImageUrl: null,
};

const normalizeMachineName = (value) =>
  (typeof value === "string" ? value.trim().toLowerCase() : "");

// ── Builder auth panel (sign-in / register to publish) ────────────────────────
const CODE_LENGTH = 6;

function BuilderAuthPanel({ onClose, subdomain, onSaveAndSignIn, onCredentialsSignIn }) {
  // step: "auth" (signin/register tabs) → "verify" (6-digit code entry)
  const [step, setStep] = useState("auth");
  const [tab, setTab] = useState("signin"); // "signin" | "register"
  const [authLoading, setAuthLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [authError, setAuthError] = useState("");

  // Sign-in fields
  const [siEmail, setSiEmail] = useState("");
  const [siPw, setSiPw] = useState("");

  // Register fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPw, setRegPw] = useState("");

  // Verify step
  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendNotice, setResendNotice] = useState("");
  const inputsRef = useRef([]);

  const code = digits.join("");
  const codeComplete = code.length === CODE_LENGTH;

  const switchTab = (t) => {
    setTab(t);
    setAuthError("");
    setShowPw(false);
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      await onCredentialsSignIn(siEmail, siPw);
      // redirect is true — page will navigate; this line rarely runs
    } catch {
      setAuthError("Something went wrong. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError("");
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
        setAuthError(data.error || "Something went wrong.");
        return;
      }
      // Success — move to code entry. Password stays in state for auto sign-in.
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
      // Verified — now sign in with the password the user just typed.
      // onCredentialsSignIn redirects to /builder?pending=1 which auto-publishes.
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
    if (!value) { setDigitAt(index, ""); return; }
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
      // Last digit filled — auto-submit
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

  const backToAuth = () => {
    setStep("auth");
    setVerifyError("");
    setResendNotice("");
    setDigits(Array(CODE_LENGTH).fill(""));
  };

  const GoogleSvg = () => (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );

  // ── Verify code step ────────────────────────────────────────────────────────
  if (step === "verify") {
    return (
      <>
        <div className="relative mb-5">
          <button
            onClick={onClose}
            className="absolute top-0 right-0 p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25 shrink-0">
              <Mail className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <div className="pt-0.5 pr-8">
              <h2 className="text-lg font-bold text-stone-900 tracking-tight">
                Verify your email
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Enter the 6-digit code we sent to{" "}
                <span className="font-semibold text-stone-700">{regEmail}</span>
              </p>
            </div>
          </div>
        </div>

        {resendNotice && !verifyError && (
          <div className="mb-4 flex gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm animate-in fade-in slide-in-from-top-1 duration-200">
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
            <span className="text-emerald-700 leading-relaxed">{resendNotice}</span>
          </div>
        )}

        {verifyError && (
          <div className="mb-4 flex gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm animate-in fade-in slide-in-from-top-1 duration-200">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
            <span className="text-red-700 leading-relaxed">{verifyError}</span>
          </div>
        )}

        <div onPaste={handleCodePaste} className="flex justify-between gap-2 mb-5">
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
              disabled={verifyLoading}
              className="h-14 w-12 rounded-xl border border-stone-200 bg-white text-center text-2xl font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow disabled:opacity-60"
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => submitCode(code)}
          disabled={verifyLoading || !codeComplete}
          className="group w-full flex items-center justify-center gap-2 bg-gradient-to-br from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white py-3 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none transition-all"
        >
          {verifyLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Rocket className="h-4 w-4" />
          )}
          Verify &amp; Publish
        </button>

        <div className="mt-5 flex items-center justify-between text-xs text-stone-500">
          <button
            type="button"
            onClick={handleResendCode}
            disabled={resendLoading}
            className="flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-700 hover:underline disabled:opacity-60"
          >
            {resendLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
            Resend code
          </button>
          <button
            type="button"
            onClick={backToAuth}
            className="font-medium text-stone-500 hover:text-stone-700"
          >
            ← Use a different email
          </button>
        </div>

        <p className="text-[11px] leading-relaxed text-stone-400 text-center mt-6">
          The code expires in 15 minutes.
        </p>
      </>
    );
  }

  // ── Auth (sign-in / register) step ──────────────────────────────────────────
  return (
    <>
      {/* Header */}
      <div className="relative mb-5">
        <button
          onClick={onClose}
          className="absolute top-0 right-0 p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25 shrink-0">
            <Rocket className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <div className="pt-0.5 pr-8">
            <h2 className="text-lg font-bold text-stone-900 tracking-tight">
              {tab === "signin" ? "Sign in to publish" : "Create your account"}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {tab === "signin" ? "Welcome back — let's get your portfolio live." : "Save your work and claim your subdomain."}
            </p>
          </div>
        </div>
      </div>

      {/* URL preview */}
      <div className="mb-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-2 px-1">
          Publishing to
        </p>
        <div className="flex items-stretch border border-stone-200 rounded-xl overflow-hidden bg-white">
          <div className="flex items-center px-3 bg-stone-50 border-r border-stone-200 text-xs font-mono text-stone-400">
            https://
          </div>
          <div className="flex-1 flex items-center px-3 py-2.5 min-w-0">
            <span className="font-mono text-sm font-semibold truncate text-indigo-600">
              {subdomain}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl border border-stone-200 bg-stone-50 p-1 mb-5">
        {["signin", "register"].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => switchTab(t)}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-all ${
              tab === t
                ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/60"
                : "text-stone-500 hover:text-stone-700"
            }`}
          >
            {t === "signin" ? "Sign In" : "Register"}
          </button>
        ))}
      </div>

      {/* Error */}
      {authError && (
        <div className="mb-4 flex gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm animate-in fade-in slide-in-from-top-1 duration-200">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
          <span className="text-red-700 leading-relaxed">{authError}</span>
        </div>
      )}

      {/* Sign-in form */}
      {tab === "signin" && (
        <form onSubmit={handleSignIn} className="space-y-3" noValidate>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5 px-1">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={siEmail}
              onChange={(e) => setSiEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5 px-1">Password</label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                placeholder="••••••••"
                value={siPw}
                onChange={(e) => setSiPw(e.target.value)}
                required
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 pr-10 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 transition-colors"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={authLoading}
            className="group w-full flex items-center justify-center gap-2 bg-gradient-to-br from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white py-3 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none transition-all !mt-4"
          >
            {authLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Rocket className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            )}
            Sign In &amp; Publish
          </button>
        </form>
      )}

      {/* Register form */}
      {tab === "register" && (
        <form onSubmit={handleRegister} className="space-y-3" noValidate>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5 px-1">Full name</label>
            <input
              type="text"
              placeholder="Jane Doe"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              required
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5 px-1">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5 px-1">Password</label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                placeholder="At least 8 characters"
                value={regPw}
                onChange={(e) => setRegPw(e.target.value)}
                required
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 pr-10 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 transition-colors"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={authLoading}
            className="group w-full flex items-center justify-center gap-2 bg-gradient-to-br from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white py-3 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none transition-all !mt-4"
          >
            {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            Send verification code
          </button>
        </form>
      )}

      {/* Divider */}
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-stone-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-stone-400">or continue with</span>
        </div>
      </div>

      {/* Google */}
      <button
        type="button"
        disabled={authLoading}
        onClick={() => onSaveAndSignIn("google")}
        className="w-full flex items-center justify-center gap-3 px-6 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 hover:border-stone-300 transition-all text-stone-700 text-sm font-semibold shadow-sm disabled:opacity-60 active:scale-[0.99]"
      >
        <GoogleSvg />
        Google
      </button>

      <p className="text-[11px] leading-relaxed text-stone-400 text-center mt-5">
        By continuing, you agree to our{" "}
        <a href="#" className="text-stone-600 hover:text-stone-900 underline-offset-2 hover:underline">Terms</a>{" "}
        and{" "}
        <a href="#" className="text-stone-600 hover:text-stone-900 underline-offset-2 hover:underline">Privacy Policy</a>.
      </p>
    </>
  );
}

export default function BuilderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status: sessionStatus } = useSession();
  const autoPubTriggered = useRef(false);

  const [selectedSection, setSelectedSection] = useState("profile");
  const [device, setDevice] = useState("desktop");
  const [previewVisible, setPreviewVisible] = useState(true);

  const containerRef = useRef(null);
  const [scale, setScale] = useState(() => {
    if (typeof window === "undefined") return 0.5;
    const w = Math.max(window.innerWidth - 256 - 48, 100);
    const h = Math.max(window.innerHeight - 64 - 96, 100);
    return Math.min(w / 1280, h / 800, 1);
  });

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setPreviewVisible(false);
    }
  }, []);

  const updateScale = useCallback(() => {
    if (!containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();
    if (!width || !height) return;
    const [tw, th] = device === "mobile" ? [450, 950] : device === "tablet" ? [880, 1250] : [1280, 800];
    setScale(Math.min((width - 64) / tw, (height - 64) / th, 1));
  }, [device]);

  useEffect(() => {
    updateScale();
    const obs = new ResizeObserver(updateScale);
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, [updateScale]);

  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("elegance");
  const [selectedMachineName, setSelectedMachineName] = useState("elegance");
  const [customization, setCustomization] = useState({
    primaryColor: "#d97706",
    secondaryColor: "#b45309",
    backgroundColor: "#faf9f6",
    textColor: "#1c1917",
    textMutedColor: "#78716c",
  });
  const [showTemplateChooser, setShowTemplateChooser] = useState(false);

  const [profile, setProfile] = useState(defaultProfile);
  const [about, setAbout] = useState({ bio: "", summary: "" });
  const [skills, setSkills] = useState([{ id: "1", name: "React", level: "Advanced" }, { id: "2", name: "Node.js", level: "Intermediate" }]);
  const [experience, setExperience] = useState([
    { id: "1", title: "Senior Designer", company: "Tech Inc.", period: "2021 – Present", description: "Led product redesign and design system." },
  ]);
  const [education, setEducation] = useState([
    { id: "1", school: "University of California", degree: "B.S. Computer Science", period: "2014 – 2018", details: "Dean's List, CS Club President." },
  ]);
  const [subdomain, setSubdomain] = useState("");

  // Publish state
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishedPortfolio, setPublishedPortfolio] = useState(null);

  const selectTemplate = (template) => {
    const machine = normalizeMachineName(template?.machineName) || "elegance";
    const templateId = template?._id?.toString?.() || machine;
    setSelectedTemplateId(templateId);
    setSelectedMachineName(machine);
    setCustomization((prev) => ({
      ...prev,
      ...(template?.defaultCustomization || {}),
    }));
  };

  const addItem = (setter, template) => {
    setter((prev) => [...prev, { ...template, id: String(Date.now()) }]);
  };
  const removeItem = (setter, id) => {
    setter((prev) => prev.filter((item) => item.id !== id));
  };
  const updateItem = (setter, id, field, value) => {
    setter((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => res.ok && res.json())
      .then((data) => {
        if (data?.templates?.length) setTemplates(data.templates);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!templates.length) return;

    const byId = templates.find(
      (t) => t?._id?.toString?.() === selectedTemplateId
    );
    const fallbackMachine =
      selectedTemplateId && selectedTemplateId.length !== 24
        ? normalizeMachineName(selectedTemplateId)
        : "";
    const resolved =
      normalizeMachineName(byId?.machineName) || fallbackMachine || "elegance";

    if (resolved !== selectedMachineName) {
      setSelectedMachineName(resolved);
    }
  }, [templates, selectedTemplateId, selectedMachineName]);

  // Hydrate from landing flow. Defer sessionStorage.removeItem so React Strict Mode's
  // mount → effect → unmount → remount does not wipe the payload before the real mount runs.
  useEffect(() => {
    let removeTimer;
    try {
      const raw = window.sessionStorage.getItem(BUILDER_DATA_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setProfile((prev) => ({
          ...prev,
          fullName: data.fullName ?? prev.fullName,
          professionalTitle: data.professionalTitle ?? prev.professionalTitle,
          email: data.email ?? prev.email,
          phone: data.phone ?? prev.phone,
          location: data.location ?? prev.location,
        }));
        if (data.aboutOrResume) {
          setAbout((prev) => ({ ...prev, bio: data.aboutOrResume, summary: data.aboutOrResume }));
        }
        if (data.subdomain != null) setSubdomain(data.subdomain);
        if (data.templateId != null) {
          const tid = typeof data.templateId === "string" ? data.templateId : data.templateId?.toString?.();
          setSelectedTemplateId(tid || "elegance");
          setSelectedMachineName(tid && tid.length !== 24 ? tid : "elegance");
        }
        if (data.customization && typeof data.customization === "object") {
          setCustomization((prev) => ({
            ...prev,
            ...data.customization,
          }));
        }
        if (Array.isArray(data.skills) && data.skills.length > 0) {
          setSkills(data.skills.map((s) => ({ id: s.id || String(Date.now()) + Math.random(), name: s.name || "", level: s.level || "Intermediate" })));
        }
        if (Array.isArray(data.experience) && data.experience.length > 0) {
          setExperience(data.experience.map((e) => ({
            id: e.id || String(Date.now()) + Math.random(),
            title: e.title || "",
            company: e.company || "",
            period: e.period || "",
            description: e.description || "",
          })));
        }
        if (Array.isArray(data.education) && data.education.length > 0) {
          setEducation(data.education.map((e) => ({
            id: e.id || String(Date.now()) + Math.random(),
            school: e.school || "",
            degree: e.degree || "",
            period: e.period || "",
            details: e.details || "",
          })));
        }
        setShowTemplateChooser(true);
        removeTimer = window.setTimeout(() => {
          try {
            window.sessionStorage.removeItem(BUILDER_DATA_KEY);
          } catch (_) {}
        }, 0);
      }
    } catch (_) {}
    return () => {
      if (removeTimer != null) window.clearTimeout(removeTimer);
    };
  }, []);

  // Build portfolio shape for template preview (matches template props)
  const previewPortfolio = useMemo(
    () => ({
      profile: {
        name: profile.fullName,
        headline: profile.professionalTitle,
        email: profile.email,
        location: profile.location,
        avatar: profile.profileImageUrl || null,
        tagline: null,
        resumeUrl: null,
        availability: null,
      },
      about: { bio: about.bio, summary: about.summary },
      skills: skills.map((s) => ({ name: s.name, level: s.level })),
      experience: experience.map((e) => ({
        title: e.title,
        company: e.company,
        period: e.period,
        description: e.description,
      })),
      education: education.map((e) => ({
        school: e.school,
        degree: e.degree,
        period: e.period,
        details: e.details,
      })),
      certifications: [],
      achievements: [],
      testimonials: [],
      socialLinks: {},
    }),
    [profile, about, skills, experience, education]
  );

  // iframe-based live preview
  const previewIframeRef = useRef(null);
  const previewDataRef = useRef(null);
  previewDataRef.current = { portfolio: previewPortfolio, customization, machineName: selectedMachineName };

  // When the preview iframe's useEffect runs it sends PREVIEW_READY.
  // We respond via e.source so there's no timing race with onLoad.
  useEffect(() => {
    const handler = (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type !== "PREVIEW_READY") return;
      e.source?.postMessage(
        { type: "PREVIEW_UPDATE", ...previewDataRef.current },
        window.location.origin
      );
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  // Push state changes to an already-loaded preview iframe
  useEffect(() => {
    previewIframeRef.current?.contentWindow?.postMessage(
      { type: "PREVIEW_UPDATE", portfolio: previewPortfolio, customization, machineName: selectedMachineName },
      window.location.origin
    );
  }, [previewPortfolio, customization, selectedMachineName]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleAboutChange = (e) => {
    const { name, value } = e.target;
    setAbout((prev) => ({ ...prev, [name]: value }));
  };

  const getSubdomainSlug = () => {
    const raw = (subdomain || profile.fullName || "portfolio").trim().toLowerCase();
    return raw.replace(/\s+/g, "").replace(/[^a-z0-9-]/g, "") || "portfolio";
  };

   // ── Helpers ──────────────────────────────────────────────────────────────

  const buildPortfolioPayload = () => {
    const name = profile.fullName?.trim() || profile.professionalTitle?.trim() || "My Portfolio";
    return {
      title: name ? `${name}'s Portfolio` : "My Portfolio",
      slug: getSubdomainSlug(),
      description: about.bio?.substring(0, 500) || "",
      templateId: selectedTemplateId,
      customization: { ...customization },
      profile: {
        fullName: profile.fullName,
        professionalTitle: profile.professionalTitle,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        profileImageUrl: profile.profileImageUrl,
      },
      about: { bio: about.bio, summary: about.summary },
      skills: skills
        .filter((s) => s.name?.trim())
        .map((s) => ({ name: s.name.trim(), level: s.level || undefined })),
      experience: experience
        .filter((exp) => exp.title?.trim() && exp.company?.trim())
        .map((exp) => ({
          role: exp.title.trim(),
          company: exp.company.trim(),
          description: [exp.period, exp.description].filter((v) => v?.trim()).join(" — "),
        })),
      education: education
        .filter((ed) => ed.school?.trim())
        .map((ed) => ({
          institution: ed.school.trim(),
          school: ed.school.trim(),
          degree: ed.degree?.trim() || undefined,
          description: [ed.period, ed.details].filter((v) => v?.trim()).join(" — "),
        })),
    };
  };

  const saveAndPublish = async (portfolioData) => {
    setPublishLoading(true);
    setPublishError("");
    try {
      const res = await fetch("/api/portfolios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(portfolioData),
      });
      const data = await res.json();
      if (!res.ok) {
        setPublishError(data.error || "Failed to publish portfolio.");
        setPublishLoading(false);
        return;
      }
      localStorage.removeItem(PENDING_KEY);
      setPublishedPortfolio(data.portfolio);
      setPublishLoading(false);
      setTimeout(() => router.push("/dashboard"), 1800);
    } catch {
      setPublishError("Something went wrong. Please try again.");
      setPublishLoading(false);
    }
  };

  // ── Publish button handler ────────────────────────────────────────────────

  const handlePublishClick = () => {
    setShowPublishModal(true);
    setPublishError("");
    if (session) {
      setPublishLoading(true);
      saveAndPublish(buildPortfolioPayload());
    }
  };

  // ── Auto-publish on return from Google OAuth ──────────────────────────────

  useEffect(() => {
    const isPending = searchParams.get("pending") === "1";
    if (!isPending || sessionStatus !== "authenticated" || autoPubTriggered.current) return;
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return;
    autoPubTriggered.current = true;
    try {
      const payload = JSON.parse(raw);
      setShowPublishModal(true);
      setPublishLoading(true);
      saveAndPublish(payload);
    } catch {
      localStorage.removeItem(PENDING_KEY);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, sessionStatus]);

  // ── Publish while already logged in (modal confirm) ───────────────────────

  const handleConfirmPublish = () => {
    const payload = buildPortfolioPayload();
    saveAndPublish(payload);
  };

  return (
    <div className="flex flex-col h-screen bg-[#fafaf9] dark:bg-stone-950 text-stone-900 dark:text-stone-50 overflow-hidden font-sans selection:bg-indigo-200 transition-colors">
      {/* Top Header */}
      <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 transition-colors">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-sm font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="h-4 w-px bg-stone-200 dark:bg-stone-800"></div>
          <div className="flex items-center gap-2 font-display font-semibold tracking-tight text-lg">
            <LayoutTemplate className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>Portfolio Builder</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center bg-stone-100 dark:bg-stone-800 rounded-lg p-1 border border-stone-200 dark:border-stone-700 transition-colors">
            {[
              { id: "desktop", icon: Monitor },
              { id: "tablet", icon: Tablet },
              { id: "mobile", icon: Smartphone },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d.id)}
                className={`p-1.5 rounded-md transition-all duration-200 ${device === d.id ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-50 shadow-sm border border-stone-200 dark:border-stone-600" : "text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-600/60"}`}
              >
                <d.icon className="w-4 h-4" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPreviewVisible((v) => !v)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-50 transition-colors text-sm font-medium"
            title={previewVisible ? "Hide preview" : "Show preview"}
          >
            {previewVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="hidden lg:inline">{previewVisible ? "Hide" : "Preview"}</span>
            <span className="lg:hidden">{previewVisible ? "Edit" : "Preview"}</span>
          </button>
          <div className="hidden md:flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-900/50 transition-colors">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Auto-saving
          </div>
          <Button
            className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-900/20 h-10 px-6 rounded-full border-0 transition-all"
            onClick={handlePublishClick}
          >
            Publish <Rocket className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </header>

      {/* Template chooser banner (when coming from AI) */}
      {showTemplateChooser && (
        <div className="shrink-0 px-6 py-4 bg-stone-900 text-white flex items-center justify-between gap-4 flex-wrap shadow-md z-10 relative">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-sm font-medium">
              AI generated your portfolio. Choose a template to get started:
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {(templates.length ? templates.slice(0, 4) : [{ machineName: "elegance", name: "Elegance" }]).map((t) => (
              <button
                key={t.machineName}
                type="button"
                onClick={() => {
                  selectTemplate(t);
                  setShowTemplateChooser(false);
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  selectedMachineName === (normalizeMachineName(t.machineName) || "elegance")
                    ? "bg-indigo-500 text-white shadow-sm scale-105"
                    : "bg-stone-800/80 text-stone-300 hover:bg-stone-700 border border-stone-600 hover:text-white"
                }`}
              >
                {t.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowTemplateChooser(false)}
              className="text-sm text-stone-400 hover:text-white transition-colors ml-2 font-medium"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Mobile/Tablet Section Navigation */}
        {!previewVisible && (
          <div className="lg:hidden shrink-0 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-x-auto hide-scrollbar transition-colors">
            <div className="flex p-2 gap-2">
              {EDIT_SECTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSection(s.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    selectedSection === s.id
                      ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-900 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800"
                      : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800"
                  }`}
                >
                  <s.icon className={`w-4 h-4 ${selectedSection === s.id ? "text-indigo-700 dark:text-indigo-400" : "text-stone-400 dark:text-stone-500"}`} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Left Sidebar (Desktop) */}
        <aside className="hidden lg:flex w-64 shrink-0 border-r border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex-col overflow-y-auto transition-colors">
          <div className="p-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-4">
              Edit Sections
            </h2>
            <nav className="space-y-1">
              {EDIT_SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSection(s.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    selectedSection === s.id
                      ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-900 dark:text-indigo-300 shadow-sm border border-indigo-200/60 dark:border-indigo-800"
                      : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 border border-transparent"
                  }`}
                >
                  <s.icon className={`w-4 h-4 shrink-0 ${selectedSection === s.id ? "text-indigo-700 dark:text-indigo-400" : "text-stone-400 dark:text-stone-500"}`} />
                  {s.label}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Center - Content editing */}
        <main className={`flex-1 min-w-0 lg:max-w-xl overflow-y-auto bg-white dark:bg-stone-950 lg:border-r border-stone-200 dark:border-stone-800 transition-colors ${previewVisible ? 'hidden lg:block' : 'block'}`}>
          <div className="mx-auto p-6 md:p-8">
            {selectedSection === "profile" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="font-display text-3xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Profile</h1>
                <p className="text-base text-stone-500 dark:text-stone-400 mb-10 font-light">Manage your personal information and contact details.</p>
                
                <div className="flex flex-col sm:flex-row gap-8 items-start mb-10 p-6 rounded-[2rem] border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 transition-colors">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-32 h-32 rounded-3xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-700 dark:text-indigo-400 text-4xl font-display font-semibold overflow-hidden border border-indigo-200/60 dark:border-indigo-800 shadow-sm transition-colors">
                      {profile.profileImageUrl ? (
                        <img
                          src={profile.profileImageUrl}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (profile.fullName || "T").charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="text-center">
                      <Button variant="outline" size="sm" className="rounded-full bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 shadow-sm hover:bg-stone-50 dark:hover:bg-stone-700 mb-2">
                        Upload Photo
                      </Button>
                      <p className="text-[11px] text-stone-400 dark:text-stone-500 uppercase tracking-wider font-medium">JPG, PNG · Max 2MB</p>
                    </div>
                  </div>
                  
                  <div className="flex-1 w-full space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                        Full Name
                      </label>
                      <input
                        name="fullName"
                        value={profile.fullName}
                        onChange={handleProfileChange}
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all"
                        placeholder="e.g. Jane Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                        Professional Title
                      </label>
                      <input
                        name="professionalTitle"
                        value={profile.professionalTitle}
                        onChange={handleProfileChange}
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all"
                        placeholder="e.g. Senior Product Designer"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-5 p-6 rounded-[2rem] border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 transition-colors">
                  <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mb-4">Contact Information</h3>
                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                        Email Address
                      </label>
                      <input
                        name="email"
                        type="email"
                        value={profile.email}
                        onChange={handleProfileChange}
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all"
                        placeholder="hello@example.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                        Phone Number <span className="text-zinc-400 dark:text-stone-500 font-normal">(Optional)</span>
                      </label>
                      <input
                        name="phone"
                        type="tel"
                        value={profile.phone}
                        onChange={handleProfileChange}
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                        Location
                      </label>
                      <input
                        name="location"
                        value={profile.location}
                        onChange={handleProfileChange}
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all"
                        placeholder="e.g. San Francisco, CA"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-6 rounded-[2rem] border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 transition-colors">
                  <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mb-2">Portfolio URL</h3>
                  <p className="text-sm text-stone-500 dark:text-stone-400 mb-4">Choose the subdomain for your portfolio. Only letters, numbers, and hyphens.</p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={subdomain}
                      onChange={(e) => setSubdomain(e.target.value)}
                      className="flex-1 px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all font-mono text-sm"
                      placeholder="e.g. jane-doe"
                    />
                    <span className="text-stone-400 dark:text-stone-500 shrink-0">.{APP_CONFIG.brandDomain}</span>
                  </div>
                  {subdomain && (
                    <p className="mt-2 text-xs text-stone-500 dark:text-stone-400 transition-colors">
                      Preview: <span className="font-mono text-stone-700 dark:text-stone-300">{getSubdomainSlug()}.{APP_CONFIG.brandDomain}</span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {selectedSection === "about" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="font-display text-3xl font-semibold text-stone-900 dark:text-stone-50 mb-2">About / Bio</h1>
                <p className="text-base text-stone-500 dark:text-stone-400 mb-10 font-light">Tell visitors about yourself and what you do.</p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                      Summary
                    </label>
                    <textarea
                      name="bio"
                      value={about.bio}
                      onChange={handleAboutChange}
                      rows={8}
                      className="w-full px-5 py-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 resize-none transition-all text-base leading-relaxed"
                      placeholder="Write a brief intro about your background, skills, and goals..."
                    />
                  </div>
                </div>
              </div>
            )}

            {selectedSection === "theme" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="font-display text-3xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Theme & Design</h1>
                <p className="text-base text-stone-500 dark:text-stone-400 mb-10 font-light">Choose a template and customize colors.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                  {(templates.length ? templates : [{ machineName: "elegance", name: "Elegance", description: "Cream and indigo design.", image: "https://picsum.photos/seed/elegance/800/600" }]).map((t) => (
                    <button
                      key={t.machineName}
                      type="button"
                      onClick={() => {
                        selectTemplate(t);
                      }}
                      className={`group relative rounded-[2rem] p-2 overflow-hidden text-left transition-all duration-300 ${
                        selectedMachineName === (normalizeMachineName(t.machineName) || "elegance")
                          ? "bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-500 shadow-xl shadow-indigo-200/30"
                          : "bg-white dark:bg-stone-900 border-2 border-stone-200 dark:border-stone-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-stone-50 dark:hover:bg-stone-800"
                      }`}
                    >
                      <div className="aspect-[4/3] bg-stone-200 dark:bg-stone-800 rounded-[1.5rem] overflow-hidden mb-4 relative">
                        <img
                          src={t.image || "https://picsum.photos/seed/folio/800/600"}
                          alt={t.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        {selectedMachineName === (normalizeMachineName(t.machineName) || "elegance") && (
                          <div className="absolute top-4 right-4 bg-indigo-600 text-white p-1.5 rounded-full shadow-lg">
                            <Rocket className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                      <div className="px-4 pb-3">
                        <p className="text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-50">{t.name}</p>
                        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1 line-clamp-1">{t.description || ""}</p>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="p-6 rounded-[2rem] border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 transition-colors">
                  <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mb-3">Colors</h3>
                  <p className="text-sm text-stone-500 dark:text-stone-400 mb-4">Primary and secondary colors (shared across templates).</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Primary</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={customization.primaryColor || "#4f46e5"}
                          onChange={(e) => setCustomization((prev) => ({ ...prev, primaryColor: e.target.value }))}
                          className="w-10 h-10 rounded-lg border border-stone-200 dark:border-stone-700 cursor-pointer bg-transparent"
                        />
                        <input
                          type="text"
                          value={customization.primaryColor || "#4f46e5"}
                          onChange={(e) => setCustomization((prev) => ({ ...prev, primaryColor: e.target.value }))}
                          className="flex-1 px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-50 text-sm font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Secondary</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={customization.secondaryColor || "#4338ca"}
                          onChange={(e) => setCustomization((prev) => ({ ...prev, secondaryColor: e.target.value }))}
                          className="w-10 h-10 rounded-lg border border-stone-200 dark:border-stone-700 cursor-pointer bg-transparent"
                        />
                        <input
                          type="text"
                          value={customization.secondaryColor || "#4338ca"}
                          onChange={(e) => setCustomization((prev) => ({ ...prev, secondaryColor: e.target.value }))}
                          className="flex-1 px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-50 text-sm font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedSection === "skills" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <h1 className="font-display text-2xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Skills</h1>
                <p className="text-sm text-stone-500 dark:text-stone-400 mb-6 transition-colors">Add skills with proficiency level.</p>
                <div className="space-y-4">
                  {skills.map((s) => (
                    <div key={s.id} className="flex gap-2 items-center p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 transition-colors">
                      <input
                        value={s.name}
                        onChange={(e) => updateItem(setSkills, s.id, "name", e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-1 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 text-sm transition-all"
                        placeholder="Skill name"
                      />
                      <select
                        value={s.level}
                        onChange={(e) => updateItem(setSkills, s.id, "level", e.target.value)}
                        className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                      </select>
                      <button type="button" onClick={() => removeItem(setSkills, s.id)} className="p-2 text-stone-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-full border-stone-200 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 transition-all" onClick={() => addItem(setSkills, { name: "", level: "Intermediate" })}>
                    <Plus className="w-4 h-4 mr-2" /> Add skill
                  </Button>
                </div>
              </div>
            )}

            {selectedSection === "experience" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <h1 className="font-display text-2xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Experience</h1>
                <p className="text-sm text-stone-500 dark:text-stone-400 mb-6 transition-colors">List your work experience.</p>
                <div className="space-y-6">
                  {experience.map((exp) => (
                    <div key={exp.id} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 space-y-3 transition-colors">
                      <div className="grid grid-cols-2 gap-2">
                        <input value={exp.title} onChange={(e) => updateItem(setExperience, exp.id, "title", e.target.value)} className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="Job title" />
                        <input value={exp.company} onChange={(e) => updateItem(setExperience, exp.id, "company", e.target.value)} className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="Company" />
                      </div>
                      <input value={exp.period} onChange={(e) => updateItem(setExperience, exp.id, "period", e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="e.g. 2021 – Present" />
                      <textarea value={exp.description} onChange={(e) => updateItem(setExperience, exp.id, "description", e.target.value)} rows={2} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none resize-none transition-all" placeholder="Description" />
                      <div className="flex justify-end">
                        <button type="button" onClick={() => removeItem(setExperience, exp.id)} className="text-xs text-stone-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 transition-colors"><Trash2 className="w-3.5 h-3.5" /> Remove</button>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-full border-stone-200 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 transition-all" onClick={() => addItem(setExperience, { title: "", company: "", period: "", description: "" })}>
                    <Plus className="w-4 h-4 mr-2" /> Add experience
                  </Button>
                </div>
              </div>
            )}

            {selectedSection === "education" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <h1 className="font-display text-2xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Education</h1>
                <p className="text-sm text-stone-500 dark:text-stone-400 mb-6 transition-colors">Add your education history.</p>
                <div className="space-y-6">
                  {education.map((ed) => (
                    <div key={ed.id} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 space-y-3 transition-colors">
                      <input value={ed.school} onChange={(e) => updateItem(setEducation, ed.id, "school", e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="School / University" />
                      <input value={ed.degree} onChange={(e) => updateItem(setEducation, ed.id, "degree", e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="Degree" />
                      <input value={ed.period} onChange={(e) => updateItem(setEducation, ed.id, "period", e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="e.g. 2014 – 2018" />
                      <input value={ed.details} onChange={(e) => updateItem(setEducation, ed.id, "details", e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="Details (honors, activities)" />
                      <div className="flex justify-end">
                        <button type="button" onClick={() => removeItem(setEducation, ed.id)} className="text-xs text-stone-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 transition-colors"><Trash2 className="w-3.5 h-3.5" /> Remove</button>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-full border-stone-200 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 transition-all" onClick={() => addItem(setEducation, { school: "", degree: "", period: "", details: "" })}>
                    <Plus className="w-4 h-4 mr-2" /> Add education
                  </Button>
                </div>
              </div>
            )}

          </div>
        </main>

        {/* Right - Live Preview (device mockups matching edit page style) */}
        {previewVisible && (
          <aside className="flex-1 flex flex-col overflow-hidden lg:border-l border-stone-200 dark:border-stone-800">
            {/* Scaled preview canvas */}
            <div
              ref={containerRef}
              className="flex-1 min-w-0 min-h-0 bg-[#dcdce4] dark:bg-[#0a0a14] overflow-hidden flex items-center justify-center"
            >
              <div
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: "center center",
                  transition: "transform 0.2s ease-out",
                }}
                className="flex items-center justify-center"
              >
                {device === "desktop" && (
                  <div className="w-[1280px] h-[800px] flex flex-col rounded-xl overflow-hidden border border-slate-300/80 dark:border-slate-700 bg-white shadow-2xl shadow-black/20">
                    <div className="flex items-center gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shrink-0">
                      <div className="flex gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-red-400/90" />
                        <span className="w-3 h-3 rounded-full bg-amber-400/90" />
                        <span className="w-3 h-3 rounded-full bg-emerald-400/90" />
                      </div>
                      <div className="flex-1 flex items-center justify-center px-4 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-400 dark:text-slate-500 font-mono truncate max-w-sm mx-auto">
                        https://{getSubdomainSlug()}.{APP_CONFIG.brandDomain}
                      </div>
                    </div>
                    <iframe
                      ref={previewIframeRef}
                      src="/preview"
                      className="flex-1 w-full border-0 bg-white"
                      title="portfolio-preview"
                    />
                  </div>
                )}

                {device === "tablet" && (
                  <IPadMockup screenWidth={820} screenType="modern" frameColor="#1c1c1e">
                    <iframe
                      ref={previewIframeRef}
                      src="/preview"
                      className="w-full h-full border-0"
                      title="portfolio-preview"
                    />
                  </IPadMockup>
                )}

                {device === "mobile" && (
                  <IPhoneMockup screenWidth={390}>
                    <iframe
                      ref={previewIframeRef}
                      src="/preview"
                      className="w-full h-full border-0"
                      title="portfolio-preview"
                    />
                  </IPhoneMockup>
                )}
              </div>
            </div>

            {/* Template strip at bottom */}
            <div className="shrink-0 bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-2">Templates</p>
              <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                {(templates.length ? templates : [{ machineName: "elegance", name: "Elegance", image: "https://picsum.photos/seed/elegance/400/300" }]).map((t) => (
                  <button
                    key={t.machineName}
                    type="button"
                    onClick={() => selectTemplate(t)}
                    className={`shrink-0 w-20 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedMachineName === (normalizeMachineName(t.machineName) || "elegance")
                        ? "border-indigo-500 ring-2 ring-indigo-200 dark:ring-indigo-900"
                        : "border-stone-200 dark:border-stone-700 hover:border-stone-300 dark:hover:border-stone-600"
                    }`}
                  >
                    <div className="aspect-[4/3] bg-stone-100 dark:bg-stone-800">
                      <img src={t.image || "https://picsum.photos/seed/folio/400/300"} alt={t.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <p className="text-[10px] font-medium text-stone-600 dark:text-stone-400 truncate px-1 py-0.5 bg-white dark:bg-stone-900">{t.name}</p>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Publish Modal */}
      {showPublishModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-stone-900/70 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => !publishLoading && !publishedPortfolio && setShowPublishModal(false)}
        >
          <div
            className="bg-white dark:bg-stone-950 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] ring-1 ring-stone-900/5 dark:ring-white/5 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-300 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Success state ── */}
            {publishedPortfolio ? (
              <div className="px-8 pt-10 pb-9 text-center relative overflow-hidden">
                {/* decorative gradient blob */}
                <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-emerald-100/60 dark:from-emerald-500/10 to-transparent pointer-events-none" />
                <div className="relative">
                  <div className="relative inline-flex items-center justify-center mb-5">
                    <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-2xl scale-150 animate-pulse" />
                    <div className="relative w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30 rotate-3">
                      <CheckCircle2 className="w-10 h-10 text-white" strokeWidth={2.5} />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50 mb-1.5 tracking-tight">
                    You&apos;re live!
                  </h2>
                  <p className="text-stone-500 dark:text-stone-400 mb-6 text-sm">
                    Your portfolio is now published and shareable.
                  </p>
                  <div className="flex items-center gap-2.5 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl px-4 py-3 mb-6">
                    <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-white dark:bg-stone-800 shadow-sm">
                      <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span className="flex-1 font-mono text-sm text-stone-700 dark:text-stone-300 truncate text-left">{publishedPortfolio.url}</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-medium text-stone-400 dark:text-stone-500">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Redirecting to dashboard…
                  </div>
                </div>
              </div>

            /* ── Publishing state ── */
            ) : publishLoading ? (
              <div className="px-8 py-12 text-center">
                <div className="relative inline-flex items-center justify-center mb-6">
                  <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-2xl scale-150 animate-pulse" />
                  <div className="relative w-20 h-20 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <Rocket className="w-10 h-10 text-white animate-bounce" strokeWidth={2} />
                  </div>
                </div>
                <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50 mb-2 tracking-tight">
                  Publishing your portfolio
                </h2>
                <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">
                  Setting up your subdomain and going live…
                </p>
                <div className="flex justify-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: "300ms" }} />
                </div>
              </div>

            /* ── Confirm publish (already signed in) ── */
            ) : session ? (
              <div className="relative">
                {/* Header with gradient */}
                <div className="relative px-7 pt-7 pb-5 border-b border-stone-100 dark:border-stone-800/60">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-transparent to-violet-50/40 dark:from-indigo-500/[0.06] dark:via-transparent dark:to-violet-500/[0.04] rounded-t-3xl pointer-events-none" />
                  <button
                    onClick={() => setShowPublishModal(false)}
                    className="absolute top-5 right-5 p-1.5 rounded-lg text-stone-400 dark:text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-700 dark:hover:text-stone-300 transition-colors z-10"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="relative flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25 shrink-0">
                      <Rocket className="w-5 h-5 text-white" strokeWidth={2} />
                    </div>
                    <div className="pt-0.5">
                      <h2 className="text-lg font-bold text-stone-900 dark:text-stone-50 tracking-tight">
                        Ready to publish
                      </h2>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                        Your portfolio will be live in seconds.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="px-7 py-5 space-y-4">
                  {/* User card */}
                  <div className="flex items-center gap-3 bg-stone-50/70 dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800/60 rounded-2xl px-4 py-3">
                    {session.user.image ? (
                      <img
                        src={session.user.image}
                        alt=""
                        className="w-10 h-10 rounded-full ring-2 ring-white dark:ring-stone-950 shadow-sm shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold ring-2 ring-white dark:ring-stone-950 shadow-sm shrink-0">
                        {session.user.name?.[0]?.toUpperCase() ?? "U"}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-stone-900 dark:text-stone-50 truncate">{session.user.name}</p>
                      <p className="text-xs text-stone-500 dark:text-stone-400 truncate">{session.user.email}</p>
                    </div>
                    <div className="shrink-0 flex items-center gap-1 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full text-[10px] font-semibold uppercase tracking-wide">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Signed in
                    </div>
                  </div>

                  {/* URL preview */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-2 px-1">
                      Your portfolio URL
                    </p>
                    <div className="flex items-stretch border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-stone-900">
                      <div className="flex items-center px-3 bg-stone-50 dark:bg-stone-900/80 border-r border-stone-200 dark:border-stone-800 text-xs font-mono text-stone-400 dark:text-stone-500">
                        https://
                      </div>
                      <div className="flex-1 flex items-center px-3 py-3 min-w-0">
                        <span className="font-mono text-sm font-semibold text-stone-900 dark:text-stone-50 truncate">
                          <span className="text-indigo-600 dark:text-indigo-400">{getSubdomainSlug()}</span>
                          <span className="text-stone-400 dark:text-stone-500">.{APP_CONFIG.brandDomain}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Error */}
                  {publishError && (
                    <div className="flex gap-2.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3.5 py-3 animate-in fade-in slide-in-from-top-1 duration-200">
                      <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-red-900 dark:text-red-300 mb-0.5">Couldn&apos;t publish</p>
                        <p className="text-xs text-red-700 dark:text-red-400 leading-relaxed break-words">{publishError}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-7 pb-7 pt-1 space-y-2.5">
                  <button
                    onClick={handleConfirmPublish}
                    className="group w-full flex items-center justify-center gap-2 bg-gradient-to-br from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white py-3.5 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 active:scale-[0.99] transition-all"
                  >
                    <Rocket className="w-4 h-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    Publish now
                  </button>
                  <p className="text-[11px] text-center text-stone-400 dark:text-stone-500">
                    You can update your portfolio anytime from the dashboard.
                  </p>
                </div>
              </div>

            /* ── Sign-in / register prompt (not yet authenticated) ── */
            ) : (
              <div className="p-7">
                <BuilderAuthPanel
                  onClose={() => setShowPublishModal(false)}
                  subdomain={`${getSubdomainSlug()}.${APP_CONFIG.brandDomain}`}
                  onSaveAndSignIn={(provider) => {
                    const payload = buildPortfolioPayload();
                    localStorage.setItem(PENDING_KEY, JSON.stringify(payload));
                    if (provider === "google") {
                      signIn("google", { callbackUrl: "/builder?pending=1" });
                    }
                  }}
                  onCredentialsSignIn={async (email, password) => {
                    const payload = buildPortfolioPayload();
                    localStorage.setItem(PENDING_KEY, JSON.stringify(payload));
                    return signIn("credentials", {
                      redirect: true,
                      email,
                      password,
                      callbackUrl: "/builder?pending=1",
                    });
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
