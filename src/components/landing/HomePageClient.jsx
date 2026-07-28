"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  ChevronLeft,
  Palette,
  Upload,
  Sparkles,
  Check,
  Sun,
  Moon,
  ArrowUpRight,
  ArrowRight,
  FileText,
  Layers,
  LayoutTemplate,
  Timer,
  Image as ImageIcon,
  PencilLine,
  ShieldCheck,
  CreditCard,
  Zap,
  Users,
  FileUp,
  Lock,
  Globe2,
} from "lucide-react";
import { APP_CONFIG, STORAGE_KEYS } from "@/lib/config";
import { ReactLenis } from "lenis/react";
import { useLandingMotion, LenisScrollSync } from "./useLandingMotion";
import StackingCompositions from "./StackingCompositions";
import TemplateGrid from "./TemplateGrid";
import HowItWorks from "./HowItWorks";
import Testimonials from "./Testimonials";
import LandingFooter from "./LandingFooter";
import FaqSection from "./FaqSection";
import "./awesomic-landing.css";
import "./glass-cinema.css";

const BUILDER_DATA_KEY = STORAGE_KEYS.builderInitial;

const LANDING_NAV = [
  { href: "#steps", label: "How it works", external: false },
  { href: "/templates", label: "Templates", external: true },
  { href: "/pricing", label: "Pricing", external: true },
  { href: "/contact", label: "Contact", external: true },
];

const LENIS_OPTIONS = {
  lerp: 0.075,
  duration: 1.35,
  smoothWheel: true,
  syncTouch: true,
  touchMultiplier: 1.35,
  wheelMultiplier: 0.88,
  orientation: "vertical",
  gestureOrientation: "vertical",
};

const FALLBACK_TEMPLATES = [
  { _id: "elegance", name: "Elegance", machineName: "elegance", image: "", description: "Clean, professional layout." },
  { _id: "lumen", name: "Lumen", machineName: "lumen", image: "", description: "Bright editorial portfolio." },
  { _id: "pulse", name: "Pulse", machineName: "pulse", image: "", description: "Bold, modern portfolio." },
  { _id: "creative", name: "Creative", machineName: "creative", image: "", description: "Expressive creative layout." },
];

const FEATURES = [
  {
    id: "linkedin",
    name: "One-click LinkedIn create",
    color: "#eff6ff",
    colorDark: "#1e293b",
    image: "/landing/features/feature-linkedin.png",
    blurb: "Import your LinkedIn profile in one click. Experience, skills, and projects become an editable portfolio draft instantly.",
    href: "#hero-cta",
    cta: "Try LinkedIn import",
  },
  {
    id: "pdf",
    name: "Résumé & PDF import",
    color: "#f8fafc",
    colorDark: "#18181b",
    image: "/landing/features/feature-pdf.png",
    blurb: "Upload a résumé or project deck. We extract your content, keep your images, and build a structured site you can edit.",
    href: "#hero-cta",
    cta: "Upload a file",
  },
  {
    id: "ai",
    name: "AI-written sections",
    color: "#f5f3ff",
    colorDark: "#1e1b4b",
    image: "/landing/features/feature-ai.png",
    blurb: "Generate polished About, project summaries, and skills from your source material — then refine every line in the editor.",
    href: "#hero-cta",
    cta: "Generate a draft",
  },
  {
    id: "publish",
    name: "Publish in minutes",
    color: "#ecfeff",
    colorDark: "#164e63",
    image: "/landing/features/feature-publish.png",
    blurb: "Go live on your subdomain or connect a custom domain. Preview privately first, then publish when you are ready.",
    href: "/pricing",
    cta: "See publishing plans",
  },
  {
    id: "analytics",
    name: "Analytics & enquiries",
    color: "#fafafa",
    colorDark: "#27272a",
    image: "/landing/features/feature-analytics.png",
    blurb: "Track visitors, see which projects perform, and collect client enquiries in one inbox — built into every Pro site.",
    href: "/pricing",
    cta: "Explore Pro features",
  },
];

