'use client';

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import {
  Upload, ArrowRight, CheckCircle2, Star, Zap, Layout, Globe,
  Sparkles, LayoutTemplate, Loader2, ChevronDown, Palette,
  ChevronLeft, ShieldCheck, Timer, MousePointer2,
  Crown, BadgeDollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/Button.jsx";
import { APP_CONFIG, STORAGE_KEYS } from "@/lib/config";

const BUILDER_DATA_KEY = STORAGE_KEYS.builderInitial;

const FALLBACK_TEMPLATES = [
  { _id: "elegance",  name: "Elegance", machineName: "elegance", image: "", description: "Clean, professional layout." },
  { _id: "minimal",   name: "Minimal",  machineName: "minimal",  image: "", description: "Minimalist single-page." },
  { _id: "aurora",    name: "Aurora",   machineName: "aurora",   image: "", description: "Bold, modern portfolio." },
];

const LOADING_MESSAGES = [
  "Reading your experience...",
  "Extracting skills & highlights...",
  "Structuring your story...",
  "Preparing your portfolio...",
  "Almost there...",
];

const THEME_PRESETS = [
  { id: "amber",   name: "Amber",   desc: "Warm & professional", primary: "#d97706", secondary: "#b45309", customization: { primaryColor: "#d97706", secondaryColor: "#b45309", backgroundColor: "#faf9f6", textColor: "#1c1917", textMutedColor: "#78716c" } },
  { id: "violet",  name: "Violet",  desc: "Creative & bold",     primary: "#7c3aed", secondary: "#6d28d9", customization: { primaryColor: "#7c3aed", secondaryColor: "#6d28d9", backgroundColor: "#faf5ff", textColor: "#2e1065", textMutedColor: "#6b7280" } },
  { id: "blue",    name: "Blue",    desc: "Trust & clarity",     primary: "#2563eb", secondary: "#1d4ed8", customization: { primaryColor: "#2563eb", secondaryColor: "#1d4ed8", backgroundColor: "#f8fafc", textColor: "#0f172a", textMutedColor: "#64748b" } },
  { id: "emerald", name: "Emerald", desc: "Fresh & growth",      primary: "#059669", secondary: "#047857", customization: { primaryColor: "#059669", secondaryColor: "#047857", backgroundColor: "#f0fdf4", textColor: "#064e3b", textMutedColor: "#6b7280" } },
  { id: "slate",   name: "Slate",   desc: "Clean & minimal",     primary: "#475569", secondary: "#334155", customization: { primaryColor: "#475569", secondaryColor: "#334155", backgroundColor: "#f8fafc", textColor: "#0f172a", textMutedColor: "#64748b" } },
];

/* ─── Main export ─── */
export default function Home() {
  const router = useRouter();
  const [pasteValue, setPasteValue]               = useState("");
  const [file, setFile]                           = useState(null);
  const [dragActive, setDragActive]               = useState(false);
  const [loading, setLoading]                     = useState(null);
  const [error, setError]                         = useState(null);
  const [flowStep, setFlowStep]                   = useState("input");
  const [parsedData, setParsedData]               = useState(null);
  const [selectedThemeId, setSelectedThemeId]     = useState("violet");
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [templates, setTemplates]                 = useState([]);
  const [loadingTemplates, setLoadingTemplates]   = useState(true);
  const [openFaqIndex, setOpenFaqIndex]           = useState(null);
  const hasInput = pasteValue.trim().length > 0 || file;
  const heroDropDepth = useRef(0);

  useEffect(() => {
    fetch("/api/templates")
      .then((r) => r.json()).catch(() => ({}))
      .then((data) => {
        setTemplates(Array.isArray(data.templates) && data.templates.length ? data.templates : FALLBACK_TEMPLATES);
      })
      .catch(() => setTemplates(FALLBACK_TEMPLATES))
      .finally(() => setLoadingTemplates(false));
  }, []);

  useEffect(() => {
    if (flowStep !== "loading") return;
    const id = setInterval(() => setLoadingMessageIndex((i) => (i + 1) % LOADING_MESSAGES.length), 2200);
    return () => clearInterval(id);
  }, [flowStep]);

  const handleContinueToBuilder = () => {
    const preset = THEME_PRESETS.find((t) => t.id === selectedThemeId) || THEME_PRESETS[0];
    const payload = parsedData ? { ...parsedData, customization: preset.customization } : { templateId: "elegance", customization: preset.customization };
    if (typeof window !== "undefined") window.sessionStorage.setItem(BUILDER_DATA_KEY, JSON.stringify(payload));
    router.push("/builder");
  };

  const handleHeroDragEnter = (e) => { e.preventDefault(); e.stopPropagation(); heroDropDepth.current += 1; setDragActive(true); };
  const handleHeroDragLeave = (e) => { e.preventDefault(); e.stopPropagation(); heroDropDepth.current -= 1; if (heroDropDepth.current <= 0) { heroDropDepth.current = 0; setDragActive(false); } };
  const handleHeroDragOver  = (e) => { e.preventDefault(); e.stopPropagation(); if (e.dataTransfer) e.dataTransfer.dropEffect = "copy"; };
  const handleHeroDrop      = (e) => { e.preventDefault(); e.stopPropagation(); heroDropDepth.current = 0; setDragActive(false); const f = e.dataTransfer.files?.[0]; if (f) { setFile(f); setError(null); } };
  const handleFileChange    = (e) => { if (e.target.files?.[0]) { setFile(e.target.files[0]); setError(null); } };

  const handleCreatePortfolio = async (e) => {
    e.preventDefault();
    if (!hasInput) return;
    setError(null); setFlowStep("loading"); setLoadingMessageIndex(0); setLoading("paste");
    try {
      let res;
      if (file) {
        const fd = new FormData(); fd.append("file", file); if (pasteValue.trim()) fd.append("text", pasteValue.trim());
        res = await fetch("/api/parse-resume", { method: "POST", body: fd });
      } else {
        res = await fetch("/api/parse-resume", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: pasteValue.trim() }) });
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) { setError(data.error || "Too many requests. Please try again in a minute."); setLoading(null); setFlowStep("input"); return; }
      if (res.status === 415 || data.code === "UNSUPPORTED_FORMAT") { setError(data.error || "Unsupported file format. Please use PDF, DOC/DOCX, TXT, or CSV."); setLoading(null); setFlowStep("input"); return; }
      if (!res.ok) { setError(data.error || "Something went wrong. Please try again."); setLoading(null); setFlowStep("input"); return; }
      setParsedData(data); setFlowStep("theme");
    } catch { setError("Something went wrong. Please try again."); setLoading(null); setFlowStep("input"); }
    finally { setLoading(null); }
  };

  return (
    <div className="min-h-screen bg-[#f8f7fc] dark:bg-[#07071a] text-slate-900 dark:text-white">
      {/* ══ LOADING STEP ══════════════════════════════════════════════════════ */}
      {flowStep === "loading" && (
        <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 py-20 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full blur-[120px] opacity-20 bg-violet-500 pointer-events-none" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none" />

          <div className="max-w-md w-full text-center relative z-10">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative inline-block mb-10">
              <motion.div animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 2.5, repeat: Infinity }}
                className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-500 flex items-center justify-center shadow-2xl shadow-violet-500/30">
                <Sparkles className="w-11 h-11 text-white" />
              </motion.div>
              <motion.div animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-3xl border-2 border-violet-400/40" />
            </motion.div>

            <p className="text-xs font-bold uppercase tracking-widest text-violet-500 mb-3">Building your portfolio</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">We're almost done</h2>
            <motion.p key={loadingMessageIndex} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              className="text-slate-500 dark:text-slate-400 text-lg min-h-[2rem] mb-10">
              {LOADING_MESSAGES[loadingMessageIndex]}
            </motion.p>

            <div className="flex justify-center gap-2 mb-8">
              {LOADING_MESSAGES.map((_, i) => (
                <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${
                  i < loadingMessageIndex ? "w-8 bg-violet-500" : i === loadingMessageIndex ? "w-8 bg-violet-500 animate-pulse" : "w-2 bg-slate-200 dark:bg-white/10"
                }`} />
              ))}
            </div>
            <div className="h-1.5 w-full max-w-xs mx-auto rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                initial={{ width: "0%" }}
                animate={{ width: `${((loadingMessageIndex + 1) / LOADING_MESSAGES.length) * 100}%` }}
                transition={{ duration: 0.6 }} />
            </div>
          </div>
        </div>
      )}

      {/* ══ THEME STEP ════════════════════════════════════════════════════════ */}
      {flowStep === "theme" && parsedData && (() => {
        const selectedTheme = THEME_PRESETS.find((t) => t.id === selectedThemeId) || THEME_PRESETS[0];
        return (
          <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 py-16 relative overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20 pointer-events-none transition-colors duration-500" style={{ backgroundColor: selectedTheme.primary }} />
            <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[100px] opacity-15 pointer-events-none transition-colors duration-500" style={{ backgroundColor: selectedTheme.secondary }} />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

            <div className="w-full max-w-2xl mx-auto relative z-10">
              <div className="flex justify-center mb-5">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-500/20 text-xs font-semibold text-violet-600 dark:text-violet-400">
                  <Palette className="w-3.5 h-3.5" /> Step 2 — Personalize
                </span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white text-center mb-2 tracking-tight">Choose your theme</h2>
              <p className="text-slate-500 dark:text-slate-400 text-center mb-10">Pick a color style. You can change it anytime in the builder.</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-10">
                {THEME_PRESETS.map((theme) => (
                  <button key={theme.id} type="button" onClick={() => setSelectedThemeId(theme.id)}
                    className={`rounded-2xl border-2 p-4 text-left transition-all hover:-translate-y-1 ${
                      selectedThemeId === theme.id
                        ? "border-violet-500 bg-violet-50 dark:bg-violet-500/10 shadow-lg shadow-violet-500/20"
                        : "border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0c22] hover:border-slate-300 dark:hover:border-white/20"
                    }`}
                  >
                    <div className="flex gap-1.5 mb-3">
                      <span className="w-8 h-8 rounded-xl shadow-inner" style={{ backgroundColor: theme.primary }} />
                      <span className="w-6 h-8 rounded-xl shadow-inner" style={{ backgroundColor: theme.secondary }} />
                    </div>
                    <p className="font-semibold text-slate-900 dark:text-white text-sm">{theme.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{theme.desc}</p>
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                <button type="button" onClick={handleContinueToBuilder}
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold shadow-md shadow-violet-500/25 transition-all hover:-translate-y-0.5">
                  Continue to builder <ArrowRight className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => { setFlowStep("input"); setParsedData(null); }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ══ INPUT STEP ════════════════════════════════════════════════════════ */}
      {flowStep === "input" && (
        <>
          {/* ── HERO ── */}
          <section className="relative overflow-hidden pt-10 pb-20 md:pt-16 md:pb-28">
            {/* Background orbs */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-[130px] opacity-20 bg-violet-500 pointer-events-none -z-0" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[110px] opacity-15 bg-fuchsia-500 pointer-events-none -z-0" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.04)_1px,transparent_1px)] bg-[size:60px_60px] pointer-events-none -z-0" />

            <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
              {/* Badge */}
              <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 text-violet-600 dark:text-violet-400 text-sm font-medium mb-8">
                <Sparkles className="w-4 h-4" />
                {APP_CONFIG.appName} · Trusted by 10,000+ professionals
              </motion.div>

              {/* Headline */}
              <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08] mb-6">
                The portfolio maker{" "}
                <span className="bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
                  for people who ship.
                </span>
              </motion.h1>

              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed">
                Turn your resume into a polished, recruiter-ready site — templates, themes, and a visual editor included. No code, no blank page.
              </motion.p>

              {/* Trust pills */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
                className="flex flex-wrap justify-center gap-2 mb-10">
                {[
                  { Icon: Timer, label: "First draft in under 60 seconds" },
                  { Icon: MousePointer2, label: "Drag-and-drop builder" },
                  { Icon: ShieldCheck, label: "Your data stays yours" },
                ].map(({ Icon, label }) => (
                  <span key={label}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0c22] px-3.5 py-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 shadow-sm">
                    <Icon className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                    {label}
                  </span>
                ))}
              </motion.div>

              {/* ── Upload / Paste form ── */}
              <motion.div id="hero-cta" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="max-w-2xl mx-auto scroll-mt-24">
                <form onSubmit={handleCreatePortfolio}>
                  <div className={`relative rounded-2xl transition-all duration-300 ${
                    dragActive
                      ? "ring-2 ring-violet-500 shadow-xl shadow-violet-500/20 scale-[1.01]"
                      : "shadow-lg shadow-slate-900/8 dark:shadow-black/30"
                  }`}
                    onDragEnter={handleHeroDragEnter} onDragLeave={handleHeroDragLeave}
                    onDragOver={handleHeroDragOver}   onDrop={handleHeroDrop}
                  >
                    {dragActive && (
                      <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-violet-50/90 dark:bg-violet-500/10 ring-1 ring-inset ring-violet-400/40 pointer-events-none">
                        <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">Drop your resume here</p>
                      </div>
                    )}
                    <textarea
                      value={pasteValue}
                      onChange={(e) => { setPasteValue(e.target.value); setError(null); }}
                      placeholder="Paste your resume, a short bio, or a few lines about your experience and skills…"
                      rows={5}
                      className="w-full min-h-[11rem] px-5 pt-5 pb-16 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0c22] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-300 dark:focus:border-violet-500/50 transition-all resize-y text-base"
                    />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <label className="p-2 rounded-xl text-slate-400 dark:text-slate-500 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 cursor-pointer transition-colors" title="Upload resume">
                          <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.doc,.docx,.txt,.csv" />
                          <Upload className="w-4 h-4" />
                        </label>
                        {file && (
                          <span className="flex items-center gap-1.5 text-xs font-medium bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-500/20">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {file.name}
                            <button type="button" onClick={(e) => { e.preventDefault(); setFile(null); setError(null); }} className="ml-0.5 hover:opacity-70">×</button>
                          </span>
                        )}
                      </div>
                      <button type="submit" disabled={!hasInput || !!loading}
                        className="inline-flex items-center gap-2 h-9 px-5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-md shadow-violet-500/25 transition-colors">
                        {loading === "paste"
                          ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Generating…</>
                          : <>Generate <ArrowRight className="w-3.5 h-3.5" /></>}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p className="mt-3 text-sm text-rose-600 dark:text-rose-400 font-medium bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl px-4 py-3">
                      {error}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-slate-400 dark:text-slate-500 text-center">
                    No credit card required. Refine everything in the builder.
                  </p>
                </form>
              </motion.div>
            </div>

            {/* Floating stat cards */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
              className="hidden xl:block absolute left-[4%] top-[22%]">
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="w-44 rounded-2xl bg-white dark:bg-[#0c0c22] border border-slate-200 dark:border-white/[0.08] shadow-xl p-4">
                <div className="flex items-center gap-2 mb-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-xs font-bold">JD</div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">Jane Doe</p>
                    <p className="text-[10px] text-slate-400">Product Designer</p>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Portfolio 80% complete</p>
              </motion.div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.65 }}
              className="hidden xl:block absolute left-[5%] bottom-[18%]">
              <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
                className="w-44 rounded-2xl bg-white dark:bg-[#0c0c22] border border-slate-200 dark:border-white/[0.08] shadow-xl p-4">
                <p className="text-[10px] text-slate-400 mb-1 flex items-center gap-1"><Layout className="w-3 h-3" /> Portfolio Views</p>
                <div className="flex items-end gap-1.5">
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">2.4k</span>
                  <span className="text-xs text-emerald-500 mb-0.5 font-semibold">+12%</span>
                </div>
              </motion.div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}
              className="hidden xl:block absolute right-[4%] top-[18%]">
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="w-44 rounded-2xl bg-white dark:bg-[#0c0c22] border border-slate-200 dark:border-white/[0.08] shadow-xl p-4">
                <div className="flex items-center gap-1 mb-3">
                  <Star className="w-3.5 h-3.5 text-violet-500 fill-violet-500" />
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">Top Rated</span>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between"><span className="text-slate-400">Templates</span><span className="font-semibold text-slate-900 dark:text-white">50+</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Users</span><span className="font-semibold text-slate-900 dark:text-white">10k+</span></div>
                </div>
              </motion.div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.75 }}
              className="hidden xl:block absolute right-[5%] bottom-[20%]">
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="w-44 rounded-2xl bg-white dark:bg-[#0c0c22] border border-slate-200 dark:border-white/[0.08] shadow-xl p-4">
                <Globe className="w-4 h-4 text-slate-400 mb-2" />
                <p className="text-xs font-semibold text-slate-900 dark:text-white">Custom Domain</p>
                <p className="text-[10px] text-slate-400 truncate">you.{APP_CONFIG.brandDomain}</p>
                <div className="flex items-center gap-1 mt-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[10px] text-emerald-500 font-medium">Live</span>
                </div>
              </motion.div>
            </motion.div>
          </section>

          {/* ── FEATURES ── */}
          <section id="features" className="py-20 md:py-28 bg-white dark:bg-[#0c0c22] border-t border-slate-200/80 dark:border-white/[0.06]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">

              {/* Metrics strip */}
              <div className="flex flex-wrap justify-center gap-x-14 gap-y-8 mb-20">
                {[
                  { value: "10,000+", label: "Portfolios live" },
                  { value: "< 60s",   label: "Time to first draft" },
                  { value: "50+",     label: "Professional templates" },
                  { value: "99.9%",   label: "Uptime" },
                ].map(({ value, label }) => (
                  <div key={label} className="text-center">
                    <p className="text-4xl font-extrabold bg-gradient-to-br from-violet-600 to-fuchsia-500 bg-clip-text text-transparent tabular-nums">{value}</p>
                    <p className="text-xs font-medium text-slate-400 dark:text-slate-500 mt-1.5 uppercase tracking-widest">{label}</p>
                  </div>
                ))}
              </div>

              <div className="text-center max-w-2xl mx-auto mb-14">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold uppercase tracking-wider mb-4">Why {APP_CONFIG.appName}</span>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">Everything you need to stand out</h2>
                <p className="text-slate-500 dark:text-slate-400 text-lg leading-relaxed">Stop wrestling with website builders. We've streamlined the whole process.</p>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                {[
                  { icon: Zap,    gradient: "from-violet-500 to-fuchsia-500", glow: "bg-violet-500",    iconBg: "bg-violet-50 dark:bg-violet-500/10",    iconColor: "text-violet-600 dark:text-violet-400", title: "Lightning Fast",     desc: "Generate a complete portfolio in under 60 seconds from your existing resume. No manual data entry." },
                  { icon: Layout, gradient: "from-blue-500 to-violet-500",    glow: "bg-blue-500",      iconBg: "bg-blue-50 dark:bg-blue-500/10",          iconColor: "text-blue-600 dark:text-blue-400",     title: "Stunning Templates",  desc: "Choose from professionally designed templates that look great on any device, any screen size." },
                  { icon: Globe,  gradient: "from-emerald-500 to-teal-500",   glow: "bg-emerald-500",   iconBg: "bg-emerald-50 dark:bg-emerald-500/10",    iconColor: "text-emerald-600 dark:text-emerald-400", title: "Custom Domains",    desc: "Connect your own domain name to make your portfolio truly yours. Free subdomain always included." },
                ].map((f, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                    className="group relative p-7 rounded-2xl bg-[#f8f7fc] dark:bg-[#07071a] border border-slate-200/80 dark:border-white/[0.06] hover:border-transparent hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 overflow-hidden">

                    {/* Corner glow */}
                    <div className={`absolute -top-8 -right-8 w-32 h-32 rounded-full ${f.glow} opacity-0 group-hover:opacity-10 blur-2xl transition-opacity duration-500 pointer-events-none`} />

                    {/* Icon */}
                    <div className={`relative w-14 h-14 rounded-2xl ${f.iconBg} flex items-center justify-center mb-6 overflow-hidden`}>
                      <div className={`absolute inset-0 bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                      <f.icon className={`w-6 h-6 ${f.iconColor} group-hover:text-white relative z-10 transition-colors duration-300`} />
                    </div>

                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2.5">{f.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{f.desc}</p>

                    {/* Bottom accent */}
                    <div className={`absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r ${f.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ── HOW IT WORKS ── */}
          <section className="py-20 md:py-28 border-t border-slate-200/80 dark:border-white/[0.06]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
              <div className="text-center max-w-2xl mx-auto mb-16">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold uppercase tracking-wider mb-4">How it works</span>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">Resume to live site in 3 steps</h2>
                <p className="text-slate-500 dark:text-slate-400">From your resume to a published portfolio in minutes — no design skills needed.</p>
              </div>
              <div className="grid md:grid-cols-3 gap-6 relative">
                {/* Dashed connector */}
                <div className="hidden md:block absolute top-12 left-[calc(33%+2.5rem)] right-[calc(33%+2.5rem)] border-t-2 border-dashed border-violet-200 dark:border-violet-500/20" />
                {[
                  { step: "01", icon: Upload,  gradient: "from-violet-500 to-fuchsia-500", shadow: "shadow-violet-500/25", title: "Upload your data",  desc: "Paste your resume, drop a PDF, or type a quick bio. AI reads it and structures your story automatically." },
                  { step: "02", icon: Palette, gradient: "from-blue-500 to-violet-500",    shadow: "shadow-blue-500/25",   title: "Pick your style",    desc: "Choose a template and a color theme. Every detail is editable in the visual builder." },
                  { step: "03", icon: Globe,   gradient: "from-emerald-500 to-teal-500",   shadow: "shadow-emerald-500/25",title: "Publish & share",    desc: `Get a live ${APP_CONFIG.brandDomain} URL in seconds. Connect your own domain anytime.` },
                ].map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}
                    className="relative z-10 flex flex-col items-center text-center group">
                    <div className={`relative w-24 h-24 rounded-3xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mb-6 shadow-xl ${s.shadow} group-hover:scale-105 transition-transform duration-300`}>
                      <s.icon className="w-9 h-9 text-white" strokeWidth={1.75} />
                      <span className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-white dark:bg-[#07071a] border-2 border-slate-100 dark:border-white/10 flex items-center justify-center text-[11px] font-extrabold text-slate-400 dark:text-slate-500 shadow-sm">
                        {s.step}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{s.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-[200px] mx-auto">{s.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ── TEMPLATES ── */}
          <section id="templates" className="py-20 md:py-28 bg-white dark:bg-[#0c0c22] border-t border-slate-200/80 dark:border-white/[0.06]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold uppercase tracking-wider mb-3">Gallery</span>
                  <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Templates that fit your craft</h2>
                </div>
                <Link href="/templates" className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 transition-colors">
                  Browse all <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {loadingTemplates ? (
                <div className="flex items-center justify-center gap-3 py-20">
                  <Loader2 className="w-5 h-5 animate-spin text-violet-500" />
                  <span className="text-sm text-slate-500 dark:text-slate-400">Loading templates…</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(templates.length ? templates : FALLBACK_TEMPLATES).map((t, i) => (
                    <motion.div key={t._id || i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: Math.min(i * 0.08, 0.25) }} className="group">
                      <Link href="/templates"
                        className="block rounded-2xl bg-[#f8f7fc] dark:bg-[#07071a] border border-slate-200 dark:border-white/[0.06] overflow-hidden hover:border-violet-200 dark:hover:border-violet-500/30 hover:shadow-xl transition-all duration-300">
                        <div className="aspect-[4/3] relative overflow-hidden bg-slate-100 dark:bg-white/5">
                          {t.image ? (
                            <img src={t.image} alt={t.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6 bg-gradient-to-br from-violet-50 dark:from-violet-500/5 to-slate-50 dark:to-white/[0.02]">
                              <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-500/10 flex items-center justify-center">
                                <LayoutTemplate className="w-6 h-6 text-violet-500" />
                              </div>
                              <div className="w-full max-w-[160px] space-y-2">
                                <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 w-full" />
                                <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 w-4/5" />
                                <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 w-3/5" />
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="p-5">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">{t.name || "Template"}</h3>
                            <ArrowRight className="w-4 h-4 text-slate-300 dark:text-white/20 group-hover:text-violet-500 transition-colors" />
                          </div>
                          {t.description && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{t.description}</p>}
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* ── TESTIMONIALS ── */}
          <section className="py-20 md:py-28 border-t border-slate-200/80 dark:border-white/[0.06]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="text-center mb-14">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold uppercase tracking-wider mb-4">Social proof</span>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">Loved by professionals worldwide</h2>
                <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">Real stories from people who landed jobs with their portfolio.</p>
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                {[
                  { quote: "I uploaded my resume and had a beautiful portfolio 2 minutes later. It's almost like magic.", author: "Alex Chen",    role: "Software Engineer",    img: "https://picsum.photos/seed/u1/100/100" },
                  { quote: `The templates are gorgeous. I've received so many compliments on my new site since switching to ${APP_CONFIG.appName}.`, author: "Jamie Smith", role: "Product Designer", img: "https://picsum.photos/seed/u2/100/100" },
                  { quote: "Finally, a portfolio builder that doesn't require me to learn a complex design tool.",      author: "Taylor Reed",  role: "Marketing Manager",    img: "https://picsum.photos/seed/u3/100/100" },
                ].map((t, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                    className="relative p-7 rounded-2xl bg-white dark:bg-[#0c0c22] border border-slate-200 dark:border-white/[0.07] text-left hover:border-violet-200 dark:hover:border-violet-500/20 hover:shadow-xl transition-all overflow-hidden group">
                    {/* Decorative quote mark */}
                    <span className="absolute top-3 right-5 text-8xl font-serif leading-none text-slate-100 dark:text-white/[0.04] select-none pointer-events-none group-hover:text-violet-100 dark:group-hover:text-violet-500/10 transition-colors">"</span>
                    <div className="flex gap-0.5 mb-5">
                      {[1,2,3,4,5].map((s) => <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />)}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 mb-6 leading-relaxed text-[15px] relative">{t.quote}</p>
                    <div className="flex items-center gap-3 pt-5 border-t border-slate-100 dark:border-white/[0.06]">
                      <img src={t.img} alt={t.author} className="w-10 h-10 rounded-full object-cover ring-2 ring-violet-100 dark:ring-violet-500/20 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.author}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ── PRICING ── */}
          <section id="pricing" className="py-20 md:py-28 bg-white dark:bg-[#0c0c22] border-t border-slate-200/80 dark:border-white/[0.06]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
              <div className="text-center mb-14">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold uppercase tracking-wider mb-4">Pricing</span>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-3">Simple, transparent pricing</h2>
                <p className="text-slate-500 dark:text-slate-400">Start for free, upgrade when you need more power.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                {/* Free */}
                <div className="rounded-2xl bg-[#f8f7fc] dark:bg-[#07071a] border border-slate-200 dark:border-white/[0.07] p-8 flex flex-col">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center">
                      <BadgeDollarSign className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Basic</h3>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Perfect for getting started</p>
                  <div className="flex items-baseline gap-1 mb-7">
                    <span className="text-4xl font-bold text-slate-900 dark:text-white">$0</span>
                    <span className="text-slate-400 dark:text-slate-500 text-sm">/forever</span>
                  </div>
                  <ul className="space-y-3 mb-8 flex-1">
                    {["1 Portfolio", "Basic templates", `${APP_CONFIG.brandDomain} subdomain`, "Community support"].map((f) => (
                      <li key={f} className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />{f}
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="w-full h-11 rounded-xl border-2 border-slate-200 dark:border-white/10 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:border-violet-300 dark:hover:border-violet-500/40 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                    Start for free
                  </button>
                </div>

                {/* Pro */}
                <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 border border-white/[0.08] p-8 flex flex-col relative overflow-hidden shadow-2xl shadow-slate-900/20">
                  <div className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 bg-violet-500/20 pointer-events-none" />
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                          <Crown className="w-4 h-4 text-white" />
                        </div>
                        <h3 className="text-lg font-semibold text-white">Pro</h3>
                      </div>
                      <span className="bg-violet-500/20 text-violet-300 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Most Popular</span>
                    </div>
                    <p className="text-white/60 text-sm mb-6">For serious professionals</p>
                    <div className="flex items-baseline gap-1 mb-7">
                      <span className="text-4xl font-bold text-white">$9</span>
                      <span className="text-white/50 text-sm">/month</span>
                    </div>
                    <ul className="space-y-3 mb-8 flex-1">
                      {["Unlimited Portfolios", "Premium templates", "Custom domains", "Advanced analytics", `Remove ${APP_CONFIG.appName} branding`, "Priority support 24/7"].map((f) => (
                        <li key={f} className="flex items-center gap-3 text-sm text-white/80">
                          <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />{f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/dashboard/pricing"
                      className="flex items-center justify-center gap-2 h-11 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/30 transition-all hover:-translate-y-0.5">
                      Upgrade to Pro <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ── FAQ ── */}
          <section id="faq" className="py-20 md:py-28 border-t border-slate-200/80 dark:border-white/[0.06]">
            <div className="max-w-3xl mx-auto px-4 sm:px-6">
              <div className="text-center mb-12">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold uppercase tracking-wider mb-4">FAQ</span>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">Frequently asked questions</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Straight answers about plans, domains, and your data.</p>
              </div>
              <div className="space-y-2">
                {[
                  { q: "Do I need to know how to code?", a: `Not at all. ${APP_CONFIG.appName} is completely no-code. Our AI extracts your information and our visual builder lets you customize everything.` },
                  { q: "Can I use my own domain name?", a: "Yes, users on the Pro plan can easily connect any custom domain (like yourname.com) to their portfolio." },
                  { q: "Can I create multiple portfolios?", a: "Pro users can create unlimited portfolios — great for tailoring versions for specific job applications." },
                  { q: "Is my data secure?", a: "Absolutely. We don't share or sell your data. If you use the basic version without an account, your data stays in your browser's local storage." },
                ].map((faq, i) => {
                  const isOpen = openFaqIndex === i;
                  return (
                    <div key={i} className={`rounded-2xl border transition-colors overflow-hidden ${
                      isOpen
                        ? "border-violet-200 dark:border-violet-500/30 bg-violet-50/50 dark:bg-violet-500/5"
                        : "border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0c0c22] hover:border-slate-300 dark:hover:border-white/[0.12]"
                    }`}>
                      <button type="button" onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left">
                        <span className="font-semibold text-slate-900 dark:text-white text-sm md:text-base">{faq.q}</span>
                        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}
                          className={`shrink-0 w-7 h-7 rounded-full border flex items-center justify-center transition-colors ${
                            isOpen
                              ? "bg-violet-600 border-violet-600 text-white"
                              : "border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-400"
                          }`}>
                          <ChevronDown className="w-3.5 h-3.5" />
                        </motion.div>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                            <p className="px-5 pb-5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{faq.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ── FINAL CTA ── */}
          <section className="py-20 md:py-28 border-t border-slate-200/80 dark:border-white/[0.06]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
              <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-purple-700 p-10 md:p-16 text-center relative overflow-hidden shadow-2xl shadow-violet-500/30">
                <div className="absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl bg-white/10 -translate-y-1/2 translate-x-1/4 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full blur-3xl bg-white/10 translate-y-1/2 -translate-x-1/4 pointer-events-none" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
                <div className="relative z-10">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-white/90 text-sm font-medium mb-7">
                    <Sparkles className="w-4 h-4" />
                    No credit card · No signup required
                  </div>
                  <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-5 tracking-tight">One link. Your best work.</h2>
                  <p className="text-white/75 mb-10 max-w-md mx-auto leading-relaxed text-lg">Paste your resume, get a portfolio in under a minute — then share it everywhere.</p>
                  <button type="button"
                    onClick={() => document.getElementById("hero-cta")?.scrollIntoView({ behavior: "smooth" })}
                    className="inline-flex items-center gap-2.5 h-14 px-10 rounded-2xl bg-white hover:bg-slate-50 text-violet-700 font-bold text-base shadow-xl transition-all hover:-translate-y-1 active:translate-y-0">
                    Start for free <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
