// @ts-nocheck
"use client";

/**
 * Atelier — bold editorial studio/agency template.
 *
 * Oversized display type, a warm gold accent on a near-black canvas, diamond-clipped
 * portraits, an auto-scrolling skills/technology marquee, hover/tap-expandable
 * experience rows and a tile-grid project showcase.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Image from "next/image";
import {
  Star,
  Mail,
  Phone,
  MapPin,
  Globe,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ArrowUpRight,
  Play,
  Download,
  Languages as LanguagesIcon,
} from "lucide-react";
import ContactFormRenderer from "@/components/ui/ContactFormRenderer";
import { SavedMedia } from "@/components/ui/SavedMedia";
import {
  isSectionVisible,
  getOrderedLiveSections,
  getSectionTitle,
} from "@/lib/portfolio-sections";
import { buildAutoNavLinks, resolveNavbar } from "@/lib/navbar";
import { resolvePortfolioLogo } from "@/lib/portfolio-brand-assets";
import {
  TEMPLATE_DEFAULT_CUSTOMIZATION,
  TEMPLATE_CUSTOMIZATION_FIELDS,
  TEMPLATE_COLOR_PRESETS,
} from "./manifest";

export {
  TEMPLATE_DEFAULT_CUSTOMIZATION,
  TEMPLATE_CUSTOMIZATION_FIELDS,
  TEMPLATE_COLOR_PRESETS,
};

/* ------------------------------------------------------------------ */
/* constants + tiny helpers                                            */
/* ------------------------------------------------------------------ */

const SOCIAL_META = {
  github: { label: "GitHub", icon: "simple-icons:github" },
  linkedin: { label: "LinkedIn", icon: "simple-icons:linkedin" },
  twitter: { label: "Twitter", icon: "simple-icons:x" },
  instagram: { label: "Instagram", icon: "simple-icons:instagram" },
  youtube: { label: "YouTube", icon: "simple-icons:youtube" },
  dribbble: { label: "Dribbble", icon: "simple-icons:dribbble" },
  behance: { label: "Behance", icon: "simple-icons:behance" },
  medium: { label: "Medium", icon: "simple-icons:medium" },
};
const SOCIAL_ORDER = Object.keys(SOCIAL_META);

const DIAMOND_CLIP = "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)";

const byOrder = (items) =>
  [...(Array.isArray(items) ? items : [])].sort(
    (a, b) => (a?.order ?? 0) - (b?.order ?? 0)
  );

const yearOf = (d) => (typeof d === "string" && d ? d.split("-")[0] : "");

function rangeLabel(startDate, endDate, current) {
  const a = yearOf(startDate);
  const b = current ? "Present" : yearOf(endDate);
  if (!a && !b) return "";
  if (a && b) return a === b ? a : `${a} — ${b}`;
  return a || b;
}

/** cover + gallery as one de-duplicated list — never drop the extra uploads. */
function galleryOf(p) {
  const list = [p?.thumbnail, ...(Array.isArray(p?.images) ? p.images : [])];
  return Array.from(new Set(list.filter(Boolean)));
}

function initialsOf(value) {
  const parts = String(value || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "—";
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
}

const keyOf = (value, i) => `${value ?? "item"}-${i}`;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(!!mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);
  return reduced;
}

function useRotatingWord(words, intervalMs = 2200) {
  const [i, setI] = useState(0);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    if (reduced || !words || words.length < 2) return undefined;
    const id = window.setInterval(() => setI((v) => (v + 1) % words.length), intervalMs);
    return () => window.clearInterval(id);
  }, [words, reduced, intervalMs]);
  return words && words.length ? words[i % words.length] : "";
}

/* ------------------------------------------------------------------ */
/* primitives                                                          */
/* ------------------------------------------------------------------ */

// `caseStudy` is a long-form textarea in the dashboard; only link it when it holds a URL.
const isUrl = (value) => /^https?:\/\//i.test(String(value || "").trim());

function SafeImage({ src, alt = "", fallback = null, className = "", ...props }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      fallback || (
        <div className="absolute inset-0 flex items-center justify-center dyn-soft" aria-hidden>
          <span className="atelier-display text-lg dyn-muted">—</span>
        </div>
      )
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      unoptimized
      onError={() => setFailed(true)}
      className={className}
      {...props}
    />
  );
}

function Lettermark({ value, size = "h-11 w-11", text = "text-xs" }) {
  return (
    <div
      className={`${size} flex shrink-0 items-center justify-center border dyn-border dyn-soft ${text} dyn-secondary-text atelier-display`}
      style={{ borderRadius: "calc(var(--radius) / 2)" }}
      aria-hidden
    >
      {initialsOf(value)}
    </div>
  );
}

/** 45°-rotated square clipped to a diamond via CSS clip-path — no mask assets. */
function DiamondFrame({ src, alt = "", size = 220, fallback, className = "" }) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden ${className}`}
      style={{ width: size, height: size, clipPath: DIAMOND_CLIP, border: "2px solid var(--primary)" }}
    >
      <SafeImage src={src} alt={alt} fill className="object-cover" fallback={fallback} />
    </div>
  );
}

function StarRow({ rating }) {
  if (!rating) return null;
  return (
    <div className="flex gap-1" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={14} className={i < rating ? "dyn-primary-text fill-current" : "opacity-20"} />
      ))}
    </div>
  );
}

function RotatingBadge({ words, className = "" }) {
  const word = useRotatingWord(words);
  if (!words || !words.length) return null;
  return (
    <span className={`atelier-badge-pill inline-flex items-center ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={word}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="inline-block"
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function SectionHeading({ eyebrow, title, badgeWords }) {
  return (
    <div className="mb-10 md:mb-14">
      {eyebrow ? (
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.4em] dyn-secondary-text">{eyebrow}</p>
      ) : null}
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <h2 className="atelier-display text-[12vw] leading-[0.94] tracking-tight sm:text-6xl md:text-7xl">
          {title}
        </h2>
        {badgeWords && badgeWords.length ? <RotatingBadge words={badgeWords} /> : null}
      </div>
    </div>
  );
}

function Section({ id, title, eyebrow, badgeWords, children, className = "" }) {
  return (
    <section id={id} data-section={id} className={`relative scroll-mt-24 px-5 py-20 sm:px-8 md:py-28 ${className}`}>
      <div className="mx-auto w-full max-w-6xl">
        {title ? <SectionHeading eyebrow={eyebrow} title={title} badgeWords={badgeWords} /> : null}
        {children}
      </div>
    </section>
  );
}

