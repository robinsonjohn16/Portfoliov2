'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import {
  Upload,
  ArrowRight,
  CheckCircle2,
  Star,
  Zap,
  Layout,
  Globe,
  Sparkles,
  Linkedin,
  Facebook,
  LayoutTemplate,
  Loader2,
  ChevronDown,
  Palette,
  ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/Button.jsx";

const BUILDER_DATA_KEY = "foliocraft_builder_initial";

const FALLBACK_TEMPLATES = [
  { _id: "elegance", name: "Elegance", machineName: "elegance", image: "", description: "Clean, professional layout." },
  { _id: "minimal", name: "Minimal", machineName: "minimal", image: "", description: "Minimalist single-page." },
];

const LOADING_MESSAGES = [
  "Reading your experience...",
  "Extracting skills & highlights...",
  "Structuring your story...",
  "Preparing your portfolio...",
  "Almost there...",
];

const THEME_PRESETS = [
  { id: "amber", name: "Amber", desc: "Warm and professional", primary: "#d97706", secondary: "#b45309", customization: { primaryColor: "#d97706", secondaryColor: "#b45309", backgroundColor: "#faf9f6", textColor: "#1c1917", textMutedColor: "#78716c" } },
  { id: "blue", name: "Blue", desc: "Trust and clarity", primary: "#2563eb", secondary: "#1d4ed8", customization: { primaryColor: "#2563eb", secondaryColor: "#1d4ed8", backgroundColor: "#f8fafc", textColor: "#0f172a", textMutedColor: "#64748b" } },
  { id: "slate", name: "Slate", desc: "Clean and minimal", primary: "#475569", secondary: "#334155", customization: { primaryColor: "#475569", secondaryColor: "#334155", backgroundColor: "#f8fafc", textColor: "#0f172a", textMutedColor: "#64748b" } },
  { id: "emerald", name: "Emerald", desc: "Fresh and growth", primary: "#059669", secondary: "#047857", customization: { primaryColor: "#059669", secondaryColor: "#047857", backgroundColor: "#f0fdf4", textColor: "#064e3b", textMutedColor: "#6b7280" } },
  { id: "violet", name: "Violet", desc: "Creative and bold", primary: "#7c3aed", secondary: "#6d28d9", customization: { primaryColor: "#7c3aed", secondaryColor: "#6d28d9", backgroundColor: "#faf5ff", textColor: "#2e1065", textMutedColor: "#6b7280" } },
];