const LOADING_MESSAGES = [
  "Reading your pages…",
  "Separating text from artwork…",
  "Matching captions…",
  "Writing your about page…",
  "Almost ready…",
];

const THEME_PRESETS = [
  { id: "zinc", name: "Zinc", desc: "Neutral marketplace", primary: "#09090b", secondary: "#27272a", customization: { primaryColor: "#09090b", secondaryColor: "#27272a", backgroundColor: "#f4f4f5", textColor: "#09090b", textMutedColor: "#52525b" } },
  { id: "graphite", name: "Graphite", desc: "Dark & precise", primary: "#18181b", secondary: "#3f3f46", customization: { primaryColor: "#18181b", secondaryColor: "#3f3f46", backgroundColor: "#fafafa", textColor: "#18181b", textMutedColor: "#71717a" } },
  { id: "signal", name: "Signal", desc: "Blue punctuation", primary: "#2563eb", secondary: "#09090b", customization: { primaryColor: "#2563eb", secondaryColor: "#09090b", backgroundColor: "#f4f4f5", textColor: "#09090b", textMutedColor: "#52525b" } },
  { id: "snow", name: "Snow", desc: "Minimal light", primary: "#27272a", secondary: "#71717a", customization: { primaryColor: "#27272a", secondaryColor: "#71717a", backgroundColor: "#ffffff", textColor: "#09090b", textMutedColor: "#71717a" } },
];

const HERO_ROLES = ["designer", "photographer", "architect", "developer", "founder"];

const GALLERY = [
  { name: "Kern Rebrand", meta: "Brand deck · 34 pages → 9 projects", tone: "" },
  { name: "Field Notes Vol. 3", meta: "Zine PDF · 22 pages → 6 projects", tone: "amber" },
  { name: "Halden Architects", meta: "Firm profile · 58 pages → 14 projects", tone: "blue" },
  { name: "Type Specimen — Ilo", meta: "Résumé PDF · 6 pages → 1 project", tone: "" },
];

/** Page-wide cinematic canvas: drifting colour orbs, film grain, vignette. */
function Atmosphere() {
  return (
    <>
      <div className="aw-atmos" aria-hidden="true">
        <span className="aw-atmos-orb aw-atmos-orb--a" />
        <span className="aw-atmos-orb aw-atmos-orb--b" />
        <span className="aw-atmos-orb aw-atmos-orb--c" />
        <span className="aw-atmos-grain" />
        <span className="aw-atmos-vignette" />
      </div>
      <div className="aw-beam" aria-hidden="true">
        <i />
      </div>
    </>
  );
}