function Chip({ children, tone = "muted" }) {
  const toneClass =
    tone === "primary" ? "dyn-primary-text dyn-primary-border" : tone === "accent" ? "dyn-accent-text" : "dyn-muted";
  return (
    <span
      className={`inline-flex items-center gap-1.5 border dyn-border px-2.5 py-1 text-[11px] uppercase tracking-wide ${toneClass}`}
      style={{ borderRadius: "calc(var(--radius) / 2)" }}
    >
      {children}
    </span>
  );
}

/** Auto-scrolling logo strip — pure CSS keyframe loop, no drag physics. */
function Marquee({ items }) {
  if (!items || !items.length) return null;
  const track = [...items, ...items];
  return (
    <div className="atelier-marquee relative overflow-hidden py-6" aria-hidden="true">
      <div className="atelier-marquee-track flex w-max items-center gap-12">
        {track.map((item, i) => (
          <div key={i} className="flex shrink-0 items-center gap-2.5 dyn-secondary-text">
            <SavedMedia value={item.icon} label={item.name} size={22} />
            <span className="whitespace-nowrap text-sm uppercase tracking-[0.2em]">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* lightbox                                                            */
/* ------------------------------------------------------------------ */

function Lightbox({ images, index, title, onClose, onPrev, onNext }) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose, onPrev, onNext]);

  const src = images[index];
  if (!src) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title || "Image preview"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[130] flex flex-col items-center justify-center p-4"
      style={{ background: "rgba(6,4,2,0.95)" }}
    >
      <div className="mb-3 flex w-full max-w-5xl items-center justify-between text-[12px] text-white/70">
        <span className="truncate">
          {title} — {index + 1}/{images.length}
        </span>
        <button
          type="button"
          aria-label="Close preview"
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center border border-white/25 text-white"
          style={{ borderRadius: "calc(var(--radius) / 2)" }}
        >
          <X size={18} />
        </button>
      </div>

      <div className="relative h-[68vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <SafeImage src={src} alt={title || ""} fill className="object-contain" />
      </div>

      {images.length > 1 ? (
        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            className="flex h-10 w-10 items-center justify-center border border-white/25 text-white hover:border-white/60"
            style={{ borderRadius: "calc(var(--radius) / 2)" }}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="flex h-10 w-10 items-center justify-center border border-white/25 text-white hover:border-white/60"
            style={{ borderRadius: "calc(var(--radius) / 2)" }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      ) : null}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* nav                                                                 */
/* ------------------------------------------------------------------ */

function NavBar({ portfolio, nav, logoUrl, activeId, onNavigate }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const brand = nav?.logoText || portfolio?.profile?.name || portfolio?.title || "Studio";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[90] border-b transition-colors ${
          scrolled ? "dyn-bg dyn-border" : "border-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => onNavigate({ href: nav?.logoHref || "#hero" })}
            className="flex min-w-0 items-center gap-2.5"
            aria-label={brand}
          >
            <span className="relative h-8 w-8 shrink-0 overflow-hidden">
              <SafeImage
                src={logoUrl}
                alt={brand}
                fill
                className="object-contain"
                fallback={<Lettermark value={brand} size="h-8 w-8" text="text-[11px]" />}
                onError={() => setLogoBroken(true)}
              />
            </span>
            <span className="truncate text-sm font-semibold uppercase tracking-[0.2em]">{brand}</span>
          </button>

          <nav className="ml-auto hidden items-center gap-1 lg:flex">
            {(nav?.navLinks || []).map((item) => {
              const active = item?.href === `#${activeId}`;
              return (
                <button
                  key={item.id || item.href}
                  type="button"
                  onClick={() => onNavigate(item)}
                  className={`px-3.5 py-2 text-[12px] uppercase tracking-[0.18em] transition-colors ${
                    active ? "dyn-primary-text" : "dyn-muted hover:dyn-text"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {nav?.showCta && nav?.ctaLabel ? (
            <button
              type="button"
              onClick={() => onNavigate({ href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab })}
              data-analytics-event="contact_click"
              data-analytics-label={`Nav — ${nav.ctaLabel}`}
              className="ml-auto hidden shrink-0 dyn-primary-bg px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] lg:ml-4 lg:block"
              style={{ borderRadius: "calc(var(--radius) / 2)", color: "var(--bg)" }}
            >
              {nav.ctaLabel}
            </button>
          ) : null}

          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="ml-auto flex h-10 w-10 items-center justify-center border dyn-border lg:hidden"
            style={{ borderRadius: "calc(var(--radius) / 2)" }}
          >
            <Menu size={18} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] dyn-bg px-6 py-6 lg:hidden"
          >
            <div className="mb-10 flex items-center justify-between">
              <span className="text-sm uppercase tracking-[0.3em] dyn-muted">Menu</span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center border dyn-border"
                style={{ borderRadius: "calc(var(--radius) / 2)" }}
              >
                <X size={18} />
              </button>
            </div>
            <ul className="space-y-1">
              {(nav?.navLinks || []).map((item, i) => (
                <li key={item.id || item.href} className="border-b dyn-border">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onNavigate(item);
                    }}
                    className="atelier-display flex w-full items-center justify-between gap-3 py-5 text-left text-3xl"
                  >
                    <span>{item.label}</span>
                    <span className="text-xs dyn-muted">{String(i + 1).padStart(2, "0")}</span>
                  </button>
                </li>
              ))}
            </ul>
            {nav?.showCta && nav?.ctaLabel ? (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onNavigate({ href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab });
                }}
                data-analytics-event="contact_click"
                data-analytics-label={`Mobile menu — ${nav.ctaLabel}`}
                className="mt-10 w-full dyn-primary-bg px-4 py-3.5 text-sm font-semibold uppercase tracking-[0.16em]"
                style={{ borderRadius: "calc(var(--radius) / 2)", color: "var(--bg)" }}
              >
                {nav.ctaLabel}
              </button>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* hero                                                                */
/* ------------------------------------------------------------------ */

function HeroBlock({ portfolio, merged, onNavigate }) {
  const profile = portfolio?.profile || {};
  const about = portfolio?.about || {};
  const projects = Array.isArray(portfolio?.projects) ? portfolio.projects : [];

  const skillsList = Array.isArray(portfolio?.skills) ? portfolio.skills : [];
  const rotatingWords = Array.from(new Set(skillsList.map((s) => s?.category).filter(Boolean)));

  const heroImage = profile?.avatar || projects[0]?.thumbnail || "";

  const stats = [
    about?.yearsOfExperience != null ? { n: `${about.yearsOfExperience}+`, label: "Years" } : null,
    projects.length ? { n: String(projects.length), label: "Projects" } : null,
    Array.isArray(profile?.languages) && profile.languages.length
      ? { n: String(profile.languages.length), label: "Languages" }
      : null,
  ].filter(Boolean);

  return (
    <section id="hero" data-section="hero" className="relative overflow-hidden px-5 pb-16 pt-32 sm:px-8 md:pt-40">
      <div className="mx-auto w-full max-w-6xl">
        <div className="grid gap-12 md:grid-cols-[1fr_auto] md:items-end">
          <div className="min-w-0">
            {rotatingWords.length ? (
              <div className="mb-5 flex items-center gap-3">
                <span className="text-[11px] uppercase tracking-[0.4em] dyn-secondary-text">Practice in</span>
                <RotatingBadge words={rotatingWords} />
              </div>
            ) : null}

            <h1 className="atelier-display text-[16vw] leading-[0.88] tracking-tight sm:text-8xl md:text-[7.4rem]">
              {profile?.name || "—"}
            </h1>

            {profile?.headline ? (
              <p className="mt-6 max-w-2xl text-xl dyn-secondary-text sm:text-2xl">{profile.headline}</p>
            ) : null}

            {profile?.tagline ? <p className="mt-3 max-w-xl text-sm dyn-muted">{profile.tagline}</p> : null}

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              {profile?.availability ? (
                <span
                  className="inline-flex items-center gap-2 dyn-primary-border border px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] dyn-primary-text"
                  style={{ borderRadius: "calc(var(--radius) / 2)" }}
                >
                  <span className="atelier-pulse h-1.5 w-1.5 rounded-full dyn-primary-bg" />
                  {profile.availability}
                </span>
              ) : null}
              {profile?.location ? (
                <Chip>
                  <MapPin size={11} /> {profile.location}
                </Chip>
              ) : null}
            </div>

            <div className="mt-9 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ href: "#contact" })}
                data-analytics-event="contact_click"
                data-analytics-label="Hero — Get in touch"
                className="inline-flex items-center gap-2 dyn-primary-bg px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.18em]"
                style={{ borderRadius: "calc(var(--radius) / 2)", color: "var(--bg)" }}
              >
                Get in touch <ArrowUpRight size={14} />
              </button>
              {profile?.resumeUrl ? (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-analytics-event="resume_download"
                  data-analytics-label="Hero — Download CV"
                  className="inline-flex items-center gap-2 border dyn-border px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.18em] dyn-text hover:dyn-primary-border"
                  style={{ borderRadius: "calc(var(--radius) / 2)" }}
                >
                  <Download size={14} /> Download CV
                </a>
              ) : null}
            </div>

            {stats.length ? (
              <div className="mt-14 flex flex-wrap gap-x-10 gap-y-4 border-t dyn-border pt-7">
                {stats.map((s) => (
                  <div key={s.label}>
                    <p className="atelier-display text-3xl dyn-primary-text">{s.n}</p>
                    <p className="text-[11px] uppercase tracking-[0.2em] dyn-muted">{s.label}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {heroImage ? (
            <div className="hidden shrink-0 md:block">
              <DiamondFrame
                src={heroImage}
                alt={profile?.name || "Portrait"}
                size={280}
                fallback={
                  <div className="flex h-full w-full items-center justify-center dyn-soft">
                    <span className="atelier-display text-5xl dyn-secondary-text">{initialsOf(profile?.name)}</span>
                  </div>
                }
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* about                                                               */
/* ------------------------------------------------------------------ */

function AboutBlock({ about, profile, heading }) {
  const a = about || {};
  const highlights = Array.isArray(a.highlights) ? a.highlights.filter((h) => h && (h.text || typeof h === "string")) : [];
  const languages = Array.isArray(profile?.languages) ? profile.languages.filter((l) => l?.name) : [];
  const paragraphs = String(a.description || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const aboutImage = a.aboutImage || profile?.avatar || "";

  if (!a.summary && !paragraphs.length && !highlights.length && !aboutImage && a.yearsOfExperience == null) {
    return null;
  }

  return (
    <Section id="about" data-section="about" title={heading}>
      <div className="grid gap-12 md:grid-cols-[1fr_1.2fr]">
        <div className="min-w-0">
          {aboutImage ? (
            <div
              className="relative aspect-[4/5] w-full overflow-hidden border dyn-border"
              style={{ borderRadius: "var(--radius)" }}
            >
              <SafeImage src={aboutImage} alt={profile?.name || "About"} fill className="object-cover" />
            </div>
          ) : null}
          {a.yearsOfExperience != null ? (
            <div className="mt-6 border dyn-border p-6" style={{ borderRadius: "var(--radius)" }}>
              <p className="atelier-display text-5xl dyn-primary-text">{a.yearsOfExperience}+</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] dyn-muted">Years of experience</p>
            </div>
          ) : null}
        </div>

        <div className="min-w-0">
          {a.summary ? (
            <blockquote className="atelier-display border-l-2 dyn-primary-border pl-6 text-2xl leading-snug sm:text-3xl">
              {a.summary}
            </blockquote>
          ) : null}

          {paragraphs.length ? (
            <div className="mt-8 space-y-4 text-[15px] leading-relaxed dyn-secondary-text">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          ) : null}

          {highlights.length ? (
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {highlights.map((h, i) => {
                const text = typeof h === "string" ? h : h.text;
                const icon = typeof h === "string" ? "" : h.icon;
                if (!text) return null;
                return (
                  <li
                    key={keyOf(text, i)}
                    className="flex items-start gap-3 border dyn-border p-3.5 text-[13.5px]"
                    style={{ borderRadius: "calc(var(--radius) / 2)" }}
                  >
                    <SavedMedia
                      value={icon}
                      label={text}
                      size={16}
                      className="mt-0.5 shrink-0 dyn-primary-text"
                      fallback={<span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full dyn-primary-bg" />}
                    />
                    <span className="dyn-text">{text}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {languages.length ? (
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t dyn-border pt-6">
              <LanguagesIcon size={14} className="dyn-primary-text" />
              {languages.map((l, i) => (
                <Chip key={keyOf(l.name, i)}>
                  {l.name}
                  {l.level ? ` — ${l.level}` : ""}
                </Chip>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* skills                                                              */
/* ------------------------------------------------------------------ */

function LevelMeter({ level }) {
  if (level == null || level === "") return null;
  if (typeof level === "number") {
    const pct = Math.max(0, Math.min(100, level));
    return (
      <div className="mt-2 h-1 w-full overflow-hidden dyn-soft" style={{ borderRadius: "999px" }}>
        <div className="h-full dyn-primary-bg" style={{ width: `${pct}%`, borderRadius: "999px" }} />
      </div>
    );
  }
  return <p className="mt-1 text-[11.5px] uppercase tracking-wide dyn-secondary-text">{String(level)}</p>;
}

function SkillsBlock({ skills, heading, merged }) {
  const items = byOrder(skills);

  const categories = useMemo(() => Array.from(new Set(items.map((s) => s?.category).filter(Boolean))), [items]);

  const marqueeItems = useMemo(
    () =>
      Array.from(new Map(items.filter((s) => s?.icon && s?.name).map((s) => [s.name, s])).values()).map((s) => ({
        name: s.name,
        icon: s.icon,
      })),
    [items]
  );

  if (!items.length) return null;

  const groups = items.reduce((acc, s) => {
    const cat = s?.category || "General";
    (acc[cat] ||= []).push(s);
    return acc;
  }, {});

  return (
    <Section id="skills" data-section="skills" title={heading} badgeWords={categories}>
      {merged.showMarquee && marqueeItems.length ? <Marquee items={marqueeItems} /> : null}

      <div className={`grid gap-8 md:grid-cols-2 ${merged.showMarquee && marqueeItems.length ? "mt-10" : ""}`}>
        {Object.entries(groups).map(([category, list]) => (
          <div key={category}>
            <p className="mb-4 border-b dyn-border pb-2 text-[11px] uppercase tracking-[0.3em] dyn-secondary-text">
              {category}
            </p>
            <ul className="space-y-4">
              {list.map((skill, i) => (
                <li key={keyOf(skill?.name, i)} className="flex items-start gap-3">
                  <SavedMedia
                    value={skill?.icon}
                    label={skill?.name || "skill"}
                    size={18}
                    className="mt-0.5 shrink-0"
                    fallback={<span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full dyn-primary-bg" />}
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[14px] dyn-text">{skill?.name}</span>
                    <LevelMeter level={skill?.level} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* projects — tile-grid showcase                                       */
/* ------------------------------------------------------------------ */

function ProjectTile({ project, onOpenImage, big }) {
  const images = galleryOf(project);
  const cover = images[0];
  const extra = images.slice(1, 6);
  const tags = Array.isArray(project?.tags) ? project.tags : [];
  const technologies = Array.isArray(project?.technologies) ? project.technologies : [];
  const visibleTags = tags.slice(0, 4);
  const range = rangeLabel(project?.startDate, project?.endDate);

  const links = [
    project?.liveUrl && { href: project.liveUrl, label: "Live" },
    project?.githubUrl && { href: project.githubUrl, label: "Source" },
    project?.externalUrl && { href: project.externalUrl, label: "Link" },
    isUrl(project?.caseStudy) && { href: project.caseStudy, label: "Case study" },
    project?.videoUrl && { href: project.videoUrl, label: "Video" },
  ].filter(Boolean);

  return (
    <div
      className={`group relative flex h-full flex-col overflow-hidden border dyn-border ${
        project?.featured ? "dyn-primary-border md:col-span-2 md:row-span-2" : ""
      }`}
      style={{ borderRadius: "var(--radius)" }}
    >
      {cover ? (
        <button
          type="button"
          onClick={() => onOpenImage(images, 0, project?.title)}
          aria-label={`Open ${project?.title || "project"} gallery`}
          data-analytics-event="project_click"
          data-analytics-label={`Project — ${project?.title || "untitled"}`}
          className={`relative block w-full overflow-hidden ${big ? "aspect-[16/11]" : "aspect-[4/3]"}`}
        >
          <SafeImage
            src={cover}
            alt={project?.title || "Project"}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          {project?.mediaType === "video" ? (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-black/40 text-white">
                <Play size={16} />
              </span>
            </span>
          ) : null}
          {project?.featured ? (
            <span
              className="pointer-events-none absolute left-3 top-3 dyn-primary-bg px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{ borderRadius: "calc(var(--radius) / 2)", color: "var(--bg)" }}
            >
              Featured
            </span>
          ) : null}
          {images.length > 1 ? (
            <span className="pointer-events-none absolute bottom-3 right-3 border border-white/25 bg-black/60 px-2 py-0.5 text-[10px] text-white">
              {images.length} images
            </span>
          ) : null}
        </button>
      ) : null}

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="atelier-display text-xl leading-tight sm:text-2xl">{project?.title}</h3>
          {project?.category ? <span className="text-[11px] dyn-secondary-text">{project.category}</span> : null}
        </div>

        {(project?.role || project?.client || range) && (
          <p className="text-[12px] dyn-muted">{[project?.role, project?.client, range].filter(Boolean).join(" · ")}</p>
        )}

        {project?.description ? (
          <p className="text-[13.5px] leading-relaxed dyn-secondary-text">{project.description}</p>
        ) : null}

        {extra.length ? (
          <div className="flex flex-wrap gap-2">
            {extra.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => onOpenImage(images, i + 1, project?.title)}
                aria-label={`Open image ${i + 2} of ${project?.title || "project"}`}
                data-analytics-event="project_click"
                data-analytics-label={`Project gallery — ${project?.title || "untitled"}`}
                className="relative h-12 w-16 overflow-hidden border dyn-border hover:dyn-primary-border"
                style={{ borderRadius: "calc(var(--radius) / 2)" }}
              >
                <SafeImage src={src} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        ) : null}

        {technologies.length ? (
          <div className="flex flex-wrap items-center gap-2.5">
            {technologies.map((tech, i) => (
              <SavedMedia
                key={keyOf(tech?.name, i)}
                value={tech?.icon}
                label={tech?.name || "tech"}
                size={16}
                className="dyn-secondary-text"
              />
            ))}
          </div>
        ) : null}

        {visibleTags.length ? (
          <div className="flex flex-wrap gap-1.5">
            {visibleTags.map((tag, i) => (
              <span key={keyOf(tag, i)} className="text-[11px] dyn-primary-text">
                #{tag}
              </span>
            ))}
            {tags.length > visibleTags.length ? (
              <span className="text-[11px] dyn-muted">+{tags.length - visibleTags.length}</span>
            ) : null}
          </div>
        ) : null}

        {links.length ? (
          <div className="mt-auto flex flex-wrap gap-3 pt-2">
            {links.map((entry) => (
              <a
                key={entry.label}
                href={entry.href}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="project_click"
                data-analytics-label={`Project ${entry.label} — ${project?.title || "untitled"}`}
                className="inline-flex items-center gap-1 text-[12px] font-medium uppercase tracking-wide dyn-text hover:dyn-primary-text"
              >
                {entry.label} <ArrowUpRight size={12} />
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ProjectsBlock({ projects, heading, onOpenImage }) {
  const items = byOrder(projects);
  const [filter, setFilter] = useState("all");
  if (!items.length) return null;

  const categories = Array.from(new Set(items.map((p) => p?.category).filter(Boolean)));
  const visible = filter === "all" ? items : items.filter((p) => p?.category === filter);

  return (
    <Section id="projects" data-section="projects" title={heading}>
      {categories.length > 1 ? (
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] ${
              filter === "all" ? "dyn-primary-bg" : "border dyn-border dyn-muted"
            }`}
            style={{ borderRadius: "calc(var(--radius) / 2)", color: filter === "all" ? "var(--bg)" : undefined }}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              className={`px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] ${
                filter === c ? "dyn-primary-bg" : "border dyn-border dyn-muted"
              }`}
              style={{ borderRadius: "calc(var(--radius) / 2)", color: filter === c ? "var(--bg)" : undefined }}
            >
              {c}
            </button>
          ))}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
        {visible.map((project, i) => (
          <ProjectTile
            key={project?.slug || project?.id || keyOf(project?.title, i)}
            project={project}
            onOpenImage={onOpenImage}
            big={Boolean(project?.featured)}
          />
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* publications                                                        */
/* ------------------------------------------------------------------ */

function PublicationsBlock({ publications, heading }) {
  const items = byOrder(publications);
  if (!items.length) return null;

  return (
    <Section id="publications" data-section="publications" title={heading}>
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((pub, i) => (
          <div
            key={keyOf(pub?.title, i)}
            className="flex gap-4 border dyn-border p-5"
            style={{ borderRadius: "var(--radius)" }}
          >
            {pub?.thumbnail ? (
              <div
                className="relative h-20 w-20 shrink-0 overflow-hidden"
                style={{ borderRadius: "calc(var(--radius) / 2)" }}
              >
                <SafeImage src={pub.thumbnail} alt={pub?.title || ""} fill className="object-cover" />
              </div>
            ) : (
              <Lettermark value={pub?.title} size="h-20 w-20" />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="atelier-display text-lg leading-snug">{pub?.title}</h3>
              <p className="mt-1 text-[12px] dyn-muted">
                {[pub?.publisher, pub?.author, yearOf(pub?.date)].filter(Boolean).join(" · ")}
              </p>
              {pub?.description ? (
                <p className="mt-2 text-[13px] leading-relaxed dyn-secondary-text">{pub.description}</p>
              ) : null}
              {pub?.url ? (
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium uppercase tracking-wide dyn-primary-text"
                >
                  Read <ExternalLink size={11} />
                </a>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* services                                                            */
/* ------------------------------------------------------------------ */

function ServicesBlock({ services, heading }) {
  const items = byOrder(services).filter((s) => !s?.hidden);
  if (!items.length) return null;

  return (
    <Section id="services" data-section="services" title={heading}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((svc, i) => (
          <div
            key={keyOf(svc?.title, i)}
            className="flex h-full flex-col gap-3 border dyn-border p-6"
            style={{ borderRadius: "var(--radius)" }}
          >
            <SavedMedia
              value={svc?.icon}
              label={svc?.title || "service"}
              size={26}
              className="dyn-primary-text"
              fallback={<span className="h-2 w-2 rounded-full dyn-primary-bg" />}
            />
            <h3 className="atelier-display text-xl">{svc?.title}</h3>
            {svc?.description ? (
              <p className="flex-1 text-[13.5px] leading-relaxed dyn-secondary-text">{svc.description}</p>
            ) : null}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t dyn-border pt-3 text-[12px] dyn-muted">
              {svc?.price ? (
                <span className="dyn-primary-text font-semibold">
                  {svc.price}
                  {svc?.priceUnit ? ` / ${svc.priceUnit}` : ""}
                </span>
              ) : null}
              {svc?.timeline ? <span>{svc.timeline}</span> : null}
            </div>
            {svc?.ctaUrl ? (
              <a
                href={svc.ctaUrl}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="service_click"
                data-analytics-label={`Service — ${svc?.title || "untitled"}`}
                className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide dyn-primary-text"
              >
                Enquire <ArrowUpRight size={12} />
              </a>
            ) : null}
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* experience — expandable rows (hover on desktop, tap on mobile)      */
/* ------------------------------------------------------------------ */

function ExperienceRow({ exp, isLast }) {
  const [open, setOpen] = useState(false);
  const achievements = Array.isArray(exp?.achievements) ? exp.achievements.filter(Boolean) : [];
  const range = rangeLabel(exp?.startDate, exp?.endDate, exp?.currentlyWorking);
  const hasDetail = Boolean(exp?.description) || achievements.length > 0;

  return (
    <div className={`group border-b dyn-border ${isLast ? "border-b-0" : ""}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => hasDetail && setOpen((o) => !o)}
        className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 py-7 text-left sm:gap-6"
      >
        {exp?.logo ? (
          <div className="relative h-11 w-11 shrink-0 overflow-hidden" style={{ borderRadius: "calc(var(--radius) / 2)" }}>
            <SafeImage
              src={exp.logo}
              alt={exp?.company || ""}
              fill
              className="object-contain"
              fallback={<Lettermark value={exp?.company} />}
            />
          </div>
        ) : (
          <Lettermark value={exp?.company} />
        )}

        <div className="min-w-0">
          <h3 className="atelier-display text-2xl leading-tight sm:text-3xl">{exp?.role}</h3>
          <p className="mt-1 text-[13px] dyn-secondary-text">
            {[exp?.company, exp?.location, exp?.type].filter(Boolean).join(" · ")}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3 text-[12px] uppercase tracking-wide dyn-muted">
          <span>{range}</span>
          {hasDetail ? (
            <span className="transition-transform duration-300 group-hover:rotate-90 md:group-hover:rotate-90" style={{ opacity: 0.7 }}>
              {open ? "−" : "+"}
            </span>
          ) : null}
        </div>
      </button>

      {hasDetail ? (
        <div
          className={`overflow-hidden transition-[max-height] duration-500 ease-out ${
            open ? "max-h-[640px]" : "max-h-0 md:group-hover:max-h-[640px]"
          }`}
        >
          <div className="pb-8 pl-0 sm:pl-[68px]">
            {exp?.description ? (
              <p className="max-w-2xl text-[14px] leading-relaxed dyn-secondary-text">{exp.description}</p>
            ) : null}
            {achievements.length ? (
              <ul className="mt-3 space-y-2">
                {achievements.map((a, i) => (
                  <li key={keyOf(a, i)} className="flex items-start gap-2.5 text-[13.5px] dyn-text">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full dyn-primary-bg" />
                    {a}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ExperienceBlock({ experience, heading }) {
  const items = byOrder(experience);
  if (!items.length) return null;

  return (
    <Section id="experience" data-section="experience" title={heading}>
      <div className="border-t dyn-border">
        {items.map((exp, i) => (
          <ExperienceRow key={keyOf(exp?.company, i)} exp={exp} isLast={i === items.length - 1} />
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* education                                                           */
/* ------------------------------------------------------------------ */

function EducationBlock({ education, heading }) {
  const items = byOrder(education);
  if (!items.length) return null;

  return (
    <Section id="education" data-section="education" title={heading}>
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((edu, i) => (
          <div
            key={keyOf(edu?.institution, i)}
            className="flex gap-4 border dyn-border p-5"
            style={{ borderRadius: "var(--radius)" }}
          >
            {edu?.logo ? (
              <div className="relative h-11 w-11 shrink-0 overflow-hidden" style={{ borderRadius: "calc(var(--radius) / 2)" }}>
                <SafeImage
                  src={edu.logo}
                  alt={edu?.institution || ""}
                  fill
                  className="object-contain"
                  fallback={<Lettermark value={edu?.institution} />}
                />
              </div>
            ) : (
              <Lettermark value={edu?.institution} />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="atelier-display text-lg leading-snug">{edu?.institution}</h3>
              <p className="text-[12.5px] dyn-secondary-text">{[edu?.degree, edu?.field].filter(Boolean).join(", ")}</p>
              <p className="mt-1 text-[11.5px] dyn-muted">
                {[rangeLabel(edu?.startDate, edu?.endDate), edu?.location].filter(Boolean).join(" · ")}
              </p>
              {edu?.grade ? <p className="mt-1.5 text-[12px] dyn-primary-text">Grade: {edu.grade}</p> : null}
              {edu?.description ? <p className="mt-2 text-[13px] dyn-secondary-text">{edu.description}</p> : null}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* credentials — certifications + achievements                         */
/* ------------------------------------------------------------------ */

function CredentialsBlock({ certifications, achievements, heading }) {
  const certs = byOrder(certifications);
  const awards = byOrder(achievements);
  if (!certs.length && !awards.length) return null;

  return (
    <Section id="credentials" data-section="credentials" title={heading}>
      <div className="grid gap-10 md:grid-cols-2">
        {certs.length ? (
          <div>
            <p className="mb-4 border-b dyn-border pb-2 text-[11px] uppercase tracking-[0.3em] dyn-secondary-text">
              Certifications
            </p>
            <ul className="space-y-5">
              {certs.map((cert, i) => (
                <li key={keyOf(cert?.title, i)} className="flex items-start gap-3">
                  {cert?.logo ? (
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden" style={{ borderRadius: "calc(var(--radius) / 2)" }}>
                      <SafeImage
                        src={cert.logo}
                        alt={cert?.issuer || ""}
                        fill
                        className="object-contain"
                        fallback={<Lettermark value={cert?.issuer} size="h-9 w-9" />}
                      />
                    </div>
                  ) : (
                    <Lettermark value={cert?.issuer} size="h-9 w-9" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium dyn-text">{cert?.title}</p>
                    <p className="text-[11.5px] dyn-muted">
                      {[cert?.issuer, yearOf(cert?.issueDate), cert?.expiryDate ? `exp ${yearOf(cert.expiryDate)}` : ""]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {cert?.credentialUrl ? (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[11.5px] dyn-primary-text"
                      >
                        Verify <ExternalLink size={10} />
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {awards.length ? (
          <div>
            <p className="mb-4 border-b dyn-border pb-2 text-[11px] uppercase tracking-[0.3em] dyn-secondary-text">
              Achievements
            </p>
            <ul className="space-y-5">
              {awards.map((award, i) => (
                <li key={keyOf(award?.title, i)}>
                  <p className="text-[14px] font-medium dyn-text">{award?.title}</p>
                  <p className="text-[11.5px] dyn-muted">
                    {[award?.organization, yearOf(award?.date)].filter(Boolean).join(" · ")}
                  </p>
                  {award?.description ? <p className="mt-1 text-[13px] dyn-secondary-text">{award.description}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* testimonials — diamond-clipped portraits                            */
/* ------------------------------------------------------------------ */

function TestimonialsBlock({ testimonials, heading }) {
  const items = byOrder(testimonials);
  if (!items.length) return null;

  return (
    <Section id="testimonials" data-section="testimonials" title={heading}>
      <div className="grid gap-8 md:grid-cols-2">
        {items.map((t, i) => (
          <div key={keyOf(t?.name, i)} className="flex flex-col gap-5 border dyn-border p-6" style={{ borderRadius: "var(--radius)" }}>
            <span className="atelier-display text-5xl leading-none dyn-primary-text" aria-hidden>
              &ldquo;
            </span>
            {t?.message ? <p className="text-[15px] leading-relaxed dyn-text">{t.message}</p> : null}
            <div className="mt-auto flex items-center gap-4 border-t dyn-border pt-5">
              <DiamondFrame
                src={t?.avatar}
                alt={t?.name || ""}
                size={56}
                fallback={
                  <div className="flex h-full w-full items-center justify-center dyn-soft">
                    <span className="atelier-display text-sm dyn-secondary-text">{initialsOf(t?.name)}</span>
                  </div>
                }
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium dyn-text">{t?.name}</p>
                <p className="truncate text-[11.5px] dyn-muted">{[t?.role, t?.company].filter(Boolean).join(" @ ")}</p>
              </div>
              <StarRow rating={t?.rating} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* contact                                                             */
/* ------------------------------------------------------------------ */

function ContactBlock({ portfolio, heading, merged }) {
  const profile = portfolio?.profile || {};
  const socialLinks = portfolio?.socialLinks || {};
  const contactForm = portfolio?.contactForm || {};
  const customLinks = Array.isArray(socialLinks?.customLinks) ? socialLinks.customLinks : [];
  const activeSocials = SOCIAL_ORDER.filter((key) => socialLinks[key]);

  const hasForm = contactForm?.isEnabled && (contactForm?.fields?.length || 0) > 0;
  const hasDirect =
    profile?.email || profile?.phone || profile?.location || profile?.website || activeSocials.length || customLinks.length;

  if (!hasForm && !hasDirect) return null;

  const year = new Date().getFullYear();

  return (
    <Section id="contact" data-section="contact" title={heading}>
      <div className="grid gap-10 md:grid-cols-[1fr_1.3fr]">
        <div className="min-w-0 space-y-8">
          <ul className="space-y-4">
            {profile?.email ? (
              <li>
                <a href={`mailto:${profile.email}`} className="group flex items-center gap-3 text-[15px] dyn-text">
                  <Mail size={16} className="dyn-primary-text" />
                  <span className="truncate group-hover:dyn-primary-text">{profile.email}</span>
                </a>
              </li>
            ) : null}
            {profile?.phone ? (
              <li>
                <a href={`tel:${profile.phone}`} className="group flex items-center gap-3 text-[15px] dyn-text">
                  <Phone size={16} className="dyn-primary-text" />
                  <span className="truncate group-hover:dyn-primary-text">{profile.phone}</span>
                </a>
              </li>
            ) : null}
            {profile?.website ? (
              <li>
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-3 text-[15px] dyn-text"
                >
                  <Globe size={16} className="dyn-primary-text" />
                  <span className="truncate group-hover:dyn-primary-text">{profile.website}</span>
                </a>
              </li>
            ) : null}
            {profile?.location ? (
              <li className="flex items-center gap-3 text-[15px] dyn-secondary-text">
                <MapPin size={16} className="dyn-primary-text" />
                <span className="truncate">{profile.location}</span>
              </li>
            ) : null}
          </ul>

          {activeSocials.length || customLinks.length ? (
            <div className="flex flex-wrap gap-2.5">
              {activeSocials.map((key) => (
                <a
                  key={key}
                  href={socialLinks[key]}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={SOCIAL_META[key].label}
                  title={SOCIAL_META[key].label}
                  className="flex h-9 w-9 items-center justify-center border dyn-border dyn-muted hover:dyn-primary-border hover:dyn-primary-text"
                  style={{ borderRadius: "calc(var(--radius) / 2)" }}
                >
                  <SavedMedia value={SOCIAL_META[key].icon} label={SOCIAL_META[key].label} size={15} />
                </a>
              ))}
              {customLinks.map((entry, i) => (
                <a
                  key={keyOf(entry?.url, i)}
                  href={entry?.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={entry?.label || "Custom URL"}
                  title={entry?.label}
                  className="inline-flex h-9 items-center gap-2 border dyn-border px-3 text-[12px] dyn-muted hover:dyn-primary-border hover:dyn-primary-text"
                  style={{ borderRadius: "calc(var(--radius) / 2)" }}
                >
                  <SavedMedia value={entry?.icon} label={entry?.label || "Custom URL"} size={14} fallback={<ExternalLink size={14} />} />
                  {entry?.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>

        {hasForm ? (
          <div className="min-w-0 border dyn-border p-6 sm:p-8" style={{ borderRadius: "var(--radius)" }}>
            <ContactFormRenderer portfolioId={portfolio?.id} contactForm={contactForm} />
          </div>
        ) : null}
      </div>

      <p className="mt-16 border-t dyn-border pt-8 text-center text-[12px] dyn-muted">
        © {year} {profile?.name || portfolio?.title || ""}
      </p>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* view                                                                */
/* ------------------------------------------------------------------ */

export function AtelierTemplateView({
  portfolio,
  customization = {},
  isDarkMode = false,
  previewViewport = null,
}: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };

  const [lightbox, setLightbox] = useState(null);
  const [activeId, setActiveId] = useState("hero");

  const titles = portfolio?.sectionTitles || {};
  const heading = (id, fallback) => getSectionTitle(titles, id, fallback);

  const sectionsToRender = getOrderedLiveSections(portfolio?.sectionVisibility, portfolio?.sectionOrder);
  const visibleSections = sectionsToRender.filter((id) => isSectionVisible(portfolio?.sectionVisibility, id));

  const nav = resolveNavbar(portfolio?.navbar || {}, portfolio, buildAutoNavLinks(portfolio));
  const logoUrl = resolvePortfolioLogo(portfolio);

  const handleNav = useCallback((item) => {
    const href = String(item?.href || "").trim();
    if (href.startsWith("#")) {
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (item?.openInNewTab || /^https?:\/\//i.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer");
    } else if (href) {
      window.location.href = href;
    }
  }, []);

  const openImage = useCallback((images, index, title) => {
    setLightbox({ images, index, title });
  }, []);

  const visibleSectionsKey = visibleSections.join(",");
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll("[data-section]"));
    if (!nodes.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit?.target?.dataset?.section) setActiveId(hit.target.dataset.section);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.6] }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [visibleSectionsKey]);

  const sectionMap = {
    hero: <HeroBlock key="hero" portfolio={portfolio} merged={merged} onNavigate={handleNav} />,
    about: <AboutBlock key="about" about={portfolio?.about} profile={portfolio?.profile} heading={heading("about", "About")} />,
    skills: <SkillsBlock key="skills" skills={portfolio?.skills} heading={heading("skills", "Expertise")} merged={merged} />,
    projects: (
      <ProjectsBlock key="projects" projects={portfolio?.projects} heading={heading("projects", "Selected Work")} onOpenImage={openImage} />
    ),
    publications: (
      <PublicationsBlock key="publications" publications={portfolio?.publications} heading={heading("publications", "Publications")} />
    ),
    services: <ServicesBlock key="services" services={portfolio?.services} heading={heading("services", "Services")} />,
    experience: (
      <ExperienceBlock key="experience" experience={portfolio?.experience} heading={heading("experience", "Experience")} />
    ),
    education: <EducationBlock key="education" education={portfolio?.education} heading={heading("education", "Education")} />,
    credentials: (
      <CredentialsBlock
        key="credentials"
        certifications={portfolio?.certifications}
        achievements={portfolio?.achievements}
        heading={heading("credentials", "Credentials")}
      />
    ),
    testimonials: (
      <TestimonialsBlock key="testimonials" testimonials={portfolio?.testimonials} heading={heading("testimonials", "Client Notes")} />
    ),
    contact: <ContactBlock key="contact" portfolio={portfolio} heading={heading("contact", "Contact")} merged={merged} />,
  };

  const displayFamily = String(merged.fontFamily || "Fraunces");
  const fontImportParam = displayFamily.replace(/\s+/g, "+");

  return (
    <div
      data-theme={isDarkMode ? "dark" : "light"}
      className={`atelier-root relative min-h-screen ${previewViewport === "mobile" ? "mx-auto max-w-[400px] overflow-x-hidden" : ""}`}
      style={{ background: "var(--bg)", color: "var(--text)", fontFamily: "var(--font-body)" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=${fontImportParam}:wght@400;500;600;700;900&display=swap');

        .atelier-root{
          --primary:${merged.primaryColor};
          --secondary:${merged.secondaryColor};
          --accent:${merged.accentColor};
          --bg:${merged.backgroundColor};
          --text:${merged.textColor};
          --text-muted:${merged.textSecondaryColor};
          --card-bg:${merged.cardBackgroundColor};
          --card-border:${merged.cardBorderColor};
          --radius:${merged.borderRadius};
          --font-display:'${displayFamily}', Georgia, serif;
          --font-body:'Inter', ui-sans-serif, system-ui, sans-serif;
          --soft-surface:color-mix(in srgb, var(--card-bg) 65%, var(--bg));
          --marquee-duration:${merged.marqueeSpeed}s;
        }

        .atelier-display{font-family:var(--font-display);font-weight:700}

        .dyn-bg{background-color:var(--bg)!important}
        .dyn-card-bg{background-color:var(--card-bg)!important}
        .dyn-soft{background-color:var(--soft-surface)!important}
        .dyn-text{color:var(--text)!important}
        .dyn-muted{color:var(--text-muted)!important}
        .dyn-primary-text{color:var(--primary)!important}
        .dyn-secondary-text{color:var(--secondary)!important}
        .dyn-accent-text{color:var(--accent)!important}
        .dyn-primary-bg{background-color:var(--primary)!important}
        .dyn-border{border-color:var(--card-border)!important}
        .dyn-primary-border{border-color:var(--primary)!important}
        .hover\\:dyn-primary-text:hover{color:var(--primary)!important}
        .hover\\:dyn-primary-border:hover{border-color:var(--primary)!important}
        .hover\\:dyn-text:hover{color:var(--text)!important}

        .atelier-badge-pill{
          background-color:color-mix(in srgb, var(--secondary) 16%, transparent);
          border:1px solid color-mix(in srgb, var(--secondary) 55%, transparent);
          color:var(--secondary);
          padding:0.35rem 1rem;
          border-radius:999px;
          font-size:0.95rem;
          font-family:var(--font-display);
          overflow:hidden;
        }

        .atelier-pulse{animation:atelier-pulse 1.8s ease-in-out infinite}
        @keyframes atelier-pulse{0%,100%{opacity:1}50%{opacity:.3}}

        .atelier-marquee{
          mask-image:linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
          -webkit-mask-image:linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
        }
        .atelier-marquee-track{animation:atelier-marquee-scroll var(--marquee-duration) linear infinite}
        .atelier-marquee:hover .atelier-marquee-track{animation-play-state:paused}
        @keyframes atelier-marquee-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}

        .atelier-grain{
          position:fixed;inset:0;z-index:1;pointer-events:none;opacity:.045;mix-blend-mode:overlay;
          background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }

        /* contact form re-skin — override the renderer's hardcoded slate/violet palette */
        #contact form input,
        #contact form textarea,
        #contact form select{
          background-color:var(--soft-surface)!important;
          border-color:var(--card-border)!important;
          color:var(--text)!important;
          border-radius:calc(var(--radius) / 2)!important;
        }
        #contact form input::placeholder,
        #contact form textarea::placeholder{color:var(--text-muted)!important;opacity:.8}
        #contact form input:focus,
        #contact form textarea:focus,
        #contact form select:focus{
          border-color:var(--primary)!important;
          outline:none!important;
          box-shadow:0 0 0 3px color-mix(in srgb, var(--primary) 20%, transparent)!important;
        }
        #contact form label{color:var(--text)!important}
        #contact form button[type="submit"]{
          background-color:var(--primary)!important;
          color:var(--bg)!important;
          border-radius:calc(var(--radius) / 2)!important;
        }
        #contact form label[class*="border-dashed"]{
          border-color:var(--card-border)!important;
          background-color:var(--soft-surface)!important;
          color:var(--text-muted)!important;
        }
        #contact form label[class*="border-dashed"] svg{color:var(--primary)!important}
        #contact form input[type="radio"],
        #contact form input[type="checkbox"]{accent-color:var(--primary)}
        #contact form p, #contact form span{color:var(--text-muted)!important}

        @media (prefers-reduced-motion: reduce){
          .atelier-root *{animation:none!important;transition:none!important}
        }
      `}</style>

      {merged.showGrain ? <div className="atelier-grain" aria-hidden /> : null}

      <NavBar portfolio={portfolio} nav={nav} logoUrl={logoUrl} activeId={activeId} onNavigate={handleNav} />

      <main className="relative z-10">{visibleSections.map((id) => sectionMap[id] || null)}</main>

      <AnimatePresence>
        {lightbox && (
          <Lightbox
            images={lightbox.images}
            index={lightbox.index}
            title={lightbox.title}
            onClose={() => setLightbox(null)}
            onPrev={() => setLightbox((s) => ({ ...s, index: (s.index - 1 + s.images.length) % s.images.length }))}
            onNext={() => setLightbox((s) => ({ ...s, index: (s.index + 1) % s.images.length }))}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default AtelierTemplateView;
