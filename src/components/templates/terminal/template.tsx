// @ts-nocheck
"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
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
  Download,
  Play,
  CornerDownLeft,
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

/** Terminal-style file name shown next to each section prompt. */
const SECTION_CMD = {
  hero: { cmd: "whoami", file: "~" },
  about: { cmd: "cat about.md", file: "about.md" },
  skills: { cmd: "ls -1 ./skills", file: "skills" },
  projects: { cmd: "git log --oneline ./projects", file: "projects" },
  publications: { cmd: "man publications", file: "publications" },
  services: { cmd: "cat services.json", file: "services.json" },
  experience: { cmd: "git log --author=me", file: "experience" },
  education: { cmd: "tree ./education", file: "education" },
  credentials: { cmd: "ls -la ./credentials", file: "credentials" },
  testimonials: { cmd: "cat testimonials.log", file: "testimonials.log" },
  contact: { cmd: "./contact.sh", file: "contact.sh" },
};

const ease = [0.22, 1, 0.36, 1];

const byOrder = (items) =>
  [...(Array.isArray(items) ? items : [])].sort(
    (a, b) => (a?.order ?? 0) - (b?.order ?? 0)
  );

const yearOf = (d) => (d ? String(d).split("-")[0] : "");

/** "2024-03" -> "2024.03"; never parsed as a Date. */
function stamp(d) {
  if (!d) return "";
  const [y, m] = String(d).split("-");
  return m ? `${y}.${m}` : y;
}

function rangeLabel(startDate, endDate, current) {
  const a = stamp(startDate);
  const b = current ? "present" : stamp(endDate);
  if (!a && !b) return "";
  return `${a || "…"} → ${b || "…"}`;
}