export default function Home() {
  const router = useRouter();
  const [pasteValue, setPasteValue] = useState("");
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(null); // 'upload' | 'linkedin' | 'facebook' | 'paste'
  const [error, setError] = useState(null);
  const [flowStep, setFlowStep] = useState("input"); // 'input' | 'loading' | 'theme'
  const [parsedData, setParsedData] = useState(null); // API response for theme step
  const [selectedThemeId, setSelectedThemeId] = useState("amber");
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const hasInput = pasteValue.trim().length > 0 || file;

  useEffect(() => {
    async function fetchTemplates() {
      try {
        const res = await fetch("/api/templates");
        const data = await res.json().catch(() => ({}));
        if (res.ok && Array.isArray(data.templates) && data.templates.length > 0) {
          setTemplates(data.templates);
        } else {
          setTemplates(FALLBACK_TEMPLATES);
        }
      } catch (_) {
        setTemplates(FALLBACK_TEMPLATES);
      } finally {
        setLoadingTemplates(false);
      }
    }
    fetchTemplates();
  }, []);

  // Rotate loading messages when on loading step
  useEffect(() => {
    if (flowStep !== "loading") return;
    const interval = setInterval(() => {
      setLoadingMessageIndex((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [flowStep]);

  const handleContinueToBuilder = () => {
    const preset = THEME_PRESETS.find((t) => t.id === selectedThemeId) || THEME_PRESETS[0];
    const payload = parsedData
      ? { ...parsedData, customization: preset.customization }
      : { templateId: "elegance", customization: preset.customization };
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(BUILDER_DATA_KEY, JSON.stringify(payload));
    }
    router.push("/builder");
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0]);
  };

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleCreatePortfolio = async (e) => {
    e.preventDefault();
    if (!hasInput) return;
    setError(null);
    setFlowStep("loading");
    setLoadingMessageIndex(0);
    setLoading("paste");
    const text = pasteValue.trim();
    try {
      let res;
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        if (text) formData.append("text", text);
        res = await fetch("/api/parse-resume", { method: "POST", body: formData });
      } else {
        res = await fetch("/api/parse-resume", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        setError(data.error || "Too many requests. Please try again in a minute.");
        setLoading(null);
        setFlowStep("input");
        return;
      }
      if (res.status === 415 || data.code === "UNSUPPORTED_FORMAT") {
        setError(data.error || "Unsupported file format. Please use PDF, DOC/DOCX, TXT, or CSV.");
        setLoading(null);
        setFlowStep("input");
        return;
      }
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(null);
        setFlowStep("input");
        return;
      }
      setParsedData(data);
      setFlowStep("theme");
    } catch (_) {
      setError("Something went wrong. Please try again.");
      setLoading(null);
      setFlowStep("input");
    } finally {
      setLoading(null);
    }
  };

  const handleLinkedIn = () => {
    setLoading("linkedin");
    setLoadingMessageIndex(0);
    setFlowStep("loading");
    const preset = THEME_PRESETS.find((t) => t.id === "amber") || THEME_PRESETS[0];
    setTimeout(() => {
      setLoading(null);
      setParsedData({
        fullName: "",
        professionalTitle: "",
        email: "",
        phone: "",
        location: "",
        aboutOrResume: "[Profile imported from LinkedIn]",
        source: "linkedin",
        analyzedAt: new Date().toISOString(),
        templateId: "elegance",
        customization: preset.customization,
        skills: [],
        experience: [],
        education: [],
      });
      setFlowStep("theme");
    }, 1800);
  };

  const handleFacebook = () => {
    setLoading("facebook");
    setLoadingMessageIndex(0);
    setFlowStep("loading");
    const preset = THEME_PRESETS.find((t) => t.id === "amber") || THEME_PRESETS[0];
    setTimeout(() => {
      setLoading(null);
      setParsedData({
        fullName: "",
        professionalTitle: "",
        email: "",
        phone: "",
        location: "",
        aboutOrResume: "[Profile imported from Facebook]",
        source: "facebook",
        analyzedAt: new Date().toISOString(),
        templateId: "elegance",
        customization: preset.customization,
        skills: [],
        experience: [],
        education: [],
      });
      setFlowStep("theme");
    }, 1800);
  };

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-[var(--color-paper)] transition-colors">
      {/* Background: subtle gradient orbs using accent */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-20 left-1/4 w-[600px] h-[600px] rounded-full blur-3xl opacity-50 bg-[color-mix(in_oklab,var(--color-accent)_15%,transparent)]" />
        <div className="absolute top-40 right-1/4 w-[500px] h-[500px] rounded-full blur-3xl opacity-40 bg-[color-mix(in_oklab,var(--color-accent)_10%,transparent)]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full blur-3xl bg-[color-mix(in_oklab,var(--color-border)_40%,transparent)]" />
      </div>

      {/* Step: Loading — rich "we're building your portfolio" experience */}
      {flowStep === "loading" && (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen flex flex-col items-center justify-center px-4 py-16 relative overflow-hidden"
        >
          {/* Background: gradient orbs + grid + floating elements */}
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[100px] opacity-25 bg-[color-mix(in_oklab,var(--color-accent)_20%,transparent)] animate-pulse" />
            <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[80px] opacity-20 bg-[color-mix(in_oklab,var(--color-accent)_15%,transparent)]" />
            <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] rounded-full blur-[60px] opacity-15 bg-[color-mix(in_oklab,var(--color-accent)_10%,transparent)]" />
            {/* Subtle grid */}
            <div className="absolute inset-0 bg-[linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] bg-[size:48px_48px] opacity-[0.15]" />
            {/* Floating doc/shape accents */}
            <motion.div animate={{ y: [0, -12, 0], opacity: [0.4, 0.7, 0.4] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[20%] left-[15%] w-16 h-20 rounded-lg border-2 border-[var(--color-accent)]/30 bg-[var(--color-surface)]/50 backdrop-blur-sm" />
            <motion.div animate={{ y: [0, 8, 0], opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }} className="absolute top-[25%] right-[20%] w-12 h-12 rounded-xl bg-[var(--color-accent)]/20" />
            <motion.div animate={{ y: [0, -8, 0], opacity: [0.25, 0.5, 0.25] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="absolute bottom-[30%] left-[20%] w-10 h-10 rounded-full border-2 border-[var(--color-accent)]/25" />
            <motion.div animate={{ y: [0, 10, 0], opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 0.3 }} className="absolute bottom-[25%] right-[15%] w-14 h-14 rounded-lg bg-[var(--color-accent)]/15" />
          </div>

          <div className="max-w-lg w-full text-center relative z-10">
            {/* Animated icon: document → sparkles */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="relative inline-block mb-10"
            >
              <motion.div
                animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[var(--color-accent)] to-[color-mix(in_oklab,var(--color-accent)_70%,#000)] flex items-center justify-center shadow-xl shadow-[var(--color-accent)]/25"
              >
                <Sparkles className="w-12 h-12 text-white drop-shadow-sm" />
              </motion.div>
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-3xl border-2 border-[var(--color-accent)]/40"
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)] mb-3"
            >
              Building your portfolio
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="text-2xl md:text-4xl font-bold text-[var(--color-ink)] mb-2 tracking-tight"
            >
              We&apos;re almost done
            </motion.h2>
            <motion.p
              key={loadingMessageIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="text-[var(--color-muted)] text-lg md:text-xl min-h-[2rem] mb-10 font-medium"
            >
              {LOADING_MESSAGES[loadingMessageIndex]}
            </motion.p>

            {/* Progress: step indicators */}
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {LOADING_MESSAGES.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: i <= loadingMessageIndex ? 1 : 0.4 }}
                  className="flex items-center gap-2"
                >
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      i < loadingMessageIndex ? "w-8 bg-[var(--color-accent)]" : i === loadingMessageIndex ? "w-8 bg-[var(--color-accent)] animate-pulse" : "w-2 bg-[var(--color-border)]"
                    }`}
                  />
                  {i === loadingMessageIndex && (
                    <span className="text-xs font-medium text-[var(--color-muted)] hidden sm:inline truncate max-w-[140px]">{msg}</span>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Animated progress bar */}
            <div className="h-1.5 w-full max-w-xs mx-auto rounded-full bg-[var(--color-border)] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[var(--color-accent)] to-[color-mix(in_oklab,var(--color-accent)_70%,#000)]"
                initial={{ width: "0%" }}
                animate={{ width: `${((loadingMessageIndex + 1) / LOADING_MESSAGES.length) * 100}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </div>
        </motion.section>
      )}

      {/* Step: Theme selection — choose color theme with intuitive background */}
      {flowStep === "theme" && parsedData && (() => {
        const selectedTheme = THEME_PRESETS.find((t) => t.id === selectedThemeId) || THEME_PRESETS[0];
        return (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="min-h-screen flex flex-col items-center justify-center px-4 py-12 md:py-20 relative overflow-hidden"
          >
            {/* Background: tint + grid + floating color hints */}
            <div className="absolute inset-0 -z-10 opacity-[0.06] transition-colors duration-500" style={{ backgroundColor: selectedTheme.primary }} />
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[var(--color-paper)] via-transparent to-[var(--color-paper)]" />
            <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full blur-[120px] -z-10 opacity-25 transition-opacity duration-500" style={{ backgroundColor: selectedTheme.primary }} />
            <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[100px] -z-10 opacity-20 transition-opacity duration-500" style={{ backgroundColor: selectedTheme.secondary }} />
            {/* Grid */}
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] bg-[size:40px_40px] opacity-[0.12]" />
            {/* Floating color dots — hint at "pick a color" */}
            {THEME_PRESETS.map((t, i) => (
              <motion.div
                key={t.id}
                className="absolute w-4 h-4 rounded-full -z-10 opacity-30"
                style={{
                  backgroundColor: t.primary,
                  top: `${15 + (i * 4) % 25}%`,
                  left: `${10 + (i * 7) % 20}%`,
                }}
                animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
                transition={{ duration: 3 + i * 0.3, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }}
              />
            ))}
            {THEME_PRESETS.map((t, i) => (
              <motion.div
                key={`sec-${t.id}`}
                className="absolute w-3 h-3 rounded-full -z-10 opacity-25"
                style={{
                  backgroundColor: t.secondary,
                  bottom: `${20 + (i * 5) % 30}%`,
                  right: `${12 + (i * 6) % 18}%`,
                }}
                animate={{ scale: [1, 1.4, 1], opacity: [0.15, 0.35, 0.15] }}
                transition={{ duration: 3.5 + i * 0.2, repeat: Infinity, ease: "easeInOut", delay: i * 0.15 }}
              />
            ))}
            {/* Palette hint shape */}
            <motion.div
              className="absolute top-[12%] right-[10%] w-20 h-20 rounded-2xl border-2 border-[var(--color-border)]/40 bg-[var(--color-surface)]/30 backdrop-blur-sm -z-10 flex items-center justify-center"
              animate={{ rotate: [0, 3, -3, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            >
              <Palette className="w-8 h-8 text-[var(--color-muted)]/50" />
            </motion.div>

            <div className="w-full max-w-2xl mx-auto relative z-10">
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="flex justify-center mb-4"
              >
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-subtle)] border border-[var(--color-border)] text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  <Palette className="w-3.5 h-3.5" />
                  Step 2 — Personalize
                </span>
              </motion.div>
              <motion.h2
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="text-2xl md:text-4xl font-bold text-[var(--color-ink)] text-center mb-2 tracking-tight"
              >
                Choose your theme
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-[var(--color-muted)] text-center mb-10 text-base md:text-lg"
              >
                Pick a color style for your portfolio. You can change it anytime in the builder.
              </motion.p>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-10">
                {THEME_PRESETS.map((theme, i) => (
                  <motion.button
                    key={theme.id}
                    type="button"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + i * 0.05 }}
                    onClick={() => setSelectedThemeId(theme.id)}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className={`rounded-2xl border-2 p-4 md:p-5 text-left transition-all ${
                      selectedThemeId === theme.id
                        ? "border-[var(--color-accent)] bg-[var(--color-accent-muted)] shadow-lg"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-muted)] hover:shadow-md"
                    }`}
                    style={selectedThemeId === theme.id ? { boxShadow: `0 8px 24px -4px ${theme.primary}30` } : undefined}
                  >
                    <div className="flex gap-2 mb-3">
                      <span className="w-9 h-9 rounded-xl shrink-0 shadow-inner" style={{ backgroundColor: theme.primary }} />
                      <span className="w-7 h-9 rounded-xl shrink-0 shadow-inner" style={{ backgroundColor: theme.secondary }} />
                    </div>
                    <p className="font-semibold text-[var(--color-ink)] text-sm md:text-base">{theme.name}</p>
                    <p className="text-xs text-[var(--color-muted)] mt-0.5">{theme.desc}</p>
                  </motion.button>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              >
                <Button
                  onClick={handleContinueToBuilder}
                  className="w-full sm:w-auto min-w-[200px] h-12 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white rounded-xl font-semibold flex items-center justify-center gap-2"
                >
                  Continue to builder <ArrowRight className="w-4 h-4" />
                </Button>
                <button
                  type="button"
                  onClick={() => { setFlowStep("input"); setParsedData(null); }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
              </motion.div>
            </div>
          </motion.section>
        );
      })()}

      {/* Step: Input — hero + form (default) */}
      {flowStep === "input" && (
      <>
      {/* Hero — full-width section so floating cards can break out of the text container */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative w-full min-h-[80vh] px-4 py-20 md:py-28 overflow-visible"
      >
        {/* Centered text container — cards will float *out* over this */}
        <div className="relative z-0 max-w-6xl mx-auto flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-accent-muted)] border border-[color-mix(in_oklab,var(--color-accent)_25%,transparent)] text-[var(--color-accent)] text-sm font-medium mb-10"
          >
            <Sparkles className="w-4 h-4" />
            <span>FolioCraft 2.0 is here</span>
            <div className="w-px h-4 bg-[color-mix(in_oklab,var(--color-accent)_30%,transparent)] mx-2" />
            <span>Trusted by 10,000+ pros</span>
          </motion.div>

          <h1 className="font-display text-5xl md:text-7xl lg:text-[5.5rem] font-bold tracking-tight text-[var(--color-ink)] leading-[1.05] mb-6">
            Your portfolio, <br />
            crafted in seconds.
          </h1>

          <p className="text-lg md:text-xl text-[var(--color-muted)] max-w-2xl mx-auto mb-14 leading-relaxed font-light">
            Upload your resume or enter your details manually. We&apos;ll generate a stunning, professional portfolio tailored to your experience, ready to share with the world.
          </p>

          {/* CTA: Textbox + Form */}
          <div id="hero-cta" className="w-full max-w-3xl mx-auto scroll-mt-32">
          <form onSubmit={handleCreatePortfolio} className="space-y-6">
            <div className="relative mb-1">
              <textarea
                value={pasteValue}
                onChange={(e) => { setPasteValue(e.target.value); setError(null); }}
                placeholder="Paste your resume, a short bio, or a few lines about your experience and skills. Our AI will use this to build your portfolio."
                rows={5}
                className="w-full px-6 py-5 rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_8px_30px_rgb(0,0,0,0.06)] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)] focus:ring-4 focus:ring-[var(--color-accent-muted)] outline-none transition-all resize-none text-base md:text-lg"
              />
              
              {/* Floating Action Bar inside Textarea */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <label className="p-2 text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent-muted)] rounded-xl cursor-pointer transition-colors" title="Upload resume (PDF, DOC, DOCX, TXT, CSV)">
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.txt,.csv"
                    />
                    <Upload className="w-5 h-5" />
                  </label>
                  {file && (
                    <span className="flex items-center gap-1.5 text-xs font-medium bg-[var(--color-success)]/10 text-[var(--color-success)] px-3 py-1.5 rounded-lg border border-[var(--color-success)]/30 transition-colors">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {file.name}
                      <button type="button" onClick={(e) => { e.preventDefault(); setFile(null); setError(null); }} className="ml-1 hover:opacity-80">×</button>
                    </span>
                  )}
                </div>
                
                <Button
                  type="submit"
                  className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white rounded-xl px-6 py-2.5 h-auto text-sm font-medium shadow-md border-0 transition-all"
                  disabled={!hasInput || !!loading}
                  onClick={(e) => {
                    if (!hasInput) e.preventDefault();
                    else handleCreatePortfolio(e);
                  }}
                >
                  {loading === "paste" ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Generating...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Generate <ArrowRight className="w-4 h-4" />
                    </span>
                  )}
                </Button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-[var(--color-danger)] font-medium bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/30 rounded-xl px-4 py-1">
                {error}
              </p>
            )}
            <p className="text-sm text-[var(--color-muted)] font-medium mt-2">
              You can edit everything in with AI. No Credit Card required.
            </p>

            {/* Alternative Connect Options */}
            {/* <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4 border-t border-[var(--color-border)] max-w-lg mx-auto">
              <span className="text-sm text-[var(--color-muted)]">Or import from</span>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleLinkedIn}
                  disabled={!!loading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-subtle)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-border)] transition-all text-sm font-medium disabled:opacity-60"
                >
                  {loading === "linkedin" ? (
                    <span className="w-4 h-4 border-2 border-[var(--color-border)] border-t-[var(--color-ink)] rounded-full animate-spin" />
                  ) : (
                    <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                  )}
                  LinkedIn
                </button>
                <button
                  type="button"
                  onClick={handleFacebook}
                  disabled={!!loading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-subtle)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-border)] transition-all text-sm font-medium disabled:opacity-60"
                >
                  {loading === "facebook" ? (
                    <span className="w-4 h-4 border-2 border-[var(--color-border)] border-t-[var(--color-ink)] rounded-full animate-spin" />
                  ) : (
                    <Facebook className="w-4 h-4 text-[#1877F2]" />
                  )}
                  Facebook
                </button>
              </div>
            </div> */}
          </form>
        </div>
        </div>

        {/* Floating cards — default position: absolute on hero, theme-aware, all widths */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="absolute left-[3%] sm:left-[4%] top-[20%] sm:top-[18%] z-20 w-28 sm:w-36 md:w-40 lg:w-44">
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="rounded-xl md:rounded-2xl bg-[var(--color-surface)]/95 backdrop-blur-xl border border-[var(--color-border)] shadow-xl overflow-hidden">
            <div className="h-12 sm:h-14 md:h-16 bg-[color-mix(in_oklab,var(--color-accent)_18%,var(--color-subtle))] flex items-center justify-center">
              <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center">
                <span className="text-xs sm:text-sm font-bold text-[var(--color-accent)]">JD</span>
              </div>
            </div>
            <div className="p-2 md:p-3">
              <h4 className="font-medium text-[var(--color-ink)] text-xs truncate">Jane Doe</h4>
              <p className="text-[10px] md:text-xs text-[var(--color-muted)] truncate">Product Designer</p>
            </div>
          </motion.div>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.65 }} className="absolute left-[4%] sm:left-[5%] bottom-[20%] sm:bottom-[22%] z-20 w-28 sm:w-32 md:w-40 lg:w-44">
          <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.3 }} className="rounded-xl md:rounded-2xl bg-[var(--color-surface)]/95 backdrop-blur-xl border border-[var(--color-border)] shadow-xl p-3 md:p-4">
            <div className="flex items-center gap-1.5 mb-1 md:mb-2">
              <Layout className="w-3.5 h-3.5 md:w-4 md:h-4 text-[var(--color-muted)]" />
              <span className="text-[10px] md:text-xs text-[var(--color-muted)]">Portfolio Views</span>
            </div>
            <div className="flex items-end gap-1.5">
              <span className="text-lg md:text-2xl font-bold text-[var(--color-ink)]">2.4k</span>
              <span className="text-[10px] text-[var(--color-success)] mb-0.5">+12%</span>
            </div>
          </motion.div>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }} className="absolute right-[3%] sm:right-[4%] top-[18%] sm:top-[16%] z-20 w-28 sm:w-32 md:w-36 lg:w-40">
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} className="rounded-xl md:rounded-2xl bg-[var(--color-surface)]/95 backdrop-blur-xl border border-[var(--color-border)] shadow-xl p-3 md:p-4">
            <div className="flex items-center gap-1.5 mb-2 md:mb-3">
              <Star className="w-3.5 h-3.5 md:w-4 md:h-4 text-[var(--color-accent)]" />
              <span className="text-[10px] md:text-xs font-semibold text-[var(--color-ink)]">Top Rated</span>
            </div>
            <div className="space-y-1 text-[10px] md:text-xs">
              <div className="flex justify-between"><span className="text-[var(--color-muted)]">Templates</span><span className="font-medium text-[var(--color-ink)]">50+</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-muted)]">Users</span><span className="font-medium text-[var(--color-ink)]">10k+</span></div>
            </div>
          </motion.div>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.75 }} className="absolute right-[4%] sm:right-[5%] bottom-[22%] sm:bottom-[24%] z-20 w-28 sm:w-32 md:w-40 lg:w-44">
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }} className="rounded-xl md:rounded-2xl bg-[var(--color-surface)]/95 backdrop-blur-xl border border-[var(--color-border)] shadow-xl p-3 md:p-4">
            <Globe className="w-4 h-4 md:w-5 md:h-5 text-[var(--color-muted)] mb-1.5 md:mb-2" />
            <h4 className="font-medium text-[var(--color-ink)] text-xs md:text-sm">Custom Domain</h4>
            <p className="text-[10px] md:text-xs text-[var(--color-muted)] truncate">you.foliocraft.com</p>
            <div className="mt-1.5 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)]" />
              <span className="text-[10px] text-[var(--color-success)]">Live</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Hero decorative shapes — mixed: sharp square, circle, rounded-xl, pill */}
        <motion.div aria-hidden className="pointer-events-none absolute top-16 left-[8%] w-4 h-4 md:w-5 md:h-5 border-2 border-[var(--color-accent)]/25 rounded-none z-10 opacity-80" animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} />
        <motion.div aria-hidden className="pointer-events-none absolute top-24 right-[6%] md:right-[10%] w-2.5 h-2.5 md:w-3 md:h-3 bg-[var(--color-accent)]/20 rounded-full z-10" animate={{ rotate: -360 }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }} />
        <motion.div aria-hidden className="pointer-events-none absolute top-1/2 left-[5%] w-3 h-3 bg-[var(--color-accent)]/15 rounded-full z-10 hidden sm:block" animate={{ y: [0, 8, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden className="pointer-events-none absolute bottom-32 left-[15%] w-5 h-5 md:w-6 md:h-6 border border-[var(--color-border)] rounded-xl z-10 opacity-60 hidden md:block" animate={{ rotate: -360 }} transition={{ duration: 35, repeat: Infinity, ease: "linear" }} />
        <motion.div aria-hidden className="pointer-events-none absolute bottom-24 right-[12%] w-2 h-2 bg-[var(--color-accent)]/30 rounded-full z-10" animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden className="pointer-events-none absolute top-[22%] right-[14%] w-6 h-2 rounded-full bg-[var(--color-border)]/40 z-10 hidden lg:block" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden className="pointer-events-none absolute bottom-40 left-[10%] w-3 h-3 border border-[var(--color-accent)]/20 rounded-sm z-10" animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} />

        {/* Bottom edge */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--color-border)] to-transparent pointer-events-none" />
      </motion.section>

      {/* Features */}
      <section className="py-24 md:py-32 bg-[var(--color-surface)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[var(--color-border)] to-transparent" />
        <motion.div aria-hidden className="absolute top-20 right-[5%] w-3 h-3 rounded-full bg-[var(--color-accent)]/20 pointer-events-none" animate={{ y: [0, 6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden className="absolute top-1/3 left-[8%] w-4 h-4 border border-[var(--color-border)] rounded-none pointer-events-none opacity-60" animate={{ rotate: 360 }} transition={{ duration: 28, repeat: Infinity, ease: "linear" }} />
        <motion.div aria-hidden className="absolute bottom-24 right-[10%] w-2 h-2 rounded-full bg-[var(--color-accent)]/25 pointer-events-none" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden className="absolute top-1/2 right-[12%] w-5 h-5 border-2 border-[var(--color-accent)]/15 rounded-2xl pointer-events-none hidden md:block" animate={{ rotate: -360 }} transition={{ duration: 24, repeat: Infinity, ease: "linear" }} />
        <motion.div aria-hidden className="absolute bottom-16 left-[12%] w-2 h-2 rounded-sm bg-[var(--color-border)]/50 pointer-events-none" animate={{ y: [0, -4, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }} />
        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--color-ink)] mb-4">
              Everything you need to stand out
            </h2>
            <p className="text-lg md:text-xl text-[var(--color-muted)] font-light">
              Stop wrestling with website builders. We&apos;ve streamlined the process so you can focus on your work.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
            {[
              { icon: Zap, title: "Lightning Fast", desc: "Generate a complete portfolio in under 60 seconds from your existing resume." },
              { icon: Layout, title: "Stunning Templates", desc: "Choose from professionally designed templates that look great on any device." },
              { icon: Globe, title: "Custom Domains", desc: "Connect your own domain name to make your portfolio truly yours." },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-2xl bg-[var(--color-subtle)] border border-[var(--color-border)] hover:border-[color-mix(in_oklab,var(--color-accent)_30%,transparent)] hover:bg-[var(--color-accent-muted)]/50 transition-colors"
              >
                <div className="w-14 h-14 rounded-2xl bg-[var(--color-accent-muted)] border border-[color-mix(in_oklab,var(--color-accent)_20%,transparent)] flex items-center justify-center mb-6">
                  <feature.icon className="w-6 h-6 text-[var(--color-accent)]" />
                </div>
                <h3 className="text-xl md:text-2xl font-semibold tracking-tight text-[var(--color-ink)] mb-3">{feature.title}</h3>
                <p className="text-[var(--color-muted)] leading-relaxed font-light">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 md:py-28 bg-[var(--color-paper)] relative overflow-hidden">
        <motion.div aria-hidden className="absolute top-16 left-[12%] w-5 h-5 border-2 border-[var(--color-accent)]/20 rounded-md pointer-events-none" animate={{ rotate: -360 }} transition={{ duration: 32, repeat: Infinity, ease: "linear" }} />
        <motion.div aria-hidden className="absolute top-40 right-[8%] w-2.5 h-2.5 rounded-full bg-[var(--color-accent)]/15 pointer-events-none" animate={{ y: [0, -8, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden className="absolute bottom-20 left-[6%] w-3 h-3 rounded-full bg-[var(--color-border)] opacity-50 pointer-events-none hidden sm:block" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden className="absolute top-1/4 right-[6%] w-4 h-4 border border-[var(--color-border)] rounded-none pointer-events-none opacity-40" animate={{ rotate: 360 }} transition={{ duration: 26, repeat: Infinity, ease: "linear" }} />
        <motion.div aria-hidden className="absolute bottom-32 right-[14%] w-4 h-2 rounded-full bg-[var(--color-accent)]/20 pointer-events-none hidden sm:block" animate={{ x: [0, 4, 0] }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }} />
        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-14 md:mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[var(--color-ink)] mb-4">
              How it works
            </h2>
            <p className="text-lg text-[var(--color-muted)] font-light">
              From your resume to a live portfolio in three simple steps.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto relative">
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-[var(--color-border)] via-[var(--color-accent)]/40 to-[var(--color-border)]" />
            {[
              { step: "01", title: "Upload your data", desc: "Paste your resume, upload a PDF, or connect your LinkedIn. We'll extract your experience and skills automatically." },
              { step: "02", title: "Choose a design", desc: "Select from our library of professional templates. Customize colors, fonts, and layouts to match your personal brand." },
              { step: "03", title: "Publish & share", desc: "Get a custom foliocraft.com URL instantly, or connect your own domain. Share your new portfolio with the world." }
            ].map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative z-10 flex flex-col items-center text-center"
              >
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-[var(--color-surface)] border-2 border-[var(--color-border)] flex items-center justify-center mb-6 shadow-sm">
                  <span className="font-display text-xl md:text-2xl font-bold text-[var(--color-accent)]">{step.step}</span>
                </div>
                <h3 className="text-lg md:text-xl font-semibold text-[var(--color-ink)] mb-3">{step.title}</h3>
                <p className="text-[var(--color-muted)] leading-relaxed font-light text-sm md:text-base">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates Showcase — loaded from API */}
      <section className="py-24 md:py-32 bg-[var(--color-subtle)] border-y border-[var(--color-border)] relative overflow-hidden">
        <motion.div aria-hidden className="absolute top-24 right-[15%] w-4 h-4 rounded-full bg-[var(--color-accent)]/20 pointer-events-none" animate={{ y: [0, 5, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden className="absolute bottom-32 left-[10%] w-5 h-5 border border-[var(--color-border)] rounded-2xl pointer-events-none opacity-50" animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }} />
        <motion.div aria-hidden className="absolute top-1/3 left-[8%] w-3 h-3 rounded-none bg-[var(--color-accent)]/15 pointer-events-none" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden className="absolute bottom-24 right-[10%] w-6 h-2 rounded-full bg-[var(--color-border)]/40 pointer-events-none hidden md:block" animate={{ y: [0, -3, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} />
        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <div className="max-w-3xl mb-12 md:mb-16">
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--color-ink)] mb-4">
              Templates that fit your craft
            </h2>
            <p className="text-lg text-[var(--color-muted)] font-light">
              Choose a design that matches your style. Every template is responsive and ready to customize.
            </p>
          </div>
        </div>
        {loadingTemplates ? (
          <div className="container mx-auto px-4 md:px-8 flex items-center justify-center gap-3 py-20">
            <Loader2 className="w-6 h-6 animate-spin text-muted" />
            <span className="text-sm font-medium text-muted animate-pulse">Loading templates…</span>
          </div>
        ) : (
          <>
            <div className="container mx-auto px-4 md:px-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
                {(templates.length ? templates : FALLBACK_TEMPLATES).map((template, i) => (
                  <motion.div
                    key={template._id || template.machineName || i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ delay: Math.min(i * 0.1, 0.3) }}
                    className="group"
                  >
                    <Link
                      href="/templates"
                      className="block h-full rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden shadow-sm hover:shadow-xl hover:border-[color-mix(in_oklab,var(--color-accent)_40%,var(--color-border))] transition-all duration-300"
                    >
                      <div className="aspect-[4/3] relative overflow-hidden bg-[var(--color-subtle)]">
                        {template.image ? (
                          <img
                            src={template.image}
                            alt={template.name || ""}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6 bg-gradient-to-br from-[color-mix(in_oklab,var(--color-accent)_12%,var(--color-subtle))] to-[var(--color-subtle)]">
                            <div className="w-14 h-14 rounded-xl bg-[var(--color-accent-muted)] flex items-center justify-center">
                              <LayoutTemplate className="w-7 h-7 text-[var(--color-accent)]" />
                            </div>
                            <div className="w-full max-w-[180px] space-y-2">
                              <div className="h-2 rounded-full bg-[var(--color-border)]/80 w-full" />
                              <div className="h-2 rounded-full bg-[var(--color-border)]/60 w-4/5" />
                              <div className="h-2 rounded-full bg-[var(--color-border)]/50 w-3/5" />
                            </div>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-[var(--color-ink)]/0 group-hover:bg-[var(--color-ink)]/5 transition-colors" />
                      </div>
                      <div className="p-5">
                        <h3 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-1.5 group-hover:text-[var(--color-accent)] transition-colors">
                          {template.name || "Template"}
                        </h3>
                        {template.description ? (
                          <p className="text-sm text-[var(--color-muted)] line-clamp-2 leading-relaxed">
                            {template.description}
                          </p>
                        ) : (
                          <p className="text-sm text-[var(--color-muted)]">Professional layout, ready to customize.</p>
                        )}
                        <span className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-[var(--color-accent)] opacity-0 group-hover:opacity-100 transition-opacity">
                          View template
                          <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="container mx-auto px-4 md:px-8 mt-12 md:mt-16 text-center">
              <Link
                href="/templates"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-3.5 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-muted)] hover:text-[var(--color-accent)] transition-all"
              >
                Browse all templates
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </section>

    {/* Testimonials — theme-aware */}
    <section className="py-24 md:py-32 bg-[var(--color-subtle)] border-y border-[var(--color-border)] relative overflow-hidden">
      <motion.div aria-hidden className="absolute top-20 left-[8%] w-3 h-3 border border-[var(--color-accent)]/25 rounded-sm pointer-events-none" animate={{ rotate: -360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} />
      <motion.div aria-hidden className="absolute bottom-28 right-[12%] w-2.5 h-2.5 rounded-full bg-[var(--color-accent)]/20 pointer-events-none" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div aria-hidden className="absolute top-1/2 right-[8%] w-5 h-5 border-2 border-[var(--color-border)] rounded-2xl pointer-events-none opacity-40 hidden md:block" animate={{ rotate: 360 }} transition={{ duration: 28, repeat: Infinity, ease: "linear" }} />
      <motion.div aria-hidden className="absolute bottom-20 left-[14%] w-4 h-2 rounded-full bg-[var(--color-accent)]/15 pointer-events-none" animate={{ x: [0, -3, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }} />
      <div className="container mx-auto px-4 md:px-8 text-center relative z-10">
        <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--color-ink)] mb-14 md:mb-20">
          Loved by professionals worldwide
        </h2>
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {[
            { quote: "I uploaded my resume and had a beautiful portfolio 2 minutes later. It's almost like magic.", author: "Alex Chen", role: "Software Engineer", img: "https://picsum.photos/seed/u1/100/100" },
            { quote: "The templates are gorgeous. I've received so many compliments on my new site since switching to FolioCraft.", author: "Jamie Smith", role: "Product Designer", img: "https://picsum.photos/seed/u2/100/100" },
            { quote: "Finally, a portfolio builder that doesn't require me to learn a complex design tool. Simple and effective.", author: "Taylor Reed", role: "Marketing Manager", img: "https://picsum.photos/seed/u3/100/100" },
          ].map((testimonial, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 md:p-8 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] text-left hover:border-[color-mix(in_oklab,var(--color-accent)_30%,transparent)] hover:shadow-lg transition-all"
            >
              <div className="flex gap-1 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 text-[var(--color-accent)] fill-[var(--color-accent)]" />
                ))}
              </div>
              <p className="text-base md:text-lg text-[var(--color-ink)]/90 mb-8 leading-relaxed font-light">
                &quot;{testimonial.quote}&quot;
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[var(--color-subtle)] overflow-hidden border border-[var(--color-border)] shrink-0">
                  <img src={testimonial.img} alt={testimonial.author} className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="font-medium text-[var(--color-ink)]">{testimonial.author}</div>
                  <div className="text-sm text-[var(--color-muted)]">{testimonial.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Pricing */}
    <section className="py-24 md:py-32 bg-[var(--color-subtle)] relative overflow-hidden">
      <motion.div aria-hidden className="absolute top-32 right-[6%] w-4 h-4 rounded-full bg-[var(--color-accent)]/15 pointer-events-none" animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div aria-hidden className="absolute bottom-24 left-[8%] w-5 h-5 border border-[var(--color-border)] rounded-xl pointer-events-none opacity-50" animate={{ rotate: 360 }} transition={{ duration: 35, repeat: Infinity, ease: "linear" }} />
      <motion.div aria-hidden className="absolute top-20 left-[10%] w-3 h-3 border border-[var(--color-accent)]/20 rounded-none pointer-events-none" animate={{ rotate: -360 }} transition={{ duration: 22, repeat: Infinity, ease: "linear" }} />
      <motion.div aria-hidden className="absolute bottom-36 right-[12%] w-2 h-2 rounded-full bg-[var(--color-border)]/60 pointer-events-none" animate={{ y: [0, 5, 0] }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }} />
      <div className="container mx-auto px-4 md:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--color-ink)] mb-4">
            Simple, transparent pricing
          </h2>
          <p className="text-lg md:text-xl text-[var(--color-muted)] font-light">
            Start for free, upgrade when you need more power.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
          <div className="bg-[var(--color-surface)] rounded-3xl p-8 md:p-10 border border-[var(--color-border)] shadow-sm flex flex-col">
            <h3 className="text-2xl font-semibold text-[var(--color-ink)] mb-2">Basic</h3>
            <p className="text-[var(--color-muted)] mb-6">Perfect for getting started</p>
            <div className="mb-8 flex items-baseline gap-1">
              <span className="text-4xl md:text-5xl font-bold text-[var(--color-ink)]">$0</span>
              <span className="text-[var(--color-muted)] font-medium">/forever</span>
            </div>
            <ul className="space-y-3 mb-10 flex-1">
              {["1 Portfolio", "Basic templates", "foliocraft.com subdomain", "Community support"].map((feature, i) => (
                <li key={i} className="flex items-center gap-3 text-[var(--color-muted)]">
                  <CheckCircle2 className="w-5 h-5 text-[var(--color-accent)] shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Button variant="outline" className="w-full py-5 rounded-xl text-base border-[var(--color-border)] text-[var(--color-ink)] hover:bg-[var(--color-subtle)]" onClick={() => window.scrollTo(0, 0)}>
              Start for free
            </Button>
          </div>
          <div className="bg-[var(--color-ink)] rounded-3xl p-8 md:p-10 border border-[var(--color-border)] shadow-xl flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 bg-[var(--color-accent)]/20" />
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-2xl font-semibold text-[var(--color-paper)]">Pro</h3>
                <span className="bg-[var(--color-accent)]/20 text-[var(--color-accent)] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">Most Popular</span>
              </div>
              <p className="text-[var(--color-paper)]/70 mb-6">For serious professionals</p>
              <div className="mb-8 flex items-baseline gap-1">
                <span className="text-4xl md:text-5xl font-bold text-[var(--color-paper)]">$9</span>
                <span className="text-[var(--color-paper)]/60 font-medium">/month</span>
              </div>
              <ul className="space-y-3 mb-10 flex-1">
                {["Unlimited Portfolios", "Premium templates & blocks", "Custom domain connection", "Advanced analytics", "Remove FolioCraft branding", "Priority support"].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-[var(--color-paper)]/85">
                    <CheckCircle2 className="w-5 h-5 text-[var(--color-accent)] shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Link href="/pricing">
                <Button className="w-full py-5 rounded-xl text-base bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white border-0 shadow-lg">
                  Upgrade to Pro
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* FAQ — accordion */}
    <section className="py-24 md:py-32 bg-[var(--color-surface)] relative overflow-hidden">
      <motion.div aria-hidden className="absolute top-20 right-[10%] w-3 h-3 rounded-full bg-[var(--color-accent)]/20 pointer-events-none" animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div aria-hidden className="absolute bottom-32 left-[6%] w-4 h-4 border border-[var(--color-accent)]/20 rounded-none pointer-events-none" animate={{ rotate: -360 }} transition={{ duration: 28, repeat: Infinity, ease: "linear" }} />
      <motion.div aria-hidden className="absolute top-1/3 left-[10%] w-2 h-6 rounded-full bg-[var(--color-border)]/50 pointer-events-none hidden sm:block" animate={{ y: [0, 4, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div aria-hidden className="absolute bottom-20 right-[8%] w-5 h-5 border-2 border-[var(--color-accent)]/15 rounded-xl pointer-events-none" animate={{ rotate: 360 }} transition={{ duration: 22, repeat: Infinity, ease: "linear" }} />
      <div className="container mx-auto px-4 md:px-8 max-w-4xl relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[var(--color-ink)] mb-4">
            Frequently asked questions
          </h2>
        </div>
        <div className="space-y-3">
          {[
            { q: "Do I need to know how to code?", a: "Not at all. FolioCraft is completely no-code. Our AI extracts your information and our visual builder lets you customize everything with simple controls." },
            { q: "Can I use my own domain name?", a: "Yes, users on the Pro plan can easily connect any custom domain (like yourname.com) to their portfolio." },
            { q: "Can I create multiple portfolios?", a: "Pro users can create unlimited portfolios. This is great if you want to tailor different versions of your portfolio for specific job applications." },
            { q: "Is my data secure?", a: "Absolutely. We don't share or sell your data. If you use the basic version without an account, your data stays in your browser's local storage." }
          ].map((faq, i) => {
            const isOpen = openFaqIndex === i;
            return (
              <motion.div
                key={i}
                initial={false}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-subtle)]/50 overflow-hidden transition-colors hover:border-[color-mix(in_oklab,var(--color-accent)_25%,transparent)]"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 p-5 md:p-6 text-left"
                >
                  <h4 className="text-base md:text-lg font-semibold text-[var(--color-ink)] pr-8">{faq.q}</h4>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    className="shrink-0 w-8 h-8 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center"
                  >
                    <ChevronDown className="w-4 h-4 text-[var(--color-muted)]" />
                  </motion.span>
                </button>
                <motion.div
                  initial={false}
                  animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <p className="px-5 md:px-6 pb-5 md:pb-6 pt-0 text-[var(--color-muted)] font-light leading-relaxed">
                    {faq.a}
                  </p>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>

    {/* Final CTA — one clear idea, not generic */}
    <section className="py-20 md:py-28 border-t border-[var(--color-border)] bg-[var(--color-paper)] relative overflow-hidden">
      <motion.div aria-hidden className="absolute top-1/4 left-[15%] w-2 h-2 rounded-full bg-[var(--color-accent)]/25 pointer-events-none" animate={{ y: [0, 6, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div aria-hidden className="absolute bottom-1/4 right-[18%] w-4 h-4 border border-[var(--color-border)] rounded-md pointer-events-none opacity-40" animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }} />
      <motion.div aria-hidden className="absolute top-1/3 right-[12%] w-3 h-3 rounded-none bg-[var(--color-border)]/40 pointer-events-none" animate={{ rotate: -360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} />
      <motion.div aria-hidden className="absolute bottom-1/3 left-[10%] w-5 h-2 rounded-full bg-[var(--color-accent)]/15 pointer-events-none hidden sm:block" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }} />
      <div className="container mx-auto px-4 md:px-8 max-w-3xl text-center relative z-10">
        <p className="font-display text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--color-ink)] mb-4 leading-tight">
          One link. Your best work.
        </p>
        <p className="text-lg text-[var(--color-muted)] mb-10 max-w-xl mx-auto">
          No signup to start. Paste your resume, get a portfolio—then share the link anywhere.
        </p>
        <Button
          className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white rounded-full px-8 py-5 h-auto text-base font-semibold shadow-lg border-0 transition-all hover:scale-[1.02] active:scale-[0.98]"
          onClick={() => document.getElementById("hero-cta")?.scrollIntoView({ behavior: "smooth" })}
        >
          Start now — it&apos;s free
        </Button>
      </div>
    </section>
    </>
    )}
    </div>
  );
}