export default function Home() {
  const router = useRouter();
  const rootRef = useRef(null);
  const [pasteValue, setPasteValue] = useState("");
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);
  const [flowStep, setFlowStep] = useState("input");
  const [parsedData, setParsedData] = useState(null);
  const [selectedThemeId, setSelectedThemeId] = useState("zinc");
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [loadProgress, setLoadProgress] = useState(8);
  const [heroRoleIndex, setHeroRoleIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [templates, setTemplates] = useState([]);
  const dropDepth = useRef(0);
  const { resolvedTheme, setTheme: setAppTheme } = useTheme();

  const hasInput = pasteValue.trim().length > 0 || file;
  const theme = mounted && resolvedTheme === "dark" ? "dark" : "light";

  useLandingMotion(rootRef, flowStep === "input");

  useEffect(() => {
    setMounted(true);
    try {
      const legacy = window.localStorage.getItem("portfolify-landing-theme");
      if (legacy === "dark" || legacy === "light") {
        setAppTheme(legacy);
        window.localStorage.removeItem("portfolify-landing-theme");
      }
    } catch {
      /* ignore */
    }
    // setAppTheme identity can churn; run once on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetch("/api/templates")
      .then((r) => r.json()).catch(() => ({}))
      .then((data) => {
        setTemplates(Array.isArray(data.templates) && data.templates.length ? data.templates : FALLBACK_TEMPLATES);
      })
      .catch(() => setTemplates(FALLBACK_TEMPLATES));
  }, []);

  useEffect(() => {
    if (flowStep !== "loading") return;

    setLoadingMessageIndex(0);
    setLoadProgress(8);

    const msgId = setInterval(() => {
      setLoadingMessageIndex((i) => Math.min(i + 1, LOADING_MESSAGES.length - 1));
    }, 2400);

    const tickId = setInterval(() => {
      setLoadProgress((p) => {
        if (p >= 92) return p;
        const step = Math.max(0.4, (92 - p) * 0.045);
        return Math.min(92, p + step);
      });
    }, 180);

    return () => {
      clearInterval(msgId);
      clearInterval(tickId);
    };
  }, [flowStep]);

  useEffect(() => {
    if (flowStep !== "loading") return;
    const targets = [14, 28, 44, 62, 78];
    const target = targets[loadingMessageIndex] ?? 78;
    setLoadProgress((p) => Math.max(p, target));
  }, [loadingMessageIndex, flowStep]);

  useEffect(() => {
    if (flowStep !== "input") return;
    const id = setInterval(() => setHeroRoleIndex((i) => (i + 1) % HERO_ROLES.length), 2200);
    return () => clearInterval(id);
  }, [flowStep]);

  const handleContinueToBuilder = () => {
    const preset = THEME_PRESETS.find((t) => t.id === selectedThemeId) || THEME_PRESETS[0];
    const payload = parsedData
      ? { ...parsedData, customization: preset.customization }
      : { templateId: "elegance", customization: preset.customization };
    if (typeof window !== "undefined") window.sessionStorage.setItem(BUILDER_DATA_KEY, JSON.stringify(payload));
    router.push("/builder");
  };

  const onDragEnter = (e) => { e.preventDefault(); e.stopPropagation(); dropDepth.current += 1; setDragActive(true); };
  const onDragLeave = (e) => { e.preventDefault(); e.stopPropagation(); dropDepth.current -= 1; if (dropDepth.current <= 0) { dropDepth.current = 0; setDragActive(false); } };
  const onDragOver = (e) => { e.preventDefault(); e.stopPropagation(); if (e.dataTransfer) e.dataTransfer.dropEffect = "copy"; };
  const onDrop = (e) => {
    e.preventDefault(); e.stopPropagation(); dropDepth.current = 0; setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f) { setFile(f); setError(null); }
  };

  const handleCreatePortfolio = async (e) => {
    e.preventDefault();
    if (!hasInput) return;
    setError(null); setFlowStep("loading"); setLoadingMessageIndex(0); setLoading("paste");
    try {
      let res;
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        if (pasteValue.trim()) fd.append("text", pasteValue.trim());
        res = await fetch("/api/parse-resume", { method: "POST", body: fd });
      } else {
        res = await fetch("/api/parse-resume", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: pasteValue.trim() }),
        });
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) { setError(data.error || "Too many requests. Please try again in a minute."); setLoading(null); setFlowStep("input"); return; }
      if (res.status === 415 || data.code === "UNSUPPORTED_FORMAT") { setError(data.error || "Unsupported file format. Please use PDF, DOC/DOCX, TXT, or CSV."); setLoading(null); setFlowStep("input"); return; }
      if (!res.ok) { setError(data.error || "Something went wrong. Please try again."); setLoading(null); setFlowStep("input"); return; }
      setParsedData(data); setFlowStep("theme");
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(null);
      setFlowStep("input");
    } finally {
      setLoading(null);
    }
  };

  if (flowStep === "loading") {
    return (
      <div className="aw-landing" data-theme={theme}>
        <Atmosphere />
        <div className="ap-flow">
          <div className="ap-flow-card" role="status" aria-live="polite" aria-busy="true">
            <span className="mono-label accent">Generating</span>
            <h2>Building your portfolio</h2>
            <p className="ap-flow-status">{LOADING_MESSAGES[loadingMessageIndex]}</p>
            <div className="gen-prog" style={{ width: "100%", marginTop: 28 }}>
              <i style={{ width: `${loadProgress}%` }} />
            </div>
            <p className="ap-flow-pct" aria-hidden="true">
              {Math.round(loadProgress)}%
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (flowStep === "theme" && parsedData) {
    const selectedTheme = THEME_PRESETS.find((t) => t.id === selectedThemeId) || THEME_PRESETS[0];
    return (
      <div className="aw-landing" data-theme={theme}>
        <Atmosphere />
        <div className="ap-flow">
          <p className="mono-label"><Palette size={12} style={{ marginRight: 6 }} /> Theme</p>
          <h2>Choose a color palette</h2>
          <p style={{ marginTop: 8 }}>Select a look now — you can change it anytime in the builder.</p>
          <div className="theme-grid">
            {THEME_PRESETS.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedThemeId(theme.id)}
                className={`theme-card${selectedThemeId === theme.id ? " is-active" : ""}`}
              >
                <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
                  <span style={{ width: 32, height: 32, borderRadius: 12, background: theme.primary }} />
                  <span style={{ width: 24, height: 32, borderRadius: 12, background: theme.secondary }} />
                </div>
                <strong style={{ fontSize: 14, fontWeight: 600 }}>{theme.name}</strong>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--muted)" }}>{theme.desc}</p>
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <button type="button" className="btn btn-primary" onClick={handleContinueToBuilder}>
              Continue to builder
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => { setFlowStep("input"); setParsedData(null); }}>
              <ChevronLeft size={16} /> Back
            </button>
          </div>
          <span style={{ marginTop: 16, fontSize: 12, color: "var(--muted)" }}>Selected: {selectedTheme.name}</span>
        </div>
      </div>
    );
  }

  const brand = APP_CONFIG.appName.replace(/\.io$/i, "");
  const shownTemplates = (templates.length ? templates : FALLBACK_TEMPLATES).slice(0, 4);

  return (
    <ReactLenis root options={LENIS_OPTIONS}>
    <LenisScrollSync />
    <div className="aw-landing" ref={rootRef} data-theme={theme}>
      <Atmosphere />
      <header className="nav" data-nav>
        <div className="nav-shell">
          <a href="#top" className="nav-brand" aria-label={`${APP_CONFIG.appName} home`}>
            <span className="nav-mark">
              <Image src="/brand/portfolify-logo.svg" alt="" width={28} height={28} priority />
            </span>
            <span className="nav-word">{brand}</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            {LANDING_NAV.map((item) =>
              item.external ? (
                <Link key={item.href} href={item.href}>{item.label}</Link>
              ) : (
                <a key={item.href} href={item.href}>{item.label}</a>
              )
            )}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setAppTheme(theme === "light" ? "dark" : "light")}
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              title={theme === "light" ? "Dark mode" : "Light mode"}
            >
              {!mounted ? (
                <span className="theme-toggle-slot" aria-hidden />
              ) : theme === "light" ? (
                <Moon size={15} strokeWidth={2} />
              ) : (
                <Sun size={15} strokeWidth={2} />
              )}
            </button>
            <Link href="/login" className="nav-signin">Sign in</Link>
            <a href="#hero-cta" className="nav-cta">
              Get started
              <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
            </a>
            <button className="nav-menu" type="button" aria-label="Open menu" aria-expanded="false" data-menu-btn>
              <span /><span />
            </button>
          </div>
        </div>
      </header>

      <div className="menu-overlay" data-menu-overlay>
        <div className="menu-sheet">
          <div className="menu-sheet-head">
            <span className="nav-word">{brand}</span>
            <button type="button" className="menu-close" data-menu-btn aria-label="Close menu">
              Close
            </button>
          </div>
          <nav className="menu-panel">
            {LANDING_NAV.map((item, i) =>
              item.external ? (
                <Link key={item.href} href={item.href}>
                  <em>{String(i + 1).padStart(2, "0")}</em> {item.label}
                </Link>
              ) : (
                <a key={item.href} href={item.href}>
                  <em>{String(i + 1).padStart(2, "0")}</em> {item.label}
                </a>
              )
            )}
          </nav>
          <div className="menu-sheet-foot">
            <Link href="/login" className="btn btn-ghost">Sign in</Link>
            <a href="#hero-cta" className="btn btn-primary">Get started</a>
          </div>
        </div>
      </div>

      <main id="top">
        {/* HERO — action-first cinematic command surface */}
        <section className="hero">
          <div className="hero-atmosphere" aria-hidden="true">
            <div className="hero-vignette" />
            <div className="hero-aurora" />
            <div className="hero-grid" />
            <div className="hero-beam" />
            <div className="hero-noise" />
          </div>

          <div className="hero-rail">
            <header className="hero-copy">
              <p className="hero-kicker" data-hero-fade>
                <Sparkles size={13} strokeWidth={2.25} aria-hidden="true" />
                <span>AI portfolio builder</span>
                <span className="hero-kicker-sep" aria-hidden="true" />
                <Timer size={13} strokeWidth={2.25} aria-hidden="true" />
                <span>Preview in minutes</span>
              </p>

              <h1 className="hero-title" data-hero-title>
                From résumé to live portfolio
              </h1>

              <p className="hero-lede" data-hero-fade>
                Upload a PDF and add a short note if you want. We structure your work into an editable{" "}
                <span className="hero-rotate" key={HERO_ROLES[heroRoleIndex]}>
                  {HERO_ROLES[heroRoleIndex]}
                </span>{" "}
                portfolio—preview free, publish when ready.
              </p>
            </header>

            <div className="hero-command-wrap" data-hero-visual>
              <form
                id="hero-cta"
                className={`hero-command hero-command--unified${dragActive ? " is-drag" : ""}${file ? " has-file" : ""}`}
                data-hero-form
                onSubmit={handleCreatePortfolio}
                onDragEnter={onDragEnter}
                onDragLeave={onDragLeave}
                onDragOver={onDragOver}
                onDrop={onDrop}
              >
                <div className="hero-command-glow" aria-hidden="true" />

                <div className="hero-command-body">
                  <label className={`hero-dropzone${file ? " is-ready" : ""}`}>
                    <input
                      type="file"
                      hidden
                      accept=".pdf,.doc,.docx,.txt,.csv"
                      onChange={(e) => {
                        if (e.target.files?.[0]) { setFile(e.target.files[0]); setError(null); }
                      }}
                    />
                    <div className="hero-dropzone-stage" aria-hidden="true">
                      <div className="hero-pdf-stack">
                        <div className="hero-pdf-sheet" />
                        <div className="hero-pdf-sheet" />
                        <div className="hero-pdf-sheet is-front">
                          <span>PDF</span>
                          <i /><i /><i /><i />
                        </div>
                      </div>
                      <div className="hero-dropzone-scan" />
                    </div>
                    <div className="hero-dropzone-copy">
                      <strong>
                        {file ? file.name : dragActive ? "Release to upload" : "Drop your file here"}
                      </strong>
                      <span>
                        {file
                          ? "Ready to generate — or choose a different file"
                          : "PDF, DOC, or TXT · private until you publish"}
                      </span>
                      {!file && (
                        <em className="hero-browse">
                          <Upload size={14} strokeWidth={2} />
                          Browse files
                        </em>
                      )}
                    </div>
                  </label>

                  <div className="hero-compose">
                    <label className="hero-compose-label" htmlFor="hero-describe">
                      <PencilLine size={14} strokeWidth={2} aria-hidden="true" />
                      Add a note
                      <span className="hero-compose-optional">optional</span>
                    </label>
                    <textarea
                      id="hero-describe"
                      value={pasteValue}
                      onChange={(e) => { setPasteValue(e.target.value); setError(null); }}
                      placeholder="Anything the file might miss — role, focus, tone, or links you want included."
                      rows={2}
                    />
                  </div>

                  <div className="hero-action">
                    <button
                      type="submit"
                      className="btn btn-primary hero-generate"
                      disabled={!hasInput || !!loading}
                    >
                      {loading === "paste" ? (
                        "Generating…"
                      ) : (
                        <>
                          Generate portfolio
                          <Sparkles size={16} strokeWidth={2} aria-hidden="true" />
                        </>
                      )}
                    </button>
                    <p className="hero-action-note">
                      Free preview · Fully editable · No credit card required
                    </p>
                  </div>
                  {error && <p className="hero-form-error">{error}</p>}
                </div>
              </form>
              <div className="hero-transform" aria-hidden="true">
                <span className="hero-transform-line" />
                <span className="hero-transform-node hero-transform-node--source">
                  <FileText size={15} strokeWidth={2.25} />
                </span>
                <span className="hero-transform-node hero-transform-node--build">
                  <Sparkles size={14} strokeWidth={2.25} />
                </span>
                <span className="hero-transform-node hero-transform-node--site">
                  <Globe2 size={15} strokeWidth={2.25} />
                </span>
              </div>
            </div>

            <ul className="hero-proof" data-hero-fade>
              <li><FileText size={14} strokeWidth={2.25} aria-hidden="true" /> Extracts your content</li>
              <li><ImageIcon size={14} strokeWidth={2.25} aria-hidden="true" /> Preserves image quality</li>
              <li><Globe2 size={14} strokeWidth={2.25} aria-hidden="true" /> Publish on your schedule</li>
            </ul>
          </div>
        </section>



        <HowItWorks />

        {/* TEMPLATES — ui-layouts condition grid */}
        <section className="section tpl-section" id="gallery">
          <div className="section-row" data-reveal>
            <div>
              <span className="mono-label aw-label-ico">
                <LayoutTemplate size={13} strokeWidth={2.25} aria-hidden="true" />
                Templates
              </span>
              <h2 className="section-title">Professional layouts, ready to customize</h2>
              <p className="section-lede">
                Choose a starting point that fits your work. Every template is fully editable.
              </p>
            </div>
            <Link href="/templates" className="section-link">
              View all templates
              <ArrowRight size={15} strokeWidth={2.25} aria-hidden="true" />
            </Link>
          </div>
          <TemplateGrid items={shownTemplates} />
        </section>

        {/* FEATURES — sticky cinematic stack */}
        <section className="section compositions" id="compositions">
          <div className="section-row" data-reveal>
            <div>
              <span className="mono-label aw-label-ico">
                <Layers size={13} strokeWidth={2.25} aria-hidden="true" />
                Features
              </span>
              <h2 className="section-title">Everything you need to go live</h2>
              <p className="section-lede">
                From LinkedIn import to publish and analytics — built for professionals who want results fast.
              </p>
            </div>
            <a href="#hero-cta" className="section-link">
              Start building
              <ArrowRight size={15} strokeWidth={2.25} aria-hidden="true" />
            </a>
          </div>

          <StackingCompositions items={FEATURES} theme={theme} />
        </section>

        <Testimonials />

        {/* PRICING */}
        <section className="aw-pricing" id="pricing">
          <div className="aw-pricing-inner">
            <header className="aw-pricing-head" data-reveal>
              <span className="ember-badge">
                <CreditCard size={12} strokeWidth={2.25} aria-hidden="true" />
                Pricing
              </span>
              <h2 className="aw-pricing-title">
                Build free.
                <br />
                Upgrade when you go live.
              </h2>
              <p className="aw-pricing-lede">
                Create and edit on Draft at no cost. Choose a plan only when you are ready to publish.
              </p>
            </header>

            <div className="aw-pricing-grid">
              <article className="aw-price" data-reveal>
                <div className="aw-price-ico" aria-hidden="true">
                  <FileUp size={18} strokeWidth={2} />
                </div>
                <div className="aw-price-top">
                  <span className="aw-price-name">Draft</span>
                  <div className="aw-price-amount">
                    $0<em>/mo</em>
                  </div>
                  <p className="aw-price-desc">Full preview with no credit card required.</p>
                </div>
                <ul className="aw-price-list">
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> One portfolio with unlimited edits</li>
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> {APP_CONFIG.brandDomain} subdomain</li>
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> Private watermark-free preview</li>
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> All core sections included</li>
                </ul>
                <a href="#hero-cta" className="btn btn-ghost aw-price-cta">
                  Start for free
                  <ArrowRight size={15} strokeWidth={2.25} aria-hidden="true" />
                </a>
              </article>

              <article className="aw-price is-featured" data-reveal>
                <span className="aw-price-badge">
                  <Zap size={12} strokeWidth={2.5} aria-hidden="true" />
                  Most popular
                </span>
                <div className="aw-price-ico" aria-hidden="true">
                  <Globe2 size={18} strokeWidth={2} />
                </div>
                <div className="aw-price-top">
                  <span className="aw-price-name">Pro</span>
                  <div className="aw-price-amount">
                    $9<em>/mo</em>
                  </div>
                  <p className="aw-price-desc">For professionals publishing a live portfolio.</p>
                </div>
                <ul className="aw-price-list">
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> Custom domain support</li>
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> Unlimited portfolios</li>
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> Analytics and enquiry inbox</li>
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> Priority template updates</li>
                </ul>
                <Link href="/dashboard/pricing" className="btn btn-primary aw-price-cta">
                  Publish your site
                  <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
                </Link>
              </article>

              <article className="aw-price" data-reveal>
                <div className="aw-price-ico" aria-hidden="true">
                  <Users size={18} strokeWidth={2} />
                </div>
                <div className="aw-price-top">
                  <span className="aw-price-name">Studio</span>
                  <div className="aw-price-amount">
                    $29<em>/mo</em>
                  </div>
                  <p className="aw-price-desc">For teams managing multiple client sites.</p>
                </div>
                <ul className="aw-price-list">
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> Up to five sites with shared assets</li>
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> Team seats and approvals</li>
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> Private client preview links</li>
                  <li><Check size={16} strokeWidth={2.25} aria-hidden="true" /> Shared brand kits</li>
                </ul>
                <Link href="/contact" className="btn btn-ghost aw-price-cta">
                  Contact sales
                  <ArrowRight size={15} strokeWidth={2.25} aria-hidden="true" />
                </Link>
              </article>
            </div>

            <p className="aw-pricing-foot" data-reveal>
              <Lock size={13} strokeWidth={2.25} aria-hidden="true" />
              SSL, editable sections, and mobile-ready hosting on every plan.
              <a href="#faq"> Read the FAQ</a>
            </p>
          </div>
        </section>

        <FaqSection />

        {/* CTA */}
        <section className="cta-wrap" id="cta">
          <div className="cta-panel" data-reveal>
            <div className="cta-copy">
              <span className="cta-kicker">
                <FileText size={13} strokeWidth={2.25} aria-hidden="true" />
                Get started
              </span>
              <h2>Your next portfolio is one upload away</h2>
              <p>Import a résumé or project deck and preview a complete site before you pay.</p>
              <ul className="cta-points" aria-label="What you get">
                <li>
                  <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                  Free preview
                </li>
                <li>
                  <ShieldCheck size={13} strokeWidth={2.5} aria-hidden="true" />
                  Private until publish
                </li>
                <li>
                  <Zap size={13} strokeWidth={2.5} aria-hidden="true" />
                  Ready in minutes
                </li>
              </ul>
            </div>
            <div className="cta-actions">
              <a href="#hero-cta" className="btn btn-mint">
                Upload your file
                <Upload size={15} strokeWidth={2.25} aria-hidden="true" />
              </a>
              <Link href="/templates" className="cta-secondary">
                Browse templates
                <ArrowRight size={14} strokeWidth={2.25} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
    </ReactLenis>
  );
}