/** Deterministic 7-char pseudo commit hash for the git-log layout. */
function hashOf(seed) {
  const str = String(seed || "portfolio");
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

/** cover + gallery as one de-duplicated list. */
function galleryOf(p) {
  const list = [p?.thumbnail, ...(Array.isArray(p?.images) ? p.images : [])];
  return Array.from(new Set(list.filter(Boolean)));
}

function initialsOf(value) {
  const parts = String(value || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "~";
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return reduced;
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
        <div
          className="absolute inset-0 flex items-center justify-center dyn-soft"
          aria-hidden
        >
          <span className="text-[10px] tracking-[0.35em] dyn-muted">404</span>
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

function Lettermark({ value, size = "h-10 w-10", text = "text-xs" }) {
  return (
    <div
      className={`${size} flex shrink-0 items-center justify-center border dyn-border dyn-soft ${text} dyn-secondary-text`}
      style={{ borderRadius: "calc(var(--radius) / 2)" }}
      aria-hidden
    >
      {initialsOf(value)}
    </div>
  );
}

/** Traffic-light title bar. Rendered only when showWindowChrome is on. */
function WindowChrome({ title, enabled }) {
  if (!enabled) return null;
  return (
    <div className="flex items-center gap-2 border-b dyn-border px-3 py-2">
      <span className="h-3 w-3 rounded-full" style={{ background: "var(--accent)" }} />
      <span className="h-3 w-3 rounded-full" style={{ background: "var(--secondary)" }} />
      <span className="h-3 w-3 rounded-full" style={{ background: "var(--primary)" }} />
      <span className="ml-2 truncate text-[11px] dyn-muted">{title}</span>
    </div>
  );
}

/** `visitor@portfolio:~$ <cmd>` header + the section heading as output. */
function CommandHeading({ id, title }) {
  const meta = SECTION_CMD[id] || { cmd: id, file: id };
  return (
    <div className="mb-8 space-y-3">
      <p className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
        <span className="dyn-primary-text">visitor@portfolio</span>
        <span className="dyn-muted">:</span>
        <span className="dyn-secondary-text">~/{meta.file}</span>
        <span className="dyn-muted">$</span>
        <span className="dyn-text">{meta.cmd}</span>
      </p>
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
        <span className="dyn-accent-text">#</span> {title}
      </h2>
    </div>
  );
}

function Section({ id, title, children, className = "", ...rest }) {
  return (
    <section
      id={id}
      data-section={id}
      className={`relative scroll-mt-24 px-5 py-16 sm:px-8 md:py-20 ${className}`}
      {...rest}
    >
      <div className="mx-auto w-full max-w-5xl">
        {title ? <CommandHeading id={id} title={title} /> : null}
        {children}
      </div>
    </section>
  );
}

function Panel({ children, className = "", ...rest }) {
  return (
    <div
      className={`border dyn-border dyn-card-bg ${className}`}
      style={{ borderRadius: "var(--radius)" }}
      {...rest}
    >
      {children}
    </div>
  );
}

function Chip({ children, tone = "muted" }) {
  const toneClass =
    tone === "primary"
      ? "dyn-primary-text"
      : tone === "accent"
        ? "dyn-accent-text"
        : tone === "secondary"
          ? "dyn-secondary-text"
          : "dyn-muted";
  return (
    <span
      className={`inline-flex items-center gap-1 border dyn-border dyn-soft px-2 py-1 text-[11px] ${toneClass}`}
      style={{ borderRadius: "calc(var(--radius) / 2)" }}
    >
      {children}
    </span>
  );
}

function StarRow({ rating }) {
  if (!rating) return null;
  return (
    <div className="flex gap-1" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={i < rating ? "dyn-accent-text fill-current" : "opacity-20"}
        />
      ))}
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
      aria-label={title || "Preview"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[120] flex flex-col items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.94)" }}
    >
      <div className="mb-3 flex w-full max-w-5xl items-center justify-between text-[11px] text-white/70">
        <span className="truncate">
          {title} [{index + 1}/{images.length}]
        </span>
        <button
          type="button"
          aria-label="Close preview"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center border border-white/20 text-white"
          style={{ borderRadius: "calc(var(--radius) / 2)" }}
        >
          <X size={16} />
        </button>
      </div>

      <div
        className="relative h-[70vh] w-full max-w-5xl"
        onClick={(e) => e.stopPropagation()}
      >
        <SafeImage src={src} alt={title} fill className="object-contain" />
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            className="flex h-9 w-9 items-center justify-center border border-white/20 text-white"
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
            className="flex h-9 w-9 items-center justify-center border border-white/20 text-white"
            style={{ borderRadius: "calc(var(--radius) / 2)" }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* nav                                                                 */
/* ------------------------------------------------------------------ */

function NavBar({ portfolio, nav, logoUrl, activeId, onNavigate }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const brand = nav?.logoText || portfolio?.profile?.name || "portfolio";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[90] border-b dyn-border transition-colors ${
          scrolled ? "dyn-card-bg" : "dyn-bg"
        }`}
      >
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate({ href: nav?.logoHref || "#hero" })}
            className="flex min-w-0 items-center gap-2"
            aria-label={brand}
          >
            <span className="relative h-7 w-7 shrink-0 overflow-hidden">
              <SafeImage
                src={logoUrl}
                alt={brand}
                fill
                className="object-contain"
                fallback={<Lettermark value={brand} size="h-7 w-7" text="text-[10px]" />}
              />
            </span>
            <span className="truncate text-sm font-bold">
              <span className="dyn-primary-text">$</span> {brand}
            </span>
          </button>

          <nav className="ml-auto hidden items-center gap-1 lg:flex">
            {(nav?.navLinks || []).map((item) => {
              const active = item?.href === `#${activeId}`;
              return (
                <button
                  key={item.id || item.href}
                  type="button"
                  onClick={() => onNavigate(item)}
                  className={`border-b-2 px-3 py-1.5 text-[13px] transition-colors ${
                    active
                      ? "dyn-primary-text dyn-primary-border"
                      : "dyn-muted border-transparent hover:dyn-text"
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
              onClick={() =>
                onNavigate({
                  href: nav.ctaHref,
                  openInNewTab: nav.ctaOpenInNewTab,
                })
              }
              data-analytics-event="contact_click"
              data-analytics-label={`Nav — ${nav.ctaLabel}`}
              className="ml-auto hidden shrink-0 border dyn-primary-border px-3 py-1.5 text-[12px] dyn-primary-text hover:dyn-primary-bg-soft lg:ml-3 lg:block"
              style={{ borderRadius: "calc(var(--radius) / 2)" }}
            >
              {nav.ctaLabel}
            </button>
          ) : null}

          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="ml-auto flex h-9 w-9 items-center justify-center border dyn-border lg:hidden"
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
            className="fixed inset-0 z-[110] dyn-bg px-5 py-6 lg:hidden"
          >
            <div className="mb-8 flex items-center justify-between">
              <span className="text-sm dyn-muted">~/menu</span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center border dyn-border"
                style={{ borderRadius: "calc(var(--radius) / 2)" }}
              >
                <X size={18} />
              </button>
            </div>
            <ul className="space-y-1">
              {(nav?.navLinks || []).map((item) => (
                <li key={item.id || item.href}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onNavigate(item);
                    }}
                    className="flex w-full items-baseline gap-3 py-3 text-left text-lg"
                  >
                    <span className="dyn-primary-text text-sm">$ cd</span>
                    <span>{item.label}</span>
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
                className="mt-8 w-full border dyn-primary-border px-4 py-3 text-sm dyn-primary-text"
                style={{ borderRadius: "calc(var(--radius) / 2)" }}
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
/* hero + interactive console                                          */
/* ------------------------------------------------------------------ */

function useTypewriter(text, enabled) {
  const [out, setOut] = useState(enabled ? "" : text);
  useEffect(() => {
    if (!enabled) {
      setOut(text);
      return undefined;
    }
    setOut("");
    if (!text) return undefined;
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setOut(text.slice(0, i));
      if (i >= text.length) window.clearInterval(timer);
    }, 45);
    return () => window.clearInterval(timer);
  }, [text, enabled]);
  return out;
}

function HeroBlock({ portfolio, merged, sections, onNavigate, reducedMotion }) {
  const profile = portfolio?.profile || {};
  const about = portfolio?.about || {};
  const socialLinks = portfolio?.socialLinks || {};
  const projects = byOrder(portfolio?.projects);

  const typing = Boolean(merged.typewriterHero) && !reducedMotion;
  const typed = useTypewriter(profile?.name || "", typing);
  const nameDone = !typing || typed === (profile?.name || "");

  const [history, setHistory] = useState([]);
  const [value, setValue] = useState("");
  const inputRef = useRef(null);
  const logRef = useRef(null);

  const available = useMemo(
    () => sections.filter((id) => id !== "hero"),
    [sections]
  );

  const push = useCallback((lines) => {
    setHistory((prev) => [...prev, ...lines].slice(-40));
  }, []);

  const runCommand = useCallback(
    (raw) => {
      const input = String(raw || "").trim();
      if (!input) return;
      const [cmd, ...rest] = input.toLowerCase().split(/\s+/);
      const arg = rest.join(" ");
      const echo = { kind: "cmd", text: input };

      const go = (id, note) => {
        push([echo, { kind: "ok", text: note || `cd ~/${id}` }]);
        onNavigate({ href: `#${id}` });
      };

      if (cmd === "clear") {
        setHistory([]);
        return;
      }
      if (cmd === "help" || cmd === "?") {
        push([
          echo,
          { kind: "out", text: "available commands:" },
          { kind: "out", text: "  help · whoami · ls · open <section> · social · email · resume · clear" },
          { kind: "out", text: `  sections: ${available.join(" · ") || "none"}` },
        ]);
        return;
      }
      if (cmd === "whoami") {
        push([
          echo,
          { kind: "ok", text: profile?.name || "anonymous" },
          ...(profile?.headline ? [{ kind: "out", text: profile.headline }] : []),
          ...(profile?.location ? [{ kind: "out", text: `location: ${profile.location}` }] : []),
        ]);
        return;
      }
      if (cmd === "ls" || cmd === "dir") {
        push([echo, { kind: "out", text: available.map((id) => `${id}/`).join("  ") || "empty" }]);
        return;
      }
      if (cmd === "social") {
        const found = SOCIAL_ORDER.filter((key) => socialLinks?.[key]);
        push([
          echo,
          found.length
            ? { kind: "out", text: found.map((k) => SOCIAL_META[k].label).join("  ") }
            : { kind: "err", text: "no social links configured" },
        ]);
        return;
      }
      if (cmd === "email" || cmd === "mail") {
        if (profile?.email) {
          push([echo, { kind: "ok", text: `opening mailto:${profile.email}` }]);
          window.location.href = `mailto:${profile.email}`;
        } else {
          push([echo, { kind: "err", text: "no email on record" }]);
        }
        return;
      }
      if (cmd === "resume" || cmd === "cv") {
        if (profile?.resumeUrl) {
          push([echo, { kind: "ok", text: "downloading resume…" }]);
          window.open(profile.resumeUrl, "_blank", "noopener,noreferrer");
        } else {
          push([echo, { kind: "err", text: "resume not published" }]);
        }
        return;
      }
      if (cmd === "sudo") {
        push([echo, { kind: "err", text: "visitor is not in the sudoers file. This incident will be reported." }]);
        return;
      }
      if ((cmd === "cd" || cmd === "open" || cmd === "cat") && arg) {
        const target = available.find((id) => id === arg || id.startsWith(arg));
        if (target) return go(target);
        push([echo, { kind: "err", text: `no such section: ${arg}` }]);
        return;
      }
      const direct = available.find((id) => id === cmd || id.startsWith(cmd));
      if (direct) return go(direct);

      push([echo, { kind: "err", text: `command not found: ${cmd} — try 'help'` }]);
    },
    [available, onNavigate, profile, push, socialLinks]
  );

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [history]);

  const stats = [
    about?.yearsOfExperience ? `${about.yearsOfExperience}+ yrs` : "",
    projects.length ? `${projects.length} projects` : "",
    Array.isArray(profile?.languages) && profile.languages.length
      ? `${profile.languages.length} languages`
      : "",
  ].filter(Boolean);

  const heroImage = profile?.avatar || projects[0]?.thumbnail || "";

  return (
    <section
      id="hero"
      data-section="hero"
      className="relative scroll-mt-24 px-5 pb-14 pt-24 sm:px-8 md:pt-28"
    >
      <div className="mx-auto w-full max-w-5xl">
        <Panel className="overflow-hidden">
          <WindowChrome
            title={`visitor@portfolio — ${profile?.name || "portfolio"} — zsh`}
            enabled={merged.showWindowChrome}
          />

          <div className="grid gap-8 p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
            <div className="min-w-0">
              <p className="text-[13px]">
                <span className="dyn-primary-text">visitor@portfolio</span>
                <span className="dyn-muted">:~$</span>{" "}
                <span className="dyn-text">whoami</span>
              </p>

              <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                {typing ? typed : profile?.name}
                {!nameDone && <span className="term-caret" aria-hidden />}
              </h1>

              {profile?.headline ? (
                <p className="mt-3 text-lg dyn-secondary-text sm:text-xl">
                  <span className="dyn-muted">&gt;</span> {profile.headline}
                </p>
              ) : null}

              {profile?.tagline ? (
                <p className="mt-2 text-sm dyn-muted">// {profile.tagline}</p>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center gap-2">
                {profile?.availability ? (
                  <span
                    className="inline-flex items-center gap-2 border dyn-primary-border px-2.5 py-1 text-[11px] dyn-primary-text"
                    style={{ borderRadius: "calc(var(--radius) / 2)" }}
                  >
                    <span className="term-pulse h-1.5 w-1.5 rounded-full dyn-primary-bg" />
                    {profile.availability}
                  </span>
                ) : null}
                {profile?.location ? (
                  <Chip>
                    <MapPin size={11} /> {profile.location}
                  </Chip>
                ) : null}
                {stats.map((s) => (
                  <Chip key={s} tone="secondary">
                    {s}
                  </Chip>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ href: "#contact" })}
                  data-analytics-event="contact_click"
                  data-analytics-label="Hero — run contact"
                  className="inline-flex items-center gap-2 border dyn-primary-border px-4 py-2 text-[13px] dyn-primary-text hover:dyn-primary-bg-soft"
                  style={{ borderRadius: "calc(var(--radius) / 2)" }}
                >
                  <CornerDownLeft size={14} /> ./contact.sh
                </button>
                {profile?.resumeUrl ? (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-analytics-event="resume_download"
                    data-analytics-label="Hero — download CV"
                    className="inline-flex items-center gap-2 border dyn-border px-4 py-2 text-[13px] dyn-text hover:dyn-soft"
                    style={{ borderRadius: "calc(var(--radius) / 2)" }}
                  >
                    <Download size={14} /> wget resume.pdf
                  </a>
                ) : null}
                {profile?.website ? (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 border dyn-border px-4 py-2 text-[13px] dyn-muted hover:dyn-text"
                    style={{ borderRadius: "calc(var(--radius) / 2)" }}
                  >
                    <Globe size={14} /> curl site
                  </a>
                ) : null}
              </div>
            </div>

            {heroImage ? (
              <div
                className="relative mx-auto h-40 w-40 shrink-0 overflow-hidden border dyn-border sm:h-52 sm:w-52"
                style={{ borderRadius: "var(--radius)" }}
              >
                <SafeImage
                  src={heroImage}
                  alt={profile?.name || "Portrait"}
                  fill
                  className="object-cover term-portrait"
                />
                <div className="term-scan pointer-events-none absolute inset-0" aria-hidden />
              </div>
            ) : null}
          </div>

          {/* interactive console */}
          <div className="border-t dyn-border">
            <div
              ref={logRef}
              className="max-h-52 space-y-1 overflow-y-auto px-5 pb-3 pt-4 text-[12.5px] sm:px-7"
              aria-live="polite"
            >
              <p className="dyn-muted">
                type <span className="dyn-accent-text">help</span> and hit enter — this prompt is
                live.
              </p>
              {history.map((line, i) => (
                <p
                  key={`${line.text}-${i}`}
                  className={
                    line.kind === "cmd"
                      ? "dyn-text"
                      : line.kind === "ok"
                        ? "dyn-primary-text"
                        : line.kind === "err"
                          ? "dyn-accent-text"
                          : "dyn-muted"
                  }
                >
                  {line.kind === "cmd" ? (
                    <>
                      <span className="dyn-primary-text">$</span> {line.text}
                    </>
                  ) : (
                    line.text
                  )}
                </p>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(value);
                setValue("");
              }}
              className="flex items-center gap-2 border-t dyn-border px-5 py-3 sm:px-7"
            >
              <label htmlFor="term-input" className="text-[13px] dyn-primary-text">
                $
              </label>
              <input
                id="term-input"
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                spellCheck={false}
                autoComplete="off"
                placeholder="help"
                aria-label="Terminal command input"
                className="min-w-0 flex-1 bg-transparent text-[13px] outline-none dyn-text placeholder:opacity-40"
              />
              <button
                type="submit"
                aria-label="Run command"
                className="shrink-0 text-[11px] dyn-muted hover:dyn-text"
              >
                run ⏎
              </button>
            </form>
          </div>
        </Panel>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* about                                                               */
/* ------------------------------------------------------------------ */

function AboutBlock({ about, profile, heading }) {
  const paragraphs = String(about?.description || "")
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);
  const highlights = Array.isArray(about?.highlights) ? about.highlights : [];
  const languages = Array.isArray(profile?.languages) ? profile.languages : [];
  const image = about?.aboutImage || profile?.avatar || "";

  const empty =
    !about?.summary &&
    !paragraphs.length &&
    !highlights.length &&
    !languages.length &&
    !about?.yearsOfExperience;
  if (empty) return null;

  return (
    <Section id="about" data-section="about" title={heading}>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          {about?.summary ? (
            <p
              className="border-l-2 dyn-primary-border-l pl-4 text-base dyn-secondary-text sm:text-lg"
            >
              {about.summary}
            </p>
          ) : null}

          {paragraphs.map((p, i) => (
            <p key={i} className="text-[14.5px] leading-relaxed dyn-muted">
              {p}
            </p>
          ))}

          {languages.length ? (
            <div className="pt-2">
              <p className="mb-2 text-[12px] dyn-muted">$ locale -a</p>
              <div className="flex flex-wrap gap-2">
                {languages.map((lang, i) => (
                  <Chip key={`${lang?.name}-${i}`} tone="secondary">
                    {lang?.name}
                    {lang?.level ? <span className="dyn-muted"> · {lang.level}</span> : null}
                  </Chip>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          {image ? (
            <div
              className="relative aspect-[4/5] w-full overflow-hidden border dyn-border"
              style={{ borderRadius: "var(--radius)" }}
            >
              <SafeImage
                src={image}
                alt={profile?.name || "About"}
                fill
                className="object-cover"
              />
            </div>
          ) : null}

          {about?.yearsOfExperience ? (
            <Panel className="px-4 py-3">
              <p className="text-[11px] dyn-muted">uptime</p>
              <p className="text-2xl font-bold dyn-primary-text">
                {about.yearsOfExperience}+
                <span className="ml-1 text-sm dyn-muted">years</span>
              </p>
            </Panel>
          ) : null}

          {highlights.length ? (
            <ul className="space-y-2">
              {highlights.map((h, i) => (
                <li
                  key={`${h?.text}-${i}`}
                  className="flex items-start gap-2 text-[13px] dyn-muted"
                >
                  {h?.icon ? (
                    <SavedMedia value={h.icon} label={h?.text || "highlight"} size={16} />
                  ) : (
                    <span className="dyn-primary-text">+</span>
                  )}
                  <span className="min-w-0">{h?.text}</span>
                </li>
              ))}
            </ul>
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
  if (level === null || level === undefined || level === "") return null;

  const numeric = typeof level === "number" || /^\d+$/.test(String(level));
  if (!numeric) {
    return <span className="text-[11px] dyn-accent-text">{String(level)}</span>;
  }

  const pct = Math.max(0, Math.min(100, Number(level)));
  const filled = Math.round(pct / 10);
  return (
    <span className="flex items-center gap-2">
      <span className="text-[11px] tracking-[0.15em] dyn-primary-text" aria-hidden>
        {"█".repeat(filled)}
        <span className="dyn-muted opacity-40">{"░".repeat(10 - filled)}</span>
      </span>
      <span className="text-[11px] dyn-muted">{pct}%</span>
    </span>
  );
}

function SkillsBlock({ skills, heading }) {
  const items = byOrder(skills);
  if (!items.length) return null;

  const groups = items.reduce((acc, skill) => {
    const category = skill?.category || "General";
    (acc[category] = acc[category] || []).push(skill);
    return acc;
  }, {});

  return (
    <Section id="skills" data-section="skills" title={heading}>
      <div className="grid gap-5 md:grid-cols-2">
        {Object.entries(groups).map(([category, list]) => (
          <Panel key={category} className="overflow-hidden">
            <div className="border-b dyn-border px-4 py-2.5 text-[12px]">
              <span className="dyn-muted">drwxr-xr-x</span>{" "}
              <span className="dyn-secondary-text">{category}</span>
            </div>
            <ul className="divide-y dyn-divide">
              {list.map((skill, i) => (
                <li
                  key={`${skill?.name}-${i}`}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5"
                >
                  {skill?.icon ? (
                    <SavedMedia value={skill.icon} label={skill?.name || "skill"} size={16} />
                  ) : (
                    <span className="text-[12px] dyn-muted">-</span>
                  )}
                  <span className="min-w-0 flex-1 truncate text-[13.5px]">{skill?.name}</span>
                  <LevelMeter level={skill?.level} />
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* projects                                                            */
/* ------------------------------------------------------------------ */

function ProjectCard({ project, onOpenImage }) {
  const images = galleryOf(project);
  const cover = images[0];
  const extra = images.slice(1, 6);
  const tags = Array.isArray(project?.tags) ? project.tags : [];
  const technologies = Array.isArray(project?.technologies) ? project.technologies : [];
  const range = rangeLabel(project?.startDate, project?.endDate);

  const links = [
    project?.liveUrl && { href: project.liveUrl, label: "live", icon: ExternalLink },
    project?.githubUrl && { href: project.githubUrl, label: "source", icon: ExternalLink },
    project?.externalUrl && { href: project.externalUrl, label: "link", icon: ExternalLink },
    isUrl(project?.caseStudy) && { href: project.caseStudy, label: "case-study", icon: ExternalLink },
    project?.videoUrl && { href: project.videoUrl, label: "video", icon: Play },
  ].filter(Boolean);

  return (
    <Panel
      className={`flex h-full flex-col overflow-hidden ${
        project?.featured ? "dyn-primary-border" : ""
      }`}
    >
      <div className="flex items-center gap-2 border-b dyn-border px-3 py-2 text-[11.5px]">
        <span className="dyn-accent-text">{hashOf(project?.slug || project?.title)}</span>
        <span className="truncate dyn-muted">
          ~/projects/{project?.slug || String(project?.title || "untitled").toLowerCase().replace(/\s+/g, "-")}
        </span>
        {project?.featured ? (
          <span className="ml-auto shrink-0 dyn-primary-text">★ featured</span>
        ) : null}
      </div>

      {cover ? (
        <button
          type="button"
          onClick={() => onOpenImage(images, 0, project?.title)}
          aria-label={`Open ${project?.title || "project"} gallery`}
          data-analytics-event="project_click"
          data-analytics-label={`Project — ${project?.title || "untitled"}`}
          className="relative block aspect-[16/10] w-full overflow-hidden"
        >
          <SafeImage
            src={cover}
            alt={project?.title || "Project"}
            fill
            className="object-cover transition-transform duration-500 hover:scale-[1.03]"
          />
          {project?.mediaType === "video" ? (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/50 text-white">
                <Play size={16} />
              </span>
            </span>
          ) : null}
          {images.length > 1 ? (
            <span className="pointer-events-none absolute bottom-2 right-2 border border-white/20 bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
              {images.length} img
            </span>
          ) : null}
        </button>
      ) : null}

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h3 className="text-base font-semibold">{project?.title}</h3>
          {project?.category ? (
            <span className="text-[11px] dyn-secondary-text">[{project.category}]</span>
          ) : null}
        </div>

        {(project?.client || project?.role || range) && (
          <p className="text-[11.5px] dyn-muted">
            {[project?.role, project?.client, range].filter(Boolean).join("  ·  ")}
          </p>
        )}

        {project?.description ? (
          <p className="text-[13.5px] leading-relaxed dyn-muted">{project.description}</p>
        ) : null}

        {extra.length ? (
          <div className="flex flex-wrap gap-2">
            {extra.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => onOpenImage(images, i + 1, project?.title)}
                aria-label={`Open image ${i + 2}`}
                data-analytics-event="project_click"
                data-analytics-label={`Project gallery — ${project?.title || "untitled"}`}
                className="relative h-12 w-16 overflow-hidden border dyn-border"
                style={{ borderRadius: "calc(var(--radius) / 2)" }}
              >
                <SafeImage src={src} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        ) : null}

        {technologies.length ? (
          <div className="flex flex-wrap items-center gap-2">
            {technologies.map((tech, i) => (
              <span
                key={`${tech?.name}-${i}`}
                className="inline-flex items-center gap-1.5 text-[11.5px] dyn-muted"
              >
                <SavedMedia value={tech?.icon} label={tech?.name || "tech"} size={14} />
                {tech?.name}
              </span>
            ))}
          </div>
        ) : null}

        {tags.length ? (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag, i) => (
              <span key={`${tag}-${i}`} className="text-[11px] dyn-accent-text">
                #{tag}
              </span>
            ))}
          </div>
        ) : null}

        {links.length ? (
          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="project_click"
                data-analytics-label={`Project ${link.label} — ${project?.title || "untitled"}`}
                className="inline-flex items-center gap-1.5 border dyn-border px-2.5 py-1 text-[11.5px] dyn-secondary-text hover:dyn-soft"
                style={{ borderRadius: "calc(var(--radius) / 2)" }}
              >
                <link.icon size={12} /> {link.label}
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </Panel>
  );
}

function ProjectsBlock({ projects, heading, onOpenImage }) {
  const items = byOrder(projects);
  const [filter, setFilter] = useState("all");
  if (!items.length) return null;

  const categories = Array.from(
    new Set(items.map((p) => p?.category).filter(Boolean))
  );
  const visible =
    filter === "all" ? items : items.filter((p) => p?.category === filter);

  return (
    <Section id="projects" data-section="projects" title={heading}>
      {categories.length > 1 ? (
        <div className="mb-6 flex flex-wrap gap-2">
          {["all", ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`border px-3 py-1 text-[12px] transition-colors ${
                filter === cat
                  ? "dyn-primary-border dyn-primary-text"
                  : "dyn-border dyn-muted hover:dyn-text"
              }`}
              style={{ borderRadius: "calc(var(--radius) / 2)" }}
            >
              --{cat}
            </button>
          ))}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        {visible.map((project, i) => (
          <motion.div
            key={`${project?.slug || project?.id || "project"}-${i}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, ease }}
            className={project?.featured ? "sm:col-span-2" : ""}
          >
            <ProjectCard project={project} onOpenImage={onOpenImage} />
          </motion.div>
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
      <div className="space-y-4">
        {items.map((pub, i) => (
          <Panel key={`${pub?.title}-${i}`} className="flex gap-4 p-4">
            {pub?.thumbnail ? (
              <div
                className="relative hidden h-20 w-16 shrink-0 overflow-hidden border dyn-border sm:block"
                style={{ borderRadius: "calc(var(--radius) / 2)" }}
              >
                <SafeImage src={pub.thumbnail} alt={pub?.title || ""} fill className="object-cover" />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="text-[11px] dyn-muted">
                {[pub?.publisher, pub?.author, stamp(pub?.date)].filter(Boolean).join("  ·  ")}
              </p>
              <h3 className="mt-1 text-[15px] font-semibold">{pub?.title}</h3>
              {pub?.description ? (
                <p className="mt-1.5 text-[13px] dyn-muted">{pub.description}</p>
              ) : null}
              {pub?.url ? (
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-[12px] dyn-secondary-text hover:dyn-primary-text"
                >
                  <ExternalLink size={12} /> read
                </a>
              ) : null}
            </div>
          </Panel>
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
        {items.map((service, i) => (
          <Panel key={`${service?.title}-${i}`} className="flex h-full flex-col p-4">
            <div className="mb-3 flex items-center gap-2">
              {service?.icon ? (
                <SavedMedia value={service.icon} label={service?.title || "service"} size={18} />
              ) : (
                <span className="dyn-primary-text">▸</span>
              )}
              <h3 className="text-[15px] font-semibold">{service?.title}</h3>
            </div>

            {service?.description ? (
              <p className="text-[13px] leading-relaxed dyn-muted">{service.description}</p>
            ) : null}

            <div className="mt-4 space-y-1 border-t dyn-border pt-3 text-[12px]">
              {service?.price ? (
                <p>
                  <span className="dyn-muted">price: </span>
                  <span className="dyn-primary-text">
                    {service.price}
                    {service?.priceUnit ? (
                      <span className="dyn-muted"> /{service.priceUnit}</span>
                    ) : null}
                  </span>
                </p>
              ) : null}
              {service?.timeline ? (
                <p>
                  <span className="dyn-muted">timeline: </span>
                  <span className="dyn-secondary-text">{service.timeline}</span>
                </p>
              ) : null}
            </div>

            {service?.ctaUrl ? (
              <a
                href={service.ctaUrl}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="service_click"
                data-analytics-label={`Service — ${service?.title || "service"}`}
                className="mt-4 inline-flex items-center justify-center gap-1.5 border dyn-primary-border px-3 py-2 text-[12px] dyn-primary-text hover:dyn-primary-bg-soft"
                style={{ borderRadius: "calc(var(--radius) / 2)" }}
              >
                ./request <CornerDownLeft size={12} />
              </a>
            ) : null}
          </Panel>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* experience — git log                                                */
/* ------------------------------------------------------------------ */

function ExperienceBlock({ experience, heading }) {
  const items = byOrder(experience);
  if (!items.length) return null;

  return (
    <Section id="experience" data-section="experience" title={heading}>
      <div className="relative space-y-6 border-l dyn-border pl-5 sm:pl-7">
        {items.map((exp, i) => {
          const achievements = Array.isArray(exp?.achievements) ? exp.achievements : [];
          return (
            <div key={`${exp?.company}-${i}`} className="relative">
              <span
                className="absolute -left-[27px] top-2 h-2.5 w-2.5 rounded-full dyn-primary-bg sm:-left-[35px]"
                aria-hidden
              />
              <p className="text-[11.5px]">
                <span className="dyn-accent-text">commit {hashOf(`${exp?.company}${exp?.role}`)}</span>
                <span className="dyn-muted">
                  {"  "}
                  {rangeLabel(exp?.startDate, exp?.endDate, exp?.currentlyWorking)}
                </span>
              </p>

              <div className="mt-2 flex items-center gap-3">
                {exp?.logo ? (
                  <div
                    className="relative h-9 w-9 shrink-0 overflow-hidden border dyn-border"
                    style={{ borderRadius: "calc(var(--radius) / 2)" }}
                  >
                    <SafeImage
                      src={exp.logo}
                      alt={exp?.company || ""}
                      fill
                      className="object-contain"
                      fallback={<Lettermark value={exp?.company} size="h-9 w-9" />}
                    />
                  </div>
                ) : (
                  <Lettermark value={exp?.company} size="h-9 w-9" />
                )}
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold">{exp?.role}</h3>
                  <p className="text-[12.5px] dyn-secondary-text">
                    {[exp?.company, exp?.location, exp?.type].filter(Boolean).join("  ·  ")}
                  </p>
                </div>
              </div>

              {exp?.description ? (
                <p className="mt-3 text-[13.5px] leading-relaxed dyn-muted">{exp.description}</p>
              ) : null}

              {achievements.length ? (
                <ul className="mt-3 space-y-1.5">
                  {achievements.map((line, k) => (
                    <li key={k} className="flex gap-2 text-[13px] dyn-muted">
                      <span className="dyn-primary-text">+</span>
                      <span className="min-w-0">{line}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* education — tree                                                    */
/* ------------------------------------------------------------------ */

function EducationBlock({ education, heading }) {
  const items = byOrder(education);
  if (!items.length) return null;

  return (
    <Section id="education" data-section="education" title={heading}>
      <div className="space-y-4">
        {items.map((edu, i) => (
          <Panel key={`${edu?.institution}-${i}`} className="p-4">
            <div className="flex items-start gap-3">
              <span className="mt-1 text-[12px] dyn-muted" aria-hidden>
                {i === items.length - 1 ? "└──" : "├──"}
              </span>

              {edu?.logo ? (
                <div
                  className="relative h-10 w-10 shrink-0 overflow-hidden border dyn-border"
                  style={{ borderRadius: "calc(var(--radius) / 2)" }}
                >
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
                <h3 className="text-[15px] font-semibold">{edu?.institution}</h3>
                <p className="text-[12.5px] dyn-secondary-text">
                  {[edu?.degree, edu?.field].filter(Boolean).join(", ")}
                </p>
                <p className="mt-1 text-[11.5px] dyn-muted">
                  {[rangeLabel(edu?.startDate, edu?.endDate), edu?.location]
                    .filter(Boolean)
                    .join("  ·  ")}
                </p>
                {edu?.grade ? (
                  <p className="mt-1.5 text-[12px] dyn-accent-text">grade: {edu.grade}</p>
                ) : null}
                {edu?.description ? (
                  <p className="mt-2 text-[13px] dyn-muted">{edu.description}</p>
                ) : null}
              </div>
            </div>
          </Panel>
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
      <div className="grid gap-5 md:grid-cols-2">
        {certs.length ? (
          <Panel className="overflow-hidden">
            <div className="border-b dyn-border px-4 py-2.5 text-[12px] dyn-secondary-text">
              ./certifications
            </div>
            <ul className="divide-y dyn-divide">
              {certs.map((cert, i) => (
                <li key={`${cert?.title}-${i}`} className="flex items-start gap-3 px-4 py-3">
                  {cert?.logo ? (
                    <div
                      className="relative h-8 w-8 shrink-0 overflow-hidden border dyn-border"
                      style={{ borderRadius: "calc(var(--radius) / 2)" }}
                    >
                      <SafeImage
                        src={cert.logo}
                        alt={cert?.issuer || ""}
                        fill
                        className="object-contain"
                        fallback={<Lettermark value={cert?.issuer} size="h-8 w-8" />}
                      />
                    </div>
                  ) : (
                    <Lettermark value={cert?.issuer} size="h-8 w-8" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-semibold">{cert?.title}</p>
                    <p className="text-[11.5px] dyn-muted">
                      {[
                        cert?.issuer,
                        stamp(cert?.issueDate),
                        cert?.expiryDate ? `exp ${stamp(cert.expiryDate)}` : "",
                      ]
                        .filter(Boolean)
                        .join("  ·  ")}
                    </p>
                    {cert?.credentialUrl ? (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[11.5px] dyn-secondary-text hover:dyn-primary-text"
                      >
                        <ExternalLink size={11} /> verify
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        ) : null}

        {awards.length ? (
          <Panel className="overflow-hidden">
            <div className="border-b dyn-border px-4 py-2.5 text-[12px] dyn-secondary-text">
              ./achievements
            </div>
            <ul className="divide-y dyn-divide">
              {awards.map((award, i) => (
                <li key={`${award?.title}-${i}`} className="px-4 py-3">
                  <p className="text-[13.5px] font-semibold">
                    <span className="dyn-accent-text">★ </span>
                    {award?.title}
                  </p>
                  <p className="text-[11.5px] dyn-muted">
                    {[award?.organization, stamp(award?.date)].filter(Boolean).join("  ·  ")}
                  </p>
                  {award?.description ? (
                    <p className="mt-1 text-[13px] dyn-muted">{award.description}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </Panel>
        ) : null}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* testimonials                                                        */
/* ------------------------------------------------------------------ */

function TestimonialsBlock({ testimonials, heading }) {
  const items = byOrder(testimonials);
  if (!items.length) return null;

  return (
    <Section id="testimonials" data-section="testimonials" title={heading}>
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((t, i) => (
          <Panel key={`${t?.name}-${i}`} className="flex h-full flex-col p-4">
            <span className="text-[12px] dyn-muted">/*</span>
            {t?.message ? (
              <p className="my-2 flex-1 text-[13.5px] leading-relaxed dyn-text">{t.message}</p>
            ) : null}
            <span className="text-[12px] dyn-muted">*/</span>

            <div className="mt-4 flex items-center gap-3 border-t dyn-border pt-3">
              {t?.avatar ? (
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full">
                  <SafeImage
                    src={t.avatar}
                    alt={t?.name || ""}
                    fill
                    className="object-cover"
                    fallback={<Lettermark value={t?.name} size="h-9 w-9" />}
                  />
                </div>
              ) : (
                <Lettermark value={t?.name} size="h-9 w-9" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold">{t?.name}</p>
                <p className="truncate text-[11.5px] dyn-muted">
                  {[t?.role, t?.company].filter(Boolean).join(" @ ")}
                </p>
              </div>
              <StarRow rating={t?.rating} />
            </div>
          </Panel>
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
  const activeSocials = SOCIAL_ORDER.filter((key) => socialLinks?.[key]);

  const hasForm = contactForm?.isEnabled && (contactForm?.fields?.length || 0) > 0;
  const hasDirect =
    profile?.email ||
    profile?.phone ||
    profile?.location ||
    profile?.website ||
    activeSocials.length ||
    customLinks.length;

  if (!hasForm && !hasDirect) return null;

  return (
    <Section id="contact" data-section="contact" title={heading}>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-4">
          <Panel className="overflow-hidden">
            <WindowChrome title="contact.sh" enabled={merged.showWindowChrome} />
            <ul className="divide-y dyn-divide">
              {profile?.email ? (
                <li>
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex items-center gap-3 px-4 py-3 text-[13.5px] hover:dyn-soft"
                  >
                    <Mail size={15} className="dyn-primary-text" />
                    <span className="min-w-0 truncate">{profile.email}</span>
                  </a>
                </li>
              ) : null}
              {profile?.phone ? (
                <li>
                  <a
                    href={`tel:${profile.phone}`}
                    className="flex items-center gap-3 px-4 py-3 text-[13.5px] hover:dyn-soft"
                  >
                    <Phone size={15} className="dyn-primary-text" />
                    <span className="min-w-0 truncate">{profile.phone}</span>
                  </a>
                </li>
              ) : null}
              {profile?.website ? (
                <li>
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 px-4 py-3 text-[13.5px] hover:dyn-soft"
                  >
                    <Globe size={15} className="dyn-primary-text" />
                    <span className="min-w-0 truncate">{profile.website}</span>
                  </a>
                </li>
              ) : null}
              {profile?.location ? (
                <li className="flex items-center gap-3 px-4 py-3 text-[13.5px] dyn-muted">
                  <MapPin size={15} className="dyn-primary-text" />
                  <span className="min-w-0 truncate">{profile.location}</span>
                </li>
              ) : null}
            </ul>
          </Panel>

          {(activeSocials.length || customLinks.length) && (
            <div className="flex flex-wrap gap-2">
              {activeSocials.map((key) => (
                <a
                  key={key}
                  href={socialLinks[key]}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={SOCIAL_META[key].label}
                  title={SOCIAL_META[key].label}
                  className="flex h-9 w-9 items-center justify-center border dyn-border dyn-muted hover:dyn-primary-text"
                  style={{ borderRadius: "calc(var(--radius) / 2)" }}
                >
                  <SavedMedia value={SOCIAL_META[key].icon} label={SOCIAL_META[key].label} size={15} />
                </a>
              ))}
              {customLinks.map((link, i) => (
                <a
                  key={`${link?.url}-${i}`}
                  href={link?.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={link?.label || "Link"}
                  title={link?.label}
                  className="inline-flex h-9 items-center gap-2 border dyn-border px-3 text-[12px] dyn-muted hover:dyn-primary-text"
                  style={{ borderRadius: "calc(var(--radius) / 2)" }}
                >
                  <SavedMedia
                    value={link?.icon}
                    label={link?.label || "Link"}
                    size={14}
                    fallback={<ExternalLink size={14} />}
                  />
                  {link?.label}
                </a>
              ))}
            </div>
          )}
        </div>

        {hasForm ? (
          <Panel className="overflow-hidden">
            <WindowChrome title="message — new" enabled={merged.showWindowChrome} />
            <div className="p-4">
              <ContactFormRenderer portfolioId={portfolio?.id} contactForm={contactForm} />
            </div>
          </Panel>
        ) : null}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* chrome layers                                                       */
/* ------------------------------------------------------------------ */

function LineNumberGutter() {
  return (
    <div
      className="pointer-events-none fixed inset-y-0 left-0 z-[80] hidden w-12 select-none flex-col items-end gap-1 overflow-hidden border-r dyn-border dyn-bg pr-2 pt-16 text-[10px] dyn-muted lg:flex"
      aria-hidden
    >
      {Array.from({ length: 60 }).map((_, i) => (
        <span key={i} className="opacity-40">
          {String(i + 1).padStart(2, "0")}
        </span>
      ))}
    </div>
  );
}

function StatusBar({ profile, activeId, sectionCount }) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[95] flex h-7 items-center gap-3 border-t dyn-border dyn-card-bg px-3 text-[11px]"
      aria-hidden
    >
      <span className="dyn-primary-bg px-2 py-0.5 font-bold" style={{ color: "var(--bg)" }}>
        NORMAL
      </span>
      <span className="truncate dyn-secondary-text">
        {profile?.name ? `${profile.name.toLowerCase().replace(/\s+/g, "-")}.portfolio` : "portfolio"}
      </span>
      <span className="hidden truncate dyn-muted sm:inline">~/{activeId}</span>
      <span className="ml-auto hidden truncate dyn-muted md:inline">
        {profile?.availability || profile?.location || ""}
      </span>
      <span className="dyn-muted">utf-8</span>
      <span className="dyn-muted">
        {sectionCount ? `${sectionCount}L` : "0L"}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* view                                                                */
/* ------------------------------------------------------------------ */

export function TerminalTemplateView({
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

  const reducedMotion = usePrefersReducedMotion();
  const [lightbox, setLightbox] = useState(null);
  const [activeId, setActiveId] = useState("hero");

  const titles = portfolio?.sectionTitles || {};
  const heading = (id, fallback) => getSectionTitle(titles, id, fallback);

  const sectionsToRender = getOrderedLiveSections(
    portfolio?.sectionVisibility,
    portfolio?.sectionOrder
  );
  const visibleSections = sectionsToRender.filter((id) =>
    isSectionVisible(portfolio?.sectionVisibility, id)
  );

  const nav = resolveNavbar(
    portfolio?.navbar || {},
    portfolio,
    buildAutoNavLinks(portfolio)
  );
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

  // active section for the status bar / nav tabs
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll("[data-section]"));
    if (!nodes.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit?.target?.dataset?.section) setActiveId(hit.target.dataset.section);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.6] }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [visibleSections.join(",")]);

  const fontStack = `'${merged.fontFamily}', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
  const fontImport = String(merged.fontFamily || "").replace(/\s+/g, "+");

  const sectionMap = {
    hero: (
      <HeroBlock
        key="hero"
        portfolio={portfolio}
        merged={merged}
        sections={visibleSections}
        onNavigate={handleNav}
        reducedMotion={reducedMotion}
      />
    ),
    about: (
      <AboutBlock
        key="about"
        about={portfolio?.about}
        profile={portfolio?.profile}
        heading={heading("about", "About")}
      />
    ),
    skills: (
      <SkillsBlock
        key="skills"
        skills={portfolio?.skills}
        heading={heading("skills", "Stack")}
      />
    ),
    projects: (
      <ProjectsBlock
        key="projects"
        projects={portfolio?.projects}
        heading={heading("projects", "Projects")}
        onOpenImage={openImage}
      />
    ),
    publications: (
      <PublicationsBlock
        key="publications"
        publications={portfolio?.publications}
        heading={heading("publications", "Publications")}
      />
    ),
    services: (
      <ServicesBlock
        key="services"
        services={portfolio?.services}
        heading={heading("services", "Services")}
      />
    ),
    experience: (
      <ExperienceBlock
        key="experience"
        experience={portfolio?.experience}
        heading={heading("experience", "Experience")}
      />
    ),
    education: (
      <EducationBlock
        key="education"
        education={portfolio?.education}
        heading={heading("education", "Education")}
      />
    ),
    credentials: (
      <CredentialsBlock
        key="credentials"
        certifications={portfolio?.certifications}
        achievements={portfolio?.achievements}
        heading={heading("credentials", "Credentials")}
      />
    ),
    testimonials: (
      <TestimonialsBlock
        key="testimonials"
        testimonials={portfolio?.testimonials}
        heading={heading("testimonials", "Testimonials")}
      />
    ),
    contact: (
      <ContactBlock
        key="contact"
        portfolio={portfolio}
        heading={heading("contact", "Contact")}
        merged={merged}
      />
    ),
  };

  const year = new Date().getFullYear();

  return (
    <div
      className={`term-root relative min-h-screen ${isDarkMode ? "dark" : ""} ${
        previewViewport === "mobile" ? "mx-auto max-w-[400px] overflow-x-hidden" : ""
      }`}
      style={{
        background: "var(--bg)",
        color: "var(--text)",
        fontFamily: "var(--font-mono)",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=${fontImport}:wght@400;700&display=swap');

        .term-root{
          --primary:${merged.primaryColor};
          --secondary:${merged.secondaryColor};
          --accent:${merged.accentColor};
          --bg:${merged.backgroundColor};
          --text:${merged.textColor};
          --text-muted:${merged.textSecondaryColor};
          --card-bg:${merged.cardBackgroundColor};
          --card-border:${merged.cardBorderColor};
          --radius:${merged.borderRadius};
          --font-mono:${fontStack};
          --soft-surface:color-mix(in srgb, var(--card-bg) 70%, var(--bg));
        }

        .dyn-bg{background-color:var(--bg)!important}
        .dyn-card-bg{background-color:var(--card-bg)!important}
        .dyn-soft{background-color:var(--soft-surface)!important}
        .dyn-text{color:var(--text)!important}
        .dyn-muted{color:var(--text-muted)!important}
        .dyn-primary-text{color:var(--primary)!important}
        .dyn-secondary-text{color:var(--secondary)!important}
        .dyn-accent-text{color:var(--accent)!important}
        .dyn-primary-bg{background-color:var(--primary)!important}
        .dyn-primary-bg-soft{background-color:color-mix(in srgb, var(--primary) 14%, transparent)!important}
        .dyn-border{border-color:var(--card-border)!important}
        .dyn-primary-border{border-color:var(--primary)!important}
        .dyn-primary-border-l{border-left-color:var(--primary)!important}
        .dyn-divide > * + *{border-top:1px solid var(--card-border)}

        /* hover variants — these are custom classes, so Tailwind can't build hover: for them */
        .hover\\:dyn-text:hover{color:var(--text)!important}
        .hover\\:dyn-soft:hover{background-color:var(--soft-surface)!important}
        .hover\\:dyn-primary-text:hover{color:var(--primary)!important}
        .hover\\:dyn-primary-bg-soft:hover{background-color:color-mix(in srgb, var(--primary) 14%, transparent)!important}

        .term-grid{
          background-image:
            linear-gradient(color-mix(in srgb, var(--card-border) 70%, transparent) 1px, transparent 1px),
            linear-gradient(90deg, color-mix(in srgb, var(--card-border) 70%, transparent) 1px, transparent 1px);
          background-size:44px 44px;
          mask-image:radial-gradient(ellipse at 50% 0%, #000 20%, transparent 78%);
          -webkit-mask-image:radial-gradient(ellipse at 50% 0%, #000 20%, transparent 78%);
        }

        .term-caret{
          display:inline-block;width:.55em;height:1em;margin-left:.12em;
          background:var(--primary);vertical-align:-.12em;
          animation:term-blink 1s steps(2,start) infinite;
        }
        @keyframes term-blink{50%{opacity:0}}
        .term-pulse{animation:term-pulse 1.8s ease-in-out infinite}
        @keyframes term-pulse{0%,100%{opacity:1}50%{opacity:.25}}

        .term-scan{
          background:repeating-linear-gradient(
            to bottom,
            color-mix(in srgb, var(--primary) 9%, transparent) 0px,
            color-mix(in srgb, var(--primary) 9%, transparent) 1px,
            transparent 1px,
            transparent 4px
          );
          mix-blend-mode:screen;opacity:.5;
        }
        .term-portrait{filter:saturate(.8) contrast(1.05)}

        /* contact form re-skin — the shared renderer ships slate/violet */
        #contact form input,
        #contact form textarea,
        #contact form select{
          background-color:var(--soft-surface)!important;
          border-color:var(--card-border)!important;
          color:var(--text)!important;
          border-radius:calc(var(--radius) / 2)!important;
          font-family:var(--font-mono)!important;
        }
        #contact form input::placeholder,
        #contact form textarea::placeholder{color:var(--text-muted)!important;opacity:.75}
        #contact form input:focus,
        #contact form textarea:focus,
        #contact form select:focus{
          border-color:var(--primary)!important;
          outline:none!important;
          box-shadow:0 0 0 3px color-mix(in srgb, var(--primary) 20%, transparent)!important;
        }
        #contact form label{color:var(--text)!important;font-family:var(--font-mono)!important}
        #contact form button[type="submit"]{
          background-color:var(--primary)!important;
          color:var(--bg)!important;
          border-radius:calc(var(--radius) / 2)!important;
          font-family:var(--font-mono)!important;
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
          .term-root *{animation:none!important;transition:none!important}
        }
      `}</style>

      {merged.showGridPattern ? (
        <div className="term-grid pointer-events-none fixed inset-0 z-0" aria-hidden />
      ) : null}

      {merged.showLineNumbers ? <LineNumberGutter /> : null}

      <div
        className={`relative z-10 ${merged.showLineNumbers ? "lg:pl-12" : ""} ${
          merged.showStatusBar ? "pb-7" : ""
        }`}
      >
        <NavBar
          portfolio={portfolio}
          nav={nav}
          logoUrl={logoUrl}
          activeId={activeId}
          onNavigate={handleNav}
        />

        <main>{visibleSections.map((id) => sectionMap[id] || null)}</main>

        <footer className="border-t dyn-border px-5 py-6 text-center text-[11.5px] dyn-muted">
          <span className="dyn-primary-text">$</span> echo &quot;© {year}{" "}
          {portfolio?.profile?.name || ""}&quot; — exit 0
        </footer>
      </div>

      {merged.showStatusBar ? (
        <StatusBar
          profile={portfolio?.profile}
          activeId={activeId}
          sectionCount={visibleSections.length}
        />
      ) : null}

      <AnimatePresence>
        {lightbox && (
          <Lightbox
            images={lightbox.images}
            index={lightbox.index}
            title={lightbox.title}
            onClose={() => setLightbox(null)}
            onPrev={() =>
              setLightbox((s) => ({
                ...s,
                index: (s.index - 1 + s.images.length) % s.images.length,
              }))
            }
            onNext={() =>
              setLightbox((s) => ({ ...s, index: (s.index + 1) % s.images.length }))
            }
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default TerminalTemplateView;
