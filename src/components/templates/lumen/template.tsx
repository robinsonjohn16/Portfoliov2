// @ts-nocheck
"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useInView,
  useReducedMotion,
  animate,
} from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  Mail,
  Phone,
  MapPin,
  Globe,
  Star,
  Quote,
  Download,
  Play,
  Code2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
  Sparkles,
  Clock,
  Images,
} from "lucide-react";
import ContactFormRenderer from "@/components/ui/ContactFormRenderer";
import { SavedMedia } from "@/components/ui/SavedMedia";
import {
  TEMPLATE_DEFAULT_CUSTOMIZATION,
  TEMPLATE_CUSTOMIZATION_FIELDS,
  TEMPLATE_COLOR_PRESETS,
} from "./manifest";
import {
  isSectionVisible,
  getOrderedLiveSections,
  getSectionTitle,
} from "@/lib/portfolio-sections";
import { buildAutoNavLinks, resolveNavbar } from "@/lib/navbar";
import {
  resolvePortfolioLogo,
  getPortfolioBrandAssets,
} from "@/lib/portfolio-brand-assets";

export {
  TEMPLATE_DEFAULT_CUSTOMIZATION,
  TEMPLATE_CUSTOMIZATION_FIELDS,
  TEMPLATE_COLOR_PRESETS,
};

export function getLumenAssets(portfolio: any) {
  return getPortfolioBrandAssets(portfolio);
}

/** three.js stays out of the server bundle and off the critical path. */
const LumenScene = dynamic(() => import("./Scene.client"), { ssr: false });

/* ══════════════════════════════════════════════════════════════
   CONSTANTS & TINY HELPERS
   ══════════════════════════════════════════════════════════════ */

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

const EASE = [0.22, 1, 0.36, 1];

const byOrder = (list) =>
  Array.isArray(list) ? [...list].sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0)) : [];

const yearOf = (d) => (d ? String(d).split("-")[0] : "");

const rangeOf = (start, end, current) => {
  const a = yearOf(start);
  const b = current ? "Present" : yearOf(end);
  if (a && b) return `${a} — ${b}`;
  return a || b || "";
};

const initialsOf = (name) =>
  String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "—";

const hostOf = (url) => String(url || "").replace(/^https?:\/\//i, "").replace(/\/$/, "");

/** Cover + gallery as one de-duplicated list — the dashboard accepts 6 images past the cover. */
function galleryOf(p) {
  const list = [p?.thumbnail, ...(Array.isArray(p?.images) ? p.images : [])];
  return Array.from(new Set(list.filter(Boolean)));
}

/* ══════════════════════════════════════════════════════════════
   PRIMITIVES
   ══════════════════════════════════════════════════════════════ */

function SafeImage({ src, alt = "", fallback = null, className = "", ...props }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      fallback ?? (
        <div className="absolute inset-0 flex items-center justify-center lm-soft" aria-hidden>
          <Sparkles size={18} className="lm-muted opacity-40" />
        </div>
      )
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
      unoptimized
      {...props}
    />
  );
}

/** Square lettermark used wherever a logo/avatar can be missing. */
function Lettermark({ name, className = "" }) {
  return (
    <div
      className={`absolute inset-0 flex items-center justify-center lm-soft lm-display text-sm tracking-widest lm-muted ${className}`}
      aria-hidden
    >
      {initialsOf(name)}
    </div>
  );
}

function Reveal({ children, delay = 0, y = 24, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Counts up to a number once it scrolls into view. Falls back to the plain value. */
function CountUp({ value, suffix = "", className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(0, Number(value) || 0, {
      duration: 1.4,
      ease: EASE,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, reduced]);

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  );
}

/** Infinite ticker. The duplicate run is aria-hidden so it is not read twice. */
function Marquee({ items, speed = 38 }) {
  if (!items || items.length === 0) return null;
  const run = (hidden) => (
    <ul className="lm-marquee-run" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={item + i} className="lm-marquee-item">
          <span className="lm-marquee-star" aria-hidden>
            ✳
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="lm-marquee" style={{ "--lm-marquee-speed": `${speed}s` }}>
      {run(false)}
      {run(true)}
    </div>
  );
}

/** Words brighten as the block crosses the viewport — reads as a scroll-scrubbed reveal. */
function ScrollHighlight({ text, className = "" }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.45"],
  });
  const words = String(text || "").split(" ");

  if (reduced) return <span className={className}>{text}</span>;

  return (
    <span ref={ref} className={className}>
      {words.map((word, i) => (
        <HighlightWord
          key={word + i}
          progress={scrollYProgress}
          range={[i / words.length, (i + 1) / words.length]}
        >
          {word}
        </HighlightWord>
      ))}
    </span>
  );
}

function HighlightWord({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {children}
      <span> </span>
    </motion.span>
  );
}

/**
 * Pointer-tracked highlight + subtle 3D tilt.
 * Writes CSS vars instead of re-rendering, and no-ops for coarse pointers
 * and reduced-motion users.
 */
function Spotlight({ children, className = "", tilt = 6, as: Tag = "div", ...rest }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  const onMove = (e) => {
    const el = ref.current;
    if (!el || reduced) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    el.style.setProperty("--rx", `${(0.5 - py) * tilt}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * tilt}deg`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <Tag
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`lm-spotlight ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Editorial section header: 01 / KICKER  +  oversized display heading. */
function SectionHead({ index, heading, lead, align = "left", aside = null }) {
  return (
    <div
      className={`mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end ${
        align === "center" ? "text-center md:flex-col md:items-center" : "md:justify-between"
      }`}
    >
      <div className={align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"}>
        {index ? (
          <div
            className={`lm-kicker mb-5 flex items-center gap-3 ${
              align === "center" ? "justify-center" : ""
            }`}
          >
            <span className="lm-primary-text">{index}</span>
            <span className="lm-rule h-px w-10" />
            <span>{heading}</span>
          </div>
        ) : null}
        <h2 className="lm-display lm-text overflow-hidden text-[clamp(2.25rem,6vw,4.25rem)]">
          <motion.span
            className="inline-block"
            initial={{ y: "105%", rotate: 2 }}
            whileInView={{ y: 0, rotate: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.85, ease: EASE }}
          >
            {heading}
          </motion.span>
        </h2>
        {lead ? (
          <p className="lm-muted mt-5 text-base leading-relaxed md:text-lg">{lead}</p>
        ) : null}
      </div>
      {aside}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   PROJECT LIGHTBOX — image gallery + full case metadata
   ══════════════════════════════════════════════════════════════ */

function ProjectLightbox({ project, images, index, onClose, onIndex }) {
  const count = images.length;
  const next = useCallback(() => onIndex((index + 1) % Math.max(count, 1)), [index, count, onIndex]);
  const prev = useCallback(
    () => onIndex((index - 1 + Math.max(count, 1)) % Math.max(count, 1)),
    [index, count, onIndex]
  );

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose, next, prev]);

  if (!project) return null;
  const src = images[index];
  const meta = [
    project.client && { label: "Client", value: project.client },
    project.role && { label: "Role", value: project.role },
    rangeOf(project.startDate, project.endDate) && {
      label: "Year",
      value: rangeOf(project.startDate, project.endDate),
    },
    project.category && { label: "Discipline", value: project.category },
  ].filter(Boolean);

  const links = [
    project.liveUrl && { href: project.liveUrl, label: "Visit live", icon: ArrowUpRight },
    project.githubUrl && { href: project.githubUrl, label: "Source", icon: Code2 },
    project.videoUrl && { href: project.videoUrl, label: "Watch", icon: Play },
    project.externalUrl && { href: project.externalUrl, label: "Read more", icon: ExternalLink },
  ].filter(Boolean);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={project.title || "Project"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="lm-overlay fixed inset-0 z-[100] flex flex-col lg:flex-row"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="lm-icon-btn absolute right-4 top-4 z-20"
      >
        <X size={18} />
      </button>

      {/* Stage */}
      <div
        className="relative flex h-[46vh] w-full items-center justify-center p-4 sm:p-8 lg:h-full lg:w-[62%]"
        onClick={(e) => e.stopPropagation()}
      >
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="lm-icon-btn absolute left-3 top-1/2 z-20 -translate-y-1/2 md:left-6"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="lm-icon-btn absolute right-3 top-1/2 z-20 -translate-y-1/2 md:right-6"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={src || index}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="relative h-full w-full"
          >
            <SafeImage src={src} alt={project.title || "Project image"} fill className="object-contain" />
          </motion.div>
        </AnimatePresence>

        {count > 1 && (
          <div className="absolute bottom-4 left-1/2 z-20 flex max-w-[80%] -translate-x-1/2 gap-2 overflow-x-auto">
            {images.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => onIndex(i)}
                aria-label={`Image ${i + 1}`}
                aria-current={i === index}
                className={`relative h-12 w-16 shrink-0 overflow-hidden lm-radius transition ${
                  i === index ? "lm-ring-primary opacity-100" : "opacity-45 hover:opacity-80"
                }`}
              >
                <SafeImage src={img} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Meta panel */}
      <div
        className="lm-panel flex h-full w-full flex-1 flex-col overflow-y-auto p-6 sm:p-10 lg:w-[38%]"
        onClick={(e) => e.stopPropagation()}
      >
        {project.category ? <p className="lm-kicker mb-4">{project.category}</p> : null}
        <h3 className="lm-display lm-text text-[clamp(1.75rem,3.4vw,2.75rem)]">{project.title}</h3>

        {project.description ? (
          <p className="lm-muted mt-6 text-[15px] leading-relaxed">{project.description}</p>
        ) : null}

        {meta.length > 0 && (
          <dl className="lm-hair-t mt-8 grid grid-cols-2 gap-x-6 gap-y-5 pt-8">
            {meta.map((m) => (
              <div key={m.label}>
                <dt className="lm-kicker mb-1.5">{m.label}</dt>
                <dd className="lm-text text-sm">{m.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {project.caseStudy ? (
          <div className="lm-hair-t mt-8 pt-8">
            <p className="lm-kicker mb-3">Case study</p>
            <p className="lm-muted text-sm leading-relaxed">{project.caseStudy}</p>
          </div>
        ) : null}

        {Array.isArray(project.technologies) && project.technologies.length > 0 && (
          <div className="lm-hair-t mt-8 pt-8">
            <p className="lm-kicker mb-4">Built with</p>
            <div className="flex flex-wrap gap-2.5">
              {project.technologies.map((tech, i) => (
                <span key={(tech?.name || "tech") + i} className="lm-chip">
                  <SavedMedia value={tech?.icon} label={tech?.name} size={14} />
                  {tech?.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {Array.isArray(project.tags) && project.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {project.tags.map((tag, i) => (
              <span key={tag + i} className="lm-tag">
                {tag}
              </span>
            ))}
          </div>
        )}

        {links.length > 0 && (
          <div className="lm-hair-t mt-auto flex flex-wrap gap-3 pt-8">
            {links.map(({ href, label, icon: I }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="project_click"
                data-analytics-label={`${project.title || "Project"} — ${label}`}
                className="lm-btn-ghost"
              >
                {label}
                <I size={14} />
              </a>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════════
   HERO
   ══════════════════════════════════════════════════════════════ */

function HeroBlock({ profile, projects, about, scrollToSection, merged }) {
  if (!profile) return null;

  const heroImage = profile.avatar || byOrder(projects)?.[0]?.thumbnail || null;
  const name = profile.name || "";
  const words = name ? name.split(" ") : [];

  const stats = [
    about?.yearsOfExperience
      ? { count: about.yearsOfExperience, suffix: "+", label: "Years" }
      : null,
    Array.isArray(projects) && projects.length
      ? { count: projects.length, suffix: "", label: "Projects" }
      : null,
    profile.location ? { value: profile.location, label: "Based in" } : null,
  ].filter(Boolean);

  return (
    <section
      id="hero"
      data-section="hero"
      className="relative flex min-h-[92svh] w-full flex-col justify-end overflow-hidden pt-28"
    >
      {heroImage ? (
        <div className="absolute inset-0 z-0">
          <motion.div
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.4, ease: EASE }}
            className="absolute inset-0"
          >
            <SafeImage src={heroImage} alt={name || "Portrait"} fill priority className="object-cover" />
          </motion.div>
          <div className="lm-hero-scrim absolute inset-0" aria-hidden />
        </div>
      ) : (
        <div className="lm-hero-glow absolute inset-0 z-0" aria-hidden />
      )}

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8 md:pb-24">
        {profile.availability ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="lm-pill mb-8"
          >
            <span className="lm-dot" aria-hidden />
            {profile.availability}
          </motion.div>
        ) : null}

        {name ? (
          <h1 className="lm-display lm-text text-[clamp(2.75rem,10vw,8rem)]">
            {words.map((word, i) => (
              <span key={word + i} className="inline-block overflow-hidden align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease: EASE }}
                >
                  {word}
                  {i < words.length - 1 ? " " : ""}
                </motion.span>
              </span>
            ))}
          </h1>
        ) : null}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
        >
          {profile.headline ? (
            <p className="lm-kicker mt-7 flex flex-wrap items-center gap-3">
              <span className="lm-rule h-px w-10" />
              {profile.headline}
            </p>
          ) : null}

          {profile.tagline ? (
            <p className="lm-muted mt-6 max-w-2xl text-lg leading-relaxed md:text-2xl md:leading-snug">
              {profile.tagline}
            </p>
          ) : null}

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              data-analytics-event="contact_click"
              data-analytics-label="Hero — Get in touch"
              className="lm-btn-primary"
            >
              Get in touch
              <ArrowRight size={16} />
            </button>
            {Array.isArray(projects) && projects.length > 0 && (
              <button
                type="button"
                onClick={() => scrollToSection("projects")}
                className="lm-btn-ghost"
              >
                View work
                <ArrowUpRight size={15} />
              </button>
            )}
            {profile.resumeUrl && profile.resumeUrl !== "#" ? (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="resume_download"
                data-analytics-label="Hero — Download CV"
                className="lm-btn-ghost"
              >
                <Download size={15} />
                Download CV
              </a>
            ) : null}
          </div>

          {(profile.location || profile.website || Array.isArray(profile.languages)) && (
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              {profile.location ? (
                <span className="lm-meta">
                  <MapPin size={14} />
                  {profile.location}
                </span>
              ) : null}
              {profile.website ? (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noreferrer"
                  className="lm-meta hover:lm-primary-text"
                >
                  <Globe size={14} />
                  {hostOf(profile.website)}
                </a>
              ) : null}
              {Array.isArray(profile.languages) && profile.languages.length > 0
                ? profile.languages.map((lang, i) => (
                    <span key={(lang?.name || "lang") + i} className="lm-meta">
                      {lang?.name}
                      {lang?.level ? <span className="opacity-60">· {lang.level}</span> : null}
                    </span>
                  ))
                : null}
            </div>
          )}
        </motion.div>
      </div>

      {stats.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="lm-hair-t relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8"
        >
          <dl className="grid grid-cols-2 gap-6 py-7 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="lm-kicker mb-1.5">{s.label}</dt>
                <dd className="lm-display lm-text text-lg md:text-2xl">
                  {s.count != null ? (
                    <CountUp value={s.count} suffix={s.suffix} />
                  ) : (
                    s.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>
      )}
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   ABOUT
   ══════════════════════════════════════════════════════════════ */

function AboutBlock({ about, profile, merged, heading, index }) {
  if (!about) return null;
  const image = about.aboutImage || profile?.avatar || null;
  const paragraphs = String(about.description || "")
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);
  const highlights = Array.isArray(about.highlights) ? about.highlights : [];

  const hasContent =
    about.summary || paragraphs.length > 0 || image || highlights.length > 0 || about.yearsOfExperience;
  if (!hasContent) return null;

  return (
    <section id="about" data-section="about" className="lm-section">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <SectionHead index={index} heading={heading} />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {image ? (
            <Reveal className="lg:col-span-5">
              <div className="lm-frame relative aspect-[4/5] w-full overflow-hidden">
                <SafeImage
                  src={image}
                  alt={profile?.name ? `${profile.name} portrait` : "About"}
                  fill
                  className="object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
                />
              </div>
              {about.yearsOfExperience ? (
                <div className="lm-stat-card mt-[-3.25rem] ml-6 w-fit">
                  <span className="lm-display lm-primary-text text-4xl">
                    {about.yearsOfExperience}+
                  </span>
                  <span className="lm-kicker mt-1 block">Years of experience</span>
                </div>
              ) : null}
            </Reveal>
          ) : null}

          <div className={image ? "lg:col-span-7" : "lg:col-span-12 max-w-3xl"}>
            {about.summary ? (
              <Reveal>
                <blockquote className="lm-display lm-text relative pl-8 text-[clamp(1.35rem,2.6vw,2rem)] leading-snug">
                  <Quote
                    size={22}
                    className="lm-primary-text absolute left-0 top-1.5"
                    aria-hidden
                  />
                  <ScrollHighlight text={about.summary} />
                </blockquote>
              </Reveal>
            ) : null}

            {paragraphs.length > 0 && (
              <Reveal delay={0.08}>
                <div
                  className={`lm-muted space-y-5 text-[15px] leading-[1.85] md:text-base ${
                    about.summary ? "lm-hair-t mt-9 pt-9" : ""
                  }`}
                >
                  {paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </Reveal>
            )}

            {!image && about.yearsOfExperience ? (
              <Reveal delay={0.1}>
                <div className="lm-stat-card mt-9 w-fit">
                  <span className="lm-display lm-primary-text text-4xl">
                    {about.yearsOfExperience}+
                  </span>
                  <span className="lm-kicker mt-1 block">Years of experience</span>
                </div>
              </Reveal>
            ) : null}

            {highlights.length > 0 && (
              <Reveal delay={0.12}>
                <ul className="lm-hair-t mt-10 grid grid-cols-1 gap-px pt-10 sm:grid-cols-2">
                  {highlights.map((h, i) => (
                    <li key={(h?.text || "highlight") + i} className="flex items-center gap-3.5 py-3">
                      <span className="lm-icon-badge">
                        <SavedMedia
                          value={h?.icon}
                          label={h?.text}
                          size={16}
                          fallback={<Sparkles size={14} />}
                        />
                      </span>
                      <span className="lm-text text-sm leading-snug">{h?.text}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SKILLS
   ══════════════════════════════════════════════════════════════ */

function SkillsBlock({ skills, merged, heading, index }) {
  if (!Array.isArray(skills) || skills.length === 0) return null;
  const sorted = byOrder(skills);

  const grouped = sorted.reduce((acc, skill) => {
    const cat = skill?.category?.trim() || "General";
    (acc[cat] = acc[cat] || []).push(skill);
    return acc;
  }, {});
  const groups = Object.entries(grouped);

  return (
    <section id="skills" data-section="skills" className="lm-section">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <SectionHead index={index} heading={heading} />

        <div className="grid grid-cols-1 gap-x-12 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {groups.map(([category, items], gi) => (
            <Reveal key={category} delay={gi * 0.05}>
              <div className="lm-hair-t pt-6">
                <div className="mb-7 flex items-baseline justify-between gap-4">
                  <h3 className="lm-kicker lm-primary-text">{category}</h3>
                  <span className="lm-kicker opacity-50">
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>

                <ul className="space-y-5">
                  {items.map((skill, i) => {
                    const numeric =
                      typeof skill?.level === "number" && Number.isFinite(skill.level);
                    const pct = numeric ? Math.min(100, Math.max(0, skill.level)) : 0;
                    return (
                      <li key={(skill?.name || "skill") + i}>
                        <div className="flex items-center justify-between gap-4">
                          <span className="lm-text flex min-w-0 items-center gap-3 text-sm">
                            <span className="lm-icon-badge">
                              <SavedMedia
                                value={skill?.icon}
                                label={skill?.name}
                                size={15}
                                fallback={
                                  <span className="text-[10px] tracking-wider">
                                    {initialsOf(skill?.name)}
                                  </span>
                                }
                              />
                            </span>
                            <span className="truncate">{skill?.name}</span>
                          </span>
                          {numeric ? (
                            <span className="lm-kicker shrink-0">{pct}%</span>
                          ) : skill?.level ? (
                            <span className="lm-kicker shrink-0">{skill.level}</span>
                          ) : null}
                        </div>
                        {numeric ? (
                          <div className="lm-track mt-2.5">
                            <motion.span
                              className="lm-track-fill"
                              initial={{ width: 0 }}
                              whileInView={{ width: `${pct}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 1, ease: EASE, delay: 0.1 }}
                            />
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   PROJECTS
   ══════════════════════════════════════════════════════════════ */

function ProjectCard({ project, featured, onOpen }) {
  const images = galleryOf(project);
  const cover = images[0];
  const extras = images.slice(1);
  const shown = extras.slice(0, 4);
  const rest = extras.length - shown.length;
  const year = rangeOf(project.startDate, project.endDate);

  return (
    <Spotlight
      as={motion.article}
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.55, ease: EASE }}
      className={`lm-card lm-tilt group flex flex-col ${featured ? "lg:col-span-2" : ""}`}
    >
      <button
        type="button"
        onClick={() => onOpen(0)}
        aria-label={`Open ${project.title || "project"}`}
        data-analytics-event="project_click"
        data-analytics-label={`Project — ${project.title || "Untitled"}`}
        className={`lm-cover relative w-full overflow-hidden ${
          featured ? "aspect-[16/10]" : "aspect-[4/3]"
        }`}
      >
        <SafeImage
          src={cover}
          alt={project.title || "Project cover"}
          fill
          className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.05]"
        />
        <span className="lm-cover-veil pointer-events-none absolute inset-0" aria-hidden />

        <span className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
          {project.featured ? (
            <span className="lm-badge">
              <Star size={11} className="lm-accent-text fill-current" />
              Featured
            </span>
          ) : null}
          {project.category ? <span className="lm-badge">{project.category}</span> : null}
        </span>

        {images.length > 1 ? (
          <span className="lm-badge pointer-events-none absolute right-4 top-4">
            <Images size={11} />
            {images.length}
          </span>
        ) : null}

        {project.mediaType === "video" ? (
          <span className="lm-play pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <Play size={18} className="ml-0.5 fill-current" />
          </span>
        ) : null}

        <span className="lm-open pointer-events-none absolute bottom-4 right-4">
          <ArrowUpRight size={16} />
        </span>
      </button>

      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="lm-display lm-text text-xl leading-tight md:text-2xl">{project.title}</h3>
          {year ? <span className="lm-kicker shrink-0 pt-1.5">{year}</span> : null}
        </div>

        {(project.client || project.role) && (
          <p className="lm-kicker mb-4">
            {[project.client, project.role].filter(Boolean).join(" · ")}
          </p>
        )}

        {project.description ? (
          <p className="lm-muted line-clamp-3 text-sm leading-relaxed">{project.description}</p>
        ) : null}

        {shown.length > 0 && (
          <div className="mt-5 flex items-center gap-2">
            {shown.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => onOpen(i + 1)}
                aria-label={`${project.title || "Project"} image ${i + 2}`}
                data-analytics-event="project_click"
                data-analytics-label={`Gallery — ${project.title || "Untitled"}`}
                className="lm-thumb relative h-14 w-20 overflow-hidden"
              >
                <SafeImage src={img} alt="" fill className="object-cover" />
              </button>
            ))}
            {rest > 0 ? (
              <button
                type="button"
                onClick={() => onOpen(shown.length + 1)}
                aria-label={`View ${rest} more images`}
                className="lm-thumb lm-more flex h-14 w-14 items-center justify-center"
              >
                +{rest}
              </button>
            ) : null}
          </div>
        )}

        {Array.isArray(project.technologies) && project.technologies.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {project.technologies.map((tech, i) => (
              <span key={(tech?.name || "t") + i} className="lm-chip">
                <SavedMedia value={tech?.icon} label={tech?.name} size={13} />
                {tech?.name}
              </span>
            ))}
          </div>
        )}

        {Array.isArray(project.tags) && project.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {project.tags.map((tag, i) => (
              <span key={tag + i} className="lm-tag">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="lm-hair-t mt-auto flex flex-wrap items-center gap-4 pt-5">
          <button type="button" onClick={() => onOpen(0)} className="lm-link">
            View project
            <ArrowRight size={14} />
          </button>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              data-analytics-event="project_click"
              data-analytics-label={`Live — ${project.title || "Untitled"}`}
              className="lm-link"
            >
              Live
              <ArrowUpRight size={13} />
            </a>
          ) : null}
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              data-analytics-event="project_click"
              data-analytics-label={`Code — ${project.title || "Untitled"}`}
              className="lm-link"
            >
              Code
              <Code2 size={13} />
            </a>
          ) : null}
        </div>
      </div>
    </Spotlight>
  );
}

/**
 * Sticky-stack card. Each card pins a little lower than the previous one and
 * scales down as the next one rides over it.
 */
function StackCard({ project, order, onOpen }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.25", "end 0.15"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const opacity = useTransform(scrollYProgress, [0, 0.7, 1], [1, 1, 0.4]);

  const images = galleryOf(project);
  const cover = images[0];
  const year = rangeOf(project.startDate, project.endDate);

  return (
    <div
      ref={ref}
      className="lm-stack-item"
      style={{ top: `calc(6.5rem + ${order * 1.15}rem)`, zIndex: order + 1 }}
    >
      <motion.article
        style={reduced ? undefined : { scale, opacity }}
        className="lm-card lm-stack-card group grid grid-cols-1 lg:grid-cols-2"
      >
        <button
          type="button"
          onClick={() => onOpen(0)}
          aria-label={`Open ${project.title || "project"}`}
          data-analytics-event="project_click"
          data-analytics-label={`Project — ${project.title || "Untitled"}`}
          className="lm-cover relative aspect-[16/11] w-full overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[24rem]"
        >
          <SafeImage
            src={cover}
            alt={project.title || "Project cover"}
            fill
            className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
          />
          <span className="lm-cover-veil pointer-events-none absolute inset-0" aria-hidden />
          <span className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
            {project.featured ? (
              <span className="lm-badge">
                <Star size={11} className="lm-accent-text fill-current" />
                Featured
              </span>
            ) : null}
            {images.length > 1 ? (
              <span className="lm-badge">
                <Images size={11} />
                {images.length}
              </span>
            ) : null}
          </span>
          {project.mediaType === "video" ? (
            <span className="lm-play pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <Play size={18} className="ml-0.5 fill-current" />
            </span>
          ) : null}
        </button>

        <div className="flex flex-col p-7 md:p-10">
          <div className="lm-kicker mb-5 flex items-center justify-between gap-4">
            <span className="lm-primary-text">
              {String(order + 1).padStart(2, "0")}
              {project.category ? ` — ${project.category}` : ""}
            </span>
            {year ? <span>{year}</span> : null}
          </div>

          <h3 className="lm-display lm-text text-[clamp(1.6rem,3vw,2.6rem)] leading-tight">
            {project.title}
          </h3>

          {(project.client || project.role) && (
            <p className="lm-kicker mt-3">
              {[project.client, project.role].filter(Boolean).join(" · ")}
            </p>
          )}

          {project.description ? (
            <p className="lm-muted mt-5 text-sm leading-relaxed md:text-base">
              {project.description}
            </p>
          ) : null}

          {images.length > 1 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {images.slice(1, 5).map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => onOpen(i + 1)}
                  aria-label={`${project.title || "Project"} image ${i + 2}`}
                  data-analytics-event="project_click"
                  data-analytics-label={`Gallery — ${project.title || "Untitled"}`}
                  className="lm-thumb relative h-16 w-24 overflow-hidden"
                >
                  <SafeImage src={img} alt="" fill className="object-cover" />
                </button>
              ))}
              {images.length > 5 ? (
                <button
                  type="button"
                  onClick={() => onOpen(5)}
                  aria-label={`View ${images.length - 5} more images`}
                  className="lm-thumb lm-more flex h-16 w-16 items-center justify-center"
                >
                  +{images.length - 5}
                </button>
              ) : null}
            </div>
          )}

          {Array.isArray(project.technologies) && project.technologies.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {project.technologies.map((tech, i) => (
                <span key={(tech?.name || "t") + i} className="lm-chip">
                  <SavedMedia value={tech?.icon} label={tech?.name} size={13} />
                  {tech?.name}
                </span>
              ))}
            </div>
          )}

          {Array.isArray(project.tags) && project.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {project.tags.map((tag, i) => (
                <span key={tag + i} className="lm-tag">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="lm-hair-t mt-auto flex flex-wrap items-center gap-5 pt-6">
            <button type="button" onClick={() => onOpen(0)} className="lm-link">
              View project
              <ArrowRight size={14} />
            </button>
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="project_click"
                data-analytics-label={`Live — ${project.title || "Untitled"}`}
                className="lm-link"
              >
                Live
                <ArrowUpRight size={13} />
              </a>
            ) : null}
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="project_click"
                data-analytics-label={`Code — ${project.title || "Untitled"}`}
                className="lm-link"
              >
                Code
                <Code2 size={13} />
              </a>
            ) : null}
          </div>
        </div>
      </motion.article>
    </div>
  );
}

function ProjectsBlock({ projects, merged, heading, index }) {
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(null); // { project, imageIndex }

  const sorted = useMemo(() => byOrder(projects), [projects]);
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(sorted.map((p) => p?.category).filter(Boolean)))],
    [sorted]
  );

  if (!Array.isArray(projects) || projects.length === 0) return null;

  const stacked = merged.projectsLayout === "Stacked";
  const filtered = filter === "All" ? sorted : sorted.filter((p) => p?.category === filter);
  const countOf = (cat) =>
    cat === "All" ? sorted.length : sorted.filter((p) => p?.category === cat).length;

  return (
    <section id="projects" data-section="projects" className="lm-section">
      <div className="mx-auto w-full max-w-[92rem] px-5 sm:px-8">
        <SectionHead
          index={index}
          heading={heading}
          aside={
            categories.length > 2 ? (
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={filter === cat}
                    onClick={() => setFilter(cat)}
                    className={filter === cat ? "lm-filter lm-filter-on" : "lm-filter"}
                  >
                    {cat}
                    <span className="opacity-50">{countOf(cat)}</span>
                  </button>
                ))}
              </div>
            ) : null
          }
        />

        {stacked ? (
          <div className="lm-stack">
            {filtered.map((project, i) => (
              <StackCard
                key={project?.slug || project?.id || `${project?.title || "project"}-${i}`}
                project={project}
                order={i}
                onOpen={(imageIndex) => setOpen({ project, imageIndex })}
              />
            ))}
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            <AnimatePresence mode="popLayout">
              {filtered.map((project, i) => (
                <ProjectCard
                  key={project?.slug || project?.id || `${project?.title || "project"}-${i}`}
                  project={project}
                  featured={Boolean(project?.featured)}
                  onOpen={(imageIndex) => setOpen({ project, imageIndex })}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {open ? (
          <ProjectLightbox
            project={open.project}
            images={galleryOf(open.project)}
            index={Math.min(open.imageIndex, Math.max(galleryOf(open.project).length - 1, 0))}
            onIndex={(i) => setOpen((s) => ({ ...s, imageIndex: i }))}
            onClose={() => setOpen(null)}
          />
        ) : null}
      </AnimatePresence>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   PUBLICATIONS
   ══════════════════════════════════════════════════════════════ */

function PublicationsBlock({ publications, merged, heading, index }) {
  if (!Array.isArray(publications) || publications.length === 0) return null;
  const sorted = byOrder(publications);

  return (
    <section id="publications" data-section="publications" className="lm-section">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <SectionHead index={index} heading={heading} />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {sorted.map((pub, i) => {
            const Wrapper = pub?.url ? "a" : "div";
            return (
              <Reveal key={(pub?.title || "pub") + i} delay={i * 0.05}>
                <Wrapper
                  {...(pub?.url
                    ? { href: pub.url, target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="lm-card group flex h-full flex-col overflow-hidden"
                >
                  {pub?.thumbnail ? (
                    <div className="relative aspect-[16/9] w-full overflow-hidden">
                      <SafeImage
                        src={pub.thumbnail}
                        alt={pub.title || "Publication"}
                        fill
                        className="object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="lm-kicker mb-4 flex items-center justify-between gap-3">
                      <span className="lm-primary-text truncate">{pub?.publisher}</span>
                      {pub?.date ? <span className="shrink-0">{yearOf(pub.date)}</span> : null}
                    </div>
                    <h3 className="lm-display lm-text mb-2 text-xl leading-snug">{pub?.title}</h3>
                    {pub?.author ? (
                      <p className="lm-muted mb-3 text-xs uppercase tracking-[0.18em]">
                        {pub.author}
                      </p>
                    ) : null}
                    {pub?.description ? (
                      <p className="lm-muted line-clamp-3 text-sm leading-relaxed">
                        {pub.description}
                      </p>
                    ) : null}
                    {pub?.url ? (
                      <span className="lm-link lm-hair-t mt-auto pt-5">
                        Read article
                        <ArrowUpRight size={14} />
                      </span>
                    ) : null}
                  </div>
                </Wrapper>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SERVICES
   ══════════════════════════════════════════════════════════════ */

function ServicesBlock({ services, merged, heading, index }) {
  if (!Array.isArray(services) || services.length === 0) return null;
  const sorted = byOrder(services).filter((s) => !s?.hidden);
  if (sorted.length === 0) return null;

  return (
    <section id="services" data-section="services" className="lm-section">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <SectionHead index={index} heading={heading} />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {sorted.map((service, i) => (
            <Reveal key={(service?.title || "service") + i} delay={i * 0.06}>
              <Spotlight className="lm-card lm-tilt flex h-full flex-col p-8" tilt={4}>
                <span className="lm-icon-badge lm-icon-badge-lg mb-6">
                  <SavedMedia
                    value={service?.icon}
                    label={service?.title}
                    size={22}
                    fallback={<Sparkles size={20} />}
                  />
                </span>

                <h3 className="lm-display lm-text mb-3 text-2xl leading-tight">{service?.title}</h3>
                {service?.description ? (
                  <p className="lm-muted text-sm leading-relaxed">{service.description}</p>
                ) : null}

                {service?.timeline ? (
                  <p className="lm-meta mt-5">
                    <Clock size={13} />
                    {service.timeline}
                  </p>
                ) : null}

                <div className="lm-hair-t mt-auto pt-6">
                  {service?.price ? (
                    <p className="mb-5 flex items-baseline gap-2">
                      <span className="lm-display lm-text text-3xl">{service.price}</span>
                      {service?.priceUnit && !String(service.price).includes("/") ? (
                        <span className="lm-kicker">/ {service.priceUnit}</span>
                      ) : null}
                    </p>
                  ) : null}

                  {service?.ctaUrl ? (
                    <a
                      href={service.ctaUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-analytics-event="service_click"
                      data-analytics-label={`Service — ${service?.title || "Package"}`}
                      className="lm-btn-primary w-full justify-center"
                    >
                      Get started
                      <ArrowRight size={15} />
                    </a>
                  ) : null}
                </div>
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   EXPERIENCE
   ══════════════════════════════════════════════════════════════ */

function ExperienceBlock({ experience, merged, heading, index }) {
  if (!Array.isArray(experience) || experience.length === 0) return null;
  const sorted = byOrder(experience);

  return (
    <section id="experience" data-section="experience" className="lm-section">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <SectionHead index={index} heading={heading} />

        <ol className="lm-timeline">
          {sorted.map((exp, i) => (
            <li key={(exp?.company || "exp") + i} className="lm-timeline-item">
              <Reveal delay={i * 0.04}>
                <span className="lm-timeline-dot" aria-hidden />

                <div className="flex flex-wrap items-center gap-3">
                  <span className="lm-kicker lm-primary-text">
                    {rangeOf(exp?.startDate, exp?.endDate, exp?.currentlyWorking)}
                  </span>
                  {exp?.type ? <span className="lm-tag">{exp.type}</span> : null}
                </div>

                <div className="mt-4 flex items-start gap-4">
                  <div className="lm-logo relative h-11 w-11 shrink-0 overflow-hidden">
                    <SafeImage
                      src={exp?.logo}
                      alt=""
                      fill
                      className="object-contain p-1.5"
                      fallback={<Lettermark name={exp?.company} />}
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="lm-display lm-text text-xl leading-tight md:text-2xl">
                      {exp?.role}
                    </h3>
                    <p className="lm-muted mt-1 text-sm">
                      {exp?.company}
                      {exp?.location ? <span className="opacity-60"> · {exp.location}</span> : null}
                    </p>
                  </div>
                </div>

                {exp?.description ? (
                  <p className="lm-muted mt-5 text-sm leading-relaxed">{exp.description}</p>
                ) : null}

                {Array.isArray(exp?.achievements) && exp.achievements.length > 0 && (
                  <ul className="mt-5 space-y-2.5">
                    {exp.achievements.map((ach, k) => (
                      <li key={k} className="lm-muted flex gap-3 text-sm leading-relaxed">
                        <span className="lm-primary-text mt-1.5 shrink-0 text-[8px]">◆</span>
                        <span>{ach}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   EDUCATION
   ══════════════════════════════════════════════════════════════ */

function EducationBlock({ education, merged, heading, index }) {
  if (!Array.isArray(education) || education.length === 0) return null;
  const sorted = byOrder(education);

  return (
    <section id="education" data-section="education" className="lm-section">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <SectionHead index={index} heading={heading} />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-7">
          {sorted.map((edu, i) => (
            <Reveal key={(edu?.institution || "edu") + i} delay={i * 0.05}>
              <div className="lm-card flex h-full flex-col p-7">
                <div className="mb-5 flex items-start justify-between gap-4">
                  <span className="lm-kicker lm-primary-text">
                    {rangeOf(edu?.startDate, edu?.endDate)}
                  </span>
                  <div className="lm-logo relative h-11 w-11 shrink-0 overflow-hidden">
                    <SafeImage
                      src={edu?.logo}
                      alt=""
                      fill
                      className="object-contain p-1.5"
                      fallback={<Lettermark name={edu?.institution} />}
                    />
                  </div>
                </div>

                <h3 className="lm-display lm-text text-xl leading-snug md:text-2xl">
                  {edu?.degree}
                  {edu?.field ? <span className="lm-muted"> — {edu.field}</span> : null}
                </h3>

                <p className="lm-muted mt-2 text-sm">
                  {edu?.institution}
                  {edu?.location ? <span className="opacity-60"> · {edu.location}</span> : null}
                </p>

                {edu?.grade ? <span className="lm-tag mt-4 w-fit">{edu.grade}</span> : null}

                {edu?.description ? (
                  <p className="lm-muted lm-hair-t mt-5 pt-5 text-sm leading-relaxed">
                    {edu.description}
                  </p>
                ) : null}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   CREDENTIALS  (certifications + achievements)
   ══════════════════════════════════════════════════════════════ */

function CredentialsBlock({ certifications, achievements, merged, heading, index }) {
  const certs = byOrder(certifications);
  const awards = byOrder(achievements);
  if (certs.length === 0 && awards.length === 0) return null;

  return (
    <section id="credentials" data-section="credentials" className="lm-section">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <SectionHead index={index} heading={heading} />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          {certs.length > 0 && (
            <div>
              <h3 className="lm-kicker lm-hair-b mb-7 flex items-center gap-2.5 pb-4">
                <BadgeCheck size={14} className="lm-primary-text" />
                Certifications
              </h3>
              <div className="space-y-4">
                {certs.map((cert, i) => (
                  <Reveal key={(cert?.title || "cert") + i} delay={i * 0.04}>
                    <div className="lm-card flex items-start gap-4 p-5">
                      <div className="lm-logo relative h-12 w-12 shrink-0 overflow-hidden">
                        <SafeImage
                          src={cert?.logo}
                          alt=""
                          fill
                          className="object-contain p-2"
                          fallback={<Lettermark name={cert?.issuer || cert?.title} />}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="lm-text text-base font-medium leading-snug">{cert?.title}</h4>
                        {cert?.issuer ? (
                          <p className="lm-muted mt-1 text-sm">{cert.issuer}</p>
                        ) : null}
                        <p className="lm-kicker mt-2.5">
                          {yearOf(cert?.issueDate)}
                          {cert?.expiryDate ? ` — ${yearOf(cert.expiryDate)}` : ""}
                        </p>
                      </div>
                      {cert?.credentialUrl ? (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Verify ${cert?.title || "credential"}`}
                          className="lm-link shrink-0"
                        >
                          Verify
                          <ArrowUpRight size={13} />
                        </a>
                      ) : null}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {awards.length > 0 && (
            <div>
              <h3 className="lm-kicker lm-hair-b mb-7 flex items-center gap-2.5 pb-4">
                <Sparkles size={14} className="lm-primary-text" />
                Achievements
              </h3>
              <div className="space-y-4">
                {awards.map((ach, i) => (
                  <Reveal key={(ach?.title || "ach") + i} delay={i * 0.04}>
                    <div className="lm-card p-5">
                      {ach?.date ? <p className="lm-kicker mb-3">{yearOf(ach.date)}</p> : null}
                      <h4 className="lm-text text-base font-medium leading-snug">{ach?.title}</h4>
                      {ach?.organization ? (
                        <p className="lm-muted mt-1 text-sm">{ach.organization}</p>
                      ) : null}
                      {ach?.description ? (
                        <p className="lm-muted mt-3 text-sm leading-relaxed">{ach.description}</p>
                      ) : null}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   TESTIMONIALS
   ══════════════════════════════════════════════════════════════ */

function TestimonialsBlock({ testimonials, merged, heading, index }) {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);

  const sorted = useMemo(() => byOrder(testimonials), [testimonials]);
  const count = sorted.length;

  const go = useCallback(
    (dir) => {
      setDirection(dir);
      setActive((i) => (i + dir + count) % count);
    },
    [count]
  );

  if (count === 0) return null;
  const t = sorted[Math.min(active, count - 1)];

  return (
    <section id="testimonials" data-section="testimonials" className="lm-section">
      <div className="mx-auto w-full max-w-4xl px-5 text-center sm:px-8">
        <SectionHead index={index} heading={heading} align="center" />

        <div
          className="relative min-h-[19rem]"
          role="group"
          aria-roledescription="carousel"
          aria-label={heading}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          tabIndex={0}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.figure
              key={active}
              custom={direction}
              initial={{ opacity: 0, x: direction >= 0 ? 48 : -48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction >= 0 ? -48 : 48 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="flex flex-col items-center"
            >
              {t?.rating ? (
                <div
                  className="mb-7 flex gap-1.5"
                  aria-label={`Rated ${t.rating} out of 5`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={15}
                      className={i < t.rating ? "lm-accent-text fill-current" : "lm-muted opacity-25"}
                      aria-hidden
                    />
                  ))}
                </div>
              ) : null}

              <blockquote className="lm-display lm-text text-[clamp(1.35rem,3.4vw,2.35rem)] leading-snug">
                “{t?.message}”
              </blockquote>

              <figcaption className="mt-9 flex flex-col items-center gap-4">
                <div className="lm-avatar relative h-14 w-14 overflow-hidden">
                  <SafeImage
                    src={t?.avatar}
                    alt=""
                    fill
                    className="object-cover"
                    fallback={<Lettermark name={t?.name} />}
                  />
                </div>
                <div>
                  <p className="lm-text text-sm font-medium tracking-wide">{t?.name}</p>
                  {(t?.role || t?.company) && (
                    <p className="lm-kicker mt-1.5">
                      {[t?.role, t?.company].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        {count > 1 && (
          <div className="mt-10 flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous testimonial"
              className="lm-icon-btn"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-2">
              {sorted.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setDirection(i > active ? 1 : -1);
                    setActive(i);
                  }}
                  aria-label={`Testimonial ${i + 1}`}
                  aria-current={i === active}
                  className={i === active ? "lm-dot-nav lm-dot-nav-on" : "lm-dot-nav"}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next testimonial"
              className="lm-icon-btn"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   CONTACT
   ══════════════════════════════════════════════════════════════ */

function ContactBlock({ profile, socialLinks, contactForm, portfolioId, merged, heading, index }) {
  const year = new Date().getFullYear();
  const hasForm = contactForm?.isEnabled && contactForm?.fields?.length > 0;
  if (!profile && !hasForm) return null;

  const channels = [
    profile?.email && {
      href: `mailto:${profile.email}`,
      icon: Mail,
      label: "Email",
      value: profile.email,
    },
    profile?.phone && {
      href: `tel:${String(profile.phone).replace(/\s+/g, "")}`,
      icon: Phone,
      label: "Phone",
      value: profile.phone,
    },
    profile?.website && {
      href: profile.website,
      icon: Globe,
      label: "Website",
      value: hostOf(profile.website),
      external: true,
    },
    profile?.location && { icon: MapPin, label: "Location", value: profile.location },
  ].filter(Boolean);

  const socialKeys = Object.keys(SOCIAL_META).filter((k) => socialLinks?.[k]);
  const customLinks = Array.isArray(socialLinks?.customLinks) ? socialLinks.customLinks : [];

  return (
    <section id="contact" data-section="contact" className="lm-section lm-section-last">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <div className="text-center">
          <p className="lm-kicker mb-6 flex items-center justify-center gap-3">
            <span className="lm-primary-text">{index}</span>
            <span className="lm-rule h-px w-10" />
            <span>{heading}</span>
          </p>
          <h2 className="lm-display lm-text text-[clamp(2.5rem,8vw,6rem)]">{heading}</h2>
          {profile?.availability ? (
            <div className="mt-8 flex justify-center">
              <span className="lm-pill">
                <span className="lm-dot" aria-hidden />
                {profile.availability}
              </span>
            </div>
          ) : null}
        </div>

        {channels.length > 0 && (
          <div className="mt-14 grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-4">
            {channels.map(({ href, icon: I, label, value, external }) => {
              const inner = (
                <>
                  <span className="lm-icon-badge mb-4">
                    <I size={16} />
                  </span>
                  <span className="lm-kicker">{label}</span>
                  <span className="lm-text mt-1.5 break-words text-sm">{value}</span>
                </>
              );
              return href ? (
                <a
                  key={label}
                  href={href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="lm-contact-tile"
                >
                  {inner}
                </a>
              ) : (
                <div key={label} className="lm-contact-tile">
                  {inner}
                </div>
              );
            })}
          </div>
        )}

        {(socialKeys.length > 0 || customLinks.length > 0) && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-2.5">
            {socialKeys.map((key) => (
              <a
                key={key}
                href={socialLinks[key]}
                target="_blank"
                rel="noreferrer"
                aria-label={SOCIAL_META[key].label}
                title={SOCIAL_META[key].label}
                className="lm-social"
              >
                <SavedMedia value={SOCIAL_META[key].icon} label={SOCIAL_META[key].label} size={15} />
              </a>
            ))}
            {customLinks.map((link, i) => (
              <a
                key={(link?.label || "link") + i}
                href={link?.url}
                target="_blank"
                rel="noreferrer"
                aria-label={link?.label || "Link"}
                title={link?.label || "Link"}
                className="lm-social lm-social-wide"
              >
                <SavedMedia
                  value={link?.icon}
                  label={link?.label}
                  size={15}
                  fallback={<ExternalLink size={14} />}
                />
                {link?.label}
              </a>
            ))}
          </div>
        )}

        {hasForm ? (
          <div className="lm-form-shell mx-auto mt-16 max-w-2xl text-left">
            <ContactFormRenderer portfolioId={portfolioId} contactForm={contactForm} />
          </div>
        ) : null}

        <p className="lm-kicker lm-hair-t mt-20 pt-8 text-center opacity-70">
          © {year} {profile?.name || "Portfolio"}
        </p>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   ROOT VIEW
   ══════════════════════════════════════════════════════════════ */

export function LumenTemplateView({
  portfolio,
  customization = {},
  isDarkMode = true,
  previewViewport = null,
}) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState("hero");
  const [logoFailed, setLogoFailed] = useState(false);
  const rootRef = useRef(null);
  const lenisRef = useRef(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });

  const logoUrl = resolvePortfolioLogo(portfolio);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        setScrolled(window.scrollY > 64);
        const sections = document.querySelectorAll("[data-section]");
        let current = "";
        sections.forEach((el) => {
          if (el.getBoundingClientRect().top <= 140) current = el.getAttribute("data-section");
        });
        if (current) setActiveId(current);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  // Lenis inertial scrolling. Skipped inside the editor iframe (it drives its own
  // scroll) and for reduced-motion users. Loaded lazily so it never blocks paint.
  useEffect(() => {
    if (previewViewport || reduced) return;
    let lenis = null;
    let frame = 0;
    let cancelled = false;

    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, touchMultiplier: 1.6 });
      lenisRef.current = lenis;
      const loop = (time) => {
        lenis.raf(time);
        frame = window.requestAnimationFrame(loop);
      };
      frame = window.requestAnimationFrame(loop);
    });

    return () => {
      cancelled = true;
      if (frame) window.cancelAnimationFrame(frame);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [previewViewport, reduced]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -88 });
      else el.scrollIntoView({ behavior: "smooth" });
    }
    setMenuOpen(false);
  };

  const nav = resolveNavbar(portfolio?.navbar || {}, portfolio, buildAutoNavLinks(portfolio));

  const handleNav = (item) => {
    const href = String(item?.href || "").trim();
    if (href.startsWith("#")) return scrollToSection(href.slice(1));
    if (item?.openInNewTab || /^https?:\/\//i.test(href))
      window.open(href, "_blank", "noopener,noreferrer");
    else if (href) window.location.href = href;
    setMenuOpen(false);
  };

  const sectionsToRender = getOrderedLiveSections(
    portfolio?.sectionVisibility,
    portfolio?.sectionOrder
  );
  const visibleIds = sectionsToRender.filter((id) =>
    isSectionVisible(portfolio?.sectionVisibility, id)
  );
  const numbered = visibleIds.filter((id) => id !== "hero");
  const num = (id) => {
    const i = numbered.indexOf(id);
    return i < 0 ? "" : String(i + 1).padStart(2, "0");
  };

  const titles = portfolio?.sectionTitles || {};
  const heading = (id, fallback) => getSectionTitle(titles, id, fallback);

  const familyOf = (name, fallback) =>
    name === "Playfair Display"
      ? "'Playfair Display',Georgia,serif"
      : name === "Instrument Serif"
        ? "'Instrument Serif',Georgia,serif"
        : name === "Space Grotesk"
          ? "'Space Grotesk',sans-serif"
          : name === "Outfit"
            ? "'Outfit',sans-serif"
            : name === "DM Sans"
              ? "'DM Sans',sans-serif"
              : name === "JetBrains Mono"
                ? "'JetBrains Mono',ui-monospace,monospace"
                : fallback;

  const bodyFont = familyOf(merged.fontFamily, "'Inter',system-ui,sans-serif");
  const displayFont = familyOf(merged.displayFontFamily, bodyFont);

  const scrim = Math.min(1, Math.max(0, Number(merged.heroOverlayStrength) || 0));
  const scene = String(merged.sceneMode || "Off");
  const showGrain = scene !== "Off";
  const show3D = !reduced && ["Particles", "Aurora", "Ribbons"].includes(scene);

  // Ticker copy is drawn from what the portfolio already says it does.
  const tickerItems = useMemo(() => {
    const categories = (portfolio?.projects || []).map((p) => p?.category);
    const serviceTitles = (portfolio?.services || [])
      .filter((s) => !s?.hidden)
      .map((s) => s?.title);
    const skillNames = (portfolio?.skills || []).map((s) => s?.name);
    return Array.from(
      new Set([...categories, ...serviceTitles, ...skillNames].filter(Boolean))
    ).slice(0, 14);
  }, [portfolio?.projects, portfolio?.services, portfolio?.skills]);

  const sectionMap = {
    hero: (
      <HeroBlock
        key="hero"
        profile={portfolio?.profile}
        projects={portfolio?.projects}
        about={portfolio?.about}
        scrollToSection={scrollToSection}
        merged={merged}
      />
    ),
    about: (
      <AboutBlock
        key="about"
        about={portfolio?.about}
        profile={portfolio?.profile}
        merged={merged}
        index={num("about")}
        heading={heading("about", "About")}
      />
    ),
    skills: (
      <SkillsBlock
        key="skills"
        skills={portfolio?.skills}
        merged={merged}
        index={num("skills")}
        heading={heading("skills", "Capabilities")}
      />
    ),
    projects: (
      <ProjectsBlock
        key="projects"
        projects={portfolio?.projects}
        merged={merged}
        index={num("projects")}
        heading={heading("projects", "Selected Work")}
      />
    ),
    publications: (
      <PublicationsBlock
        key="publications"
        publications={portfolio?.publications}
        merged={merged}
        index={num("publications")}
        heading={heading("publications", "Writing")}
      />
    ),
    services: (
      <ServicesBlock
        key="services"
        services={portfolio?.services}
        merged={merged}
        index={num("services")}
        heading={heading("services", "Services")}
      />
    ),
    experience: (
      <ExperienceBlock
        key="experience"
        experience={portfolio?.experience}
        merged={merged}
        index={num("experience")}
        heading={heading("experience", "Experience")}
      />
    ),
    education: (
      <EducationBlock
        key="education"
        education={portfolio?.education}
        merged={merged}
        index={num("education")}
        heading={heading("education", "Education")}
      />
    ),
    credentials: (
      <CredentialsBlock
        key="credentials"
        certifications={portfolio?.certifications}
        achievements={portfolio?.achievements}
        merged={merged}
        index={num("credentials")}
        heading={heading("credentials", "Credentials")}
      />
    ),
    testimonials: (
      <TestimonialsBlock
        key="testimonials"
        testimonials={portfolio?.testimonials}
        merged={merged}
        index={num("testimonials")}
        heading={heading("testimonials", "Kind Words")}
      />
    ),
    contact: (
      <ContactBlock
        key="contact"
        profile={portfolio?.profile}
        socialLinks={portfolio?.socialLinks}
        contactForm={portfolio?.contactForm}
        portfolioId={portfolio?.id}
        merged={merged}
        index={num("contact")}
        heading={heading("contact", "Let's work together")}
      />
    ),
  };

  // `overflow-x: clip` rather than `hidden` — hidden makes this element a scroll
  // container, which silently kills every `position: sticky` inside it.
  const clamp = previewViewport === "mobile" ? "max-w-[400px] mx-auto" : "";

  return (
    <div
      ref={rootRef}
      data-dark={isDarkMode ? "true" : "false"}
      className={`lumen-root relative min-h-screen w-full antialiased ${clamp}`}
      style={{ fontFamily: bodyFont, backgroundColor: merged.backgroundColor, color: merged.textColor }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Inter:wght@300;400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&family=Outfit:wght@200;300;400;500&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Space+Grotesk:wght@300;400;500&display=swap');

        .lumen-root{
          --primary:${merged.primaryColor};
          --secondary:${merged.secondaryColor};
          --accent:${merged.accentColor};
          --bg:${merged.backgroundColor};
          --text:${merged.textColor};
          --text-muted:${merged.textSecondaryColor};
          --card-bg:${merged.cardBackgroundColor};
          --card-border:${merged.cardBorderColor};
          --soft-surface:${merged.softSurfaceColor};
          --on-primary:${merged.onPrimaryColor};
          --radius:${merged.borderRadius};
          --display:${displayFont};
          --scrim:${scrim};
        }

        /* clip, not hidden — overflow:hidden makes this a scroll container and breaks sticky. */
        .lumen-root{overflow-x:clip}
        .lumen-root ::selection{background:var(--primary);color:var(--on-primary)}
        .lumen-root :focus-visible{outline:2px solid var(--primary);outline-offset:3px;border-radius:2px}
        .lumen-root h1,.lumen-root h2,.lumen-root h3,.lumen-root h4{font-family:var(--display)}

        /* ── type ─────────────────────────────────────────── */
        .lm-display{font-family:var(--display);font-weight:500;letter-spacing:-0.025em;line-height:1.02}
        .lm-kicker{font-size:.6875rem;letter-spacing:.26em;text-transform:uppercase;color:var(--text-muted);font-family:${bodyFont};font-weight:500}
        .lm-text{color:var(--text)!important}
        .lm-muted{color:var(--text-muted)!important}
        .lm-primary-text{color:var(--primary)!important}
        .lm-secondary-text{color:var(--secondary)!important}
        .lm-accent-text{color:var(--accent)!important}
        .lm-soft{background-color:var(--soft-surface)!important}
        .lm-radius{border-radius:var(--radius)}

        /* ── structure ────────────────────────────────────── */
        .lm-section{position:relative;z-index:1;padding:clamp(4.5rem,9vw,8rem) 0;border-top:1px solid var(--card-border)}
        .lm-section-last{border-bottom:0}
        .lm-rule{background:color-mix(in srgb,var(--text-muted) 55%,transparent);display:inline-block}
        .lm-hair-t{border-top:1px solid var(--card-border)}
        .lm-hair-b{border-bottom:1px solid var(--card-border)}

        /* ── surfaces ─────────────────────────────────────── */
        .lm-card{
          background:var(--card-bg);
          border:1px solid var(--card-border);
          border-radius:var(--radius);
          overflow:hidden;
          transition:border-color .4s ease, transform .4s cubic-bezier(.22,1,.36,1), box-shadow .4s ease;
        }
        .lm-card:hover{
          border-color:color-mix(in srgb,var(--primary) 45%,var(--card-border));
          transform:translateY(-4px);
          box-shadow:0 24px 48px -32px color-mix(in srgb,var(--primary) 60%,transparent);
        }
        .lm-frame{border:1px solid var(--card-border);border-radius:var(--radius);background:var(--soft-surface)}
        .lm-panel{background:var(--bg);border-left:1px solid var(--card-border)}
        .lm-stat-card{
          background:var(--card-bg);border:1px solid var(--card-border);border-radius:var(--radius);
          padding:1.25rem 1.5rem;backdrop-filter:blur(10px);
        }

        /* ── controls ─────────────────────────────────────── */
        .lm-btn-primary{
          display:inline-flex;align-items:center;gap:.55rem;padding:.8rem 1.5rem;
          background:var(--primary);color:var(--on-primary);border-radius:var(--radius);
          font-size:.75rem;letter-spacing:.16em;text-transform:uppercase;font-weight:600;
          transition:filter .3s ease, transform .3s ease;
        }
        .lm-btn-primary:hover{filter:brightness(1.12);transform:translateY(-2px)}
        .lm-btn-ghost{
          display:inline-flex;align-items:center;gap:.55rem;padding:.8rem 1.4rem;
          border:1px solid var(--card-border);color:var(--text);border-radius:var(--radius);
          font-size:.75rem;letter-spacing:.16em;text-transform:uppercase;font-weight:500;
          background:color-mix(in srgb,var(--card-bg) 70%,transparent);
          backdrop-filter:blur(8px);
          transition:border-color .3s ease,color .3s ease,transform .3s ease;
        }
        .lm-btn-ghost:hover{border-color:var(--primary);color:var(--primary);transform:translateY(-2px)}
        .lm-icon-btn{
          display:inline-flex;align-items:center;justify-content:center;height:2.75rem;width:2.75rem;
          border:1px solid var(--card-border);border-radius:9999px;color:var(--text);
          background:color-mix(in srgb,var(--card-bg) 80%,transparent);backdrop-filter:blur(8px);
          transition:background .3s ease,color .3s ease,border-color .3s ease;
        }
        .lm-icon-btn:hover{background:var(--primary);color:var(--on-primary);border-color:var(--primary)}
        .lm-link{
          display:inline-flex;align-items:center;gap:.4rem;font-size:.6875rem;letter-spacing:.18em;
          text-transform:uppercase;color:var(--text);font-weight:500;transition:color .25s ease,gap .25s ease;
        }
        .lm-link:hover{color:var(--primary);gap:.6rem}
        .lm-filter{
          display:inline-flex;align-items:center;gap:.5rem;padding:.5rem 1rem;border-radius:9999px;
          border:1px solid var(--card-border);color:var(--text-muted);
          font-size:.6875rem;letter-spacing:.16em;text-transform:uppercase;
          transition:all .3s ease;
        }
        .lm-filter:hover{color:var(--text);border-color:color-mix(in srgb,var(--primary) 55%,var(--card-border))}
        .lm-filter-on{background:var(--primary);color:var(--on-primary);border-color:var(--primary)}
        .lm-dot-nav{height:.4rem;width:.4rem;border-radius:9999px;background:color-mix(in srgb,var(--text-muted) 45%,transparent);transition:all .3s ease}
        .lm-dot-nav:hover{background:var(--text-muted)}
        .lm-dot-nav-on{width:1.6rem;background:var(--primary)}

        /* ── chips, tags, badges ──────────────────────────── */
        .lm-chip{
          display:inline-flex;align-items:center;gap:.45rem;padding:.35rem .7rem;border-radius:9999px;
          background:var(--soft-surface);color:var(--text);font-size:.72rem;letter-spacing:.02em;
          border:1px solid var(--card-border);
        }
        .lm-tag{
          display:inline-flex;align-items:center;padding:.3rem .65rem;border-radius:2px;
          border:1px solid var(--card-border);color:var(--text-muted);
          font-size:.625rem;letter-spacing:.18em;text-transform:uppercase;
        }
        .lm-badge{
          display:inline-flex;align-items:center;gap:.35rem;padding:.3rem .6rem;border-radius:9999px;
          background:color-mix(in srgb,var(--bg) 72%,transparent);color:var(--text);
          border:1px solid color-mix(in srgb,var(--text) 18%,transparent);
          backdrop-filter:blur(10px);
          font-size:.625rem;letter-spacing:.18em;text-transform:uppercase;
        }
        .lm-pill{
          display:inline-flex;align-items:center;gap:.55rem;padding:.45rem .95rem;border-radius:9999px;
          background:color-mix(in srgb,var(--bg) 65%,transparent);color:var(--text);
          border:1px solid color-mix(in srgb,var(--text) 18%,transparent);backdrop-filter:blur(10px);
          font-size:.6875rem;letter-spacing:.2em;text-transform:uppercase;width:fit-content;
        }
        .lm-dot{height:.45rem;width:.45rem;border-radius:9999px;background:var(--primary);box-shadow:0 0 0 0 var(--primary);animation:lm-pulse 2.4s infinite}
        @keyframes lm-pulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--primary) 60%,transparent)}70%{box-shadow:0 0 0 .5rem transparent}100%{box-shadow:0 0 0 0 transparent}}
        .lm-meta{display:inline-flex;align-items:center;gap:.5rem;color:var(--text-muted);font-size:.75rem;letter-spacing:.1em;text-transform:uppercase}
        .lm-icon-badge{
          display:inline-flex;align-items:center;justify-content:center;height:2rem;width:2rem;flex:none;
          border-radius:calc(var(--radius) + 2px);background:var(--soft-surface);
          border:1px solid var(--card-border);color:var(--primary);
        }
        .lm-icon-badge-lg{height:3.25rem;width:3.25rem;border-radius:9999px}

        /* ── media ────────────────────────────────────────── */
        .lm-cover{background:var(--soft-surface);display:block;border-radius:0}
        .lm-cover-veil{background:linear-gradient(to top,color-mix(in srgb,var(--bg) 80%,transparent),transparent 55%);opacity:.85;transition:opacity .5s ease}
        .lm-card:hover .lm-cover-veil{opacity:.35}
        .lm-open{
          display:inline-flex;align-items:center;justify-content:center;height:2.25rem;width:2.25rem;border-radius:9999px;
          background:var(--primary);color:var(--on-primary);opacity:0;transform:translateY(8px);
          transition:opacity .35s ease,transform .35s ease;
        }
        .lm-card:hover .lm-open{opacity:1;transform:translateY(0)}
        .lm-play{
          display:inline-flex;align-items:center;justify-content:center;height:3.5rem;width:3.5rem;border-radius:9999px;
          background:color-mix(in srgb,var(--bg) 55%,transparent);color:var(--text);
          border:1px solid color-mix(in srgb,var(--text) 25%,transparent);backdrop-filter:blur(8px);
        }
        .lm-thumb{
          border:1px solid var(--card-border);border-radius:calc(var(--radius) / 1.5);background:var(--soft-surface);
          transition:border-color .3s ease,transform .3s ease;
        }
        .lm-thumb:hover{border-color:var(--primary);transform:translateY(-2px)}
        .lm-more{color:var(--text-muted);font-size:.6875rem;letter-spacing:.1em}
        .lm-logo{border:1px solid var(--card-border);border-radius:calc(var(--radius) / 1.5);background:var(--soft-surface)}
        .lm-avatar{border-radius:9999px;border:1px solid var(--card-border);background:var(--soft-surface)}
        .lm-ring-primary{outline:2px solid var(--primary);outline-offset:1px}

        /* ── progress bars ────────────────────────────────── */
        .lm-track{height:2px;width:100%;background:var(--soft-surface);border-radius:9999px;overflow:hidden}
        .lm-track-fill{display:block;height:100%;background:linear-gradient(90deg,var(--primary),var(--accent));border-radius:9999px}

        /* ── timeline ─────────────────────────────────────── */
        .lm-timeline{position:relative;margin-left:.35rem;padding-left:2rem;border-left:1px solid var(--card-border)}
        .lm-timeline-item{position:relative;padding-bottom:3.5rem}
        .lm-timeline-item:last-child{padding-bottom:0}
        .lm-timeline-dot{
          position:absolute;left:-2.44rem;top:.4rem;height:.6rem;width:.6rem;border-radius:9999px;
          background:var(--primary);box-shadow:0 0 0 4px var(--bg);
        }

        /* ── contact ──────────────────────────────────────── */
        .lm-contact-tile{
          display:flex;flex-direction:column;align-items:flex-start;padding:1.75rem;
          background:var(--card-bg);outline:1px solid var(--card-border);
          transition:background .3s ease,transform .3s ease;
        }
        .lm-contact-tile:hover{background:var(--soft-surface);transform:translateY(-2px)}
        .lm-social{
          display:inline-flex;align-items:center;justify-content:center;height:2.5rem;width:2.5rem;
          border:1px solid var(--card-border);border-radius:9999px;color:var(--text-muted);
          transition:all .3s ease;
        }
        .lm-social:hover{background:var(--primary);color:var(--on-primary);border-color:var(--primary);transform:translateY(-2px)}
        .lm-social-wide{width:auto;gap:.5rem;padding:0 1rem;font-size:.6875rem;letter-spacing:.16em;text-transform:uppercase}

        /* ── overlays ─────────────────────────────────────── */
        .lm-overlay{background:color-mix(in srgb,var(--bg) 94%,transparent);backdrop-filter:blur(20px)}
        .lm-hero-scrim{
          background:
            linear-gradient(to top,var(--bg) 2%,color-mix(in srgb,var(--bg) calc(var(--scrim) * 100%),transparent) 46%,color-mix(in srgb,var(--bg) calc(var(--scrim) * 55%),transparent) 100%),
            linear-gradient(to right,color-mix(in srgb,var(--bg) calc(var(--scrim) * 70%),transparent),transparent 65%);
        }
        .lm-hero-glow{
          background:
            radial-gradient(60% 55% at 12% 8%,color-mix(in srgb,var(--primary) 26%,transparent),transparent 70%),
            radial-gradient(45% 45% at 88% 30%,color-mix(in srgb,var(--secondary) 24%,transparent),transparent 70%),
            radial-gradient(60% 50% at 50% 100%,color-mix(in srgb,var(--accent) 12%,transparent),transparent 70%);
        }

        /* ── texture layers ───────────────────────────────── */
        .lm-grain::before{
          content:"";position:fixed;inset:0;z-index:2;pointer-events:none;opacity:.22;mix-blend-mode:overlay;
          background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='.5'/></svg>");
        }
        /* ── marquee ──────────────────────────────────────── */
        .lm-marquee{
          position:relative;z-index:1;display:flex;width:100%;overflow:hidden;
          border-top:1px solid var(--card-border);border-bottom:1px solid var(--card-border);
          padding:1.15rem 0;background:color-mix(in srgb,var(--card-bg) 55%,transparent);
          -webkit-mask-image:linear-gradient(90deg,transparent,black 8%,black 92%,transparent);
          mask-image:linear-gradient(90deg,transparent,black 8%,black 92%,transparent);
        }
        .lm-marquee-run{
          display:flex;flex:none;align-items:center;gap:2.5rem;padding-right:2.5rem;
          animation:lm-scroll var(--lm-marquee-speed,38s) linear infinite;will-change:transform;
        }
        .lm-marquee:hover .lm-marquee-run{animation-play-state:paused}
        .lm-marquee-item{
          display:inline-flex;align-items:center;gap:2.5rem;white-space:nowrap;color:var(--text);
          font-family:var(--display);font-size:clamp(1rem,2vw,1.5rem);letter-spacing:-.01em;
        }
        .lm-marquee-star{color:var(--primary);font-size:.7em}
        @keyframes lm-scroll{from{transform:translateX(0)}to{transform:translateX(-100%)}}

        /* ── spotlight + tilt ─────────────────────────────── */
        .lm-spotlight{position:relative;transform-style:preserve-3d}
        .lm-spotlight::after{
          content:"";position:absolute;inset:0;pointer-events:none;z-index:3;opacity:0;
          border-radius:inherit;transition:opacity .4s ease;
          background:radial-gradient(30rem 30rem at var(--mx,50%) var(--my,50%),color-mix(in srgb,var(--primary) 16%,transparent),transparent 62%);
        }
        .lm-spotlight:hover::after{opacity:1}
        .lm-tilt{
          transform:perspective(1100px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
          transition:transform .35s cubic-bezier(.22,1,.36,1);
        }

        /* ── sticky stack ─────────────────────────────────── */
        .lm-stack{display:flex;flex-direction:column;gap:clamp(1.5rem,4vw,3rem)}
        .lm-stack-item{position:sticky}
        .lm-stack-card{transform-origin:center top;overflow:hidden}
        .lm-stack-card .lm-cover{border-radius:0}

        /* ── navigation ───────────────────────────────────── */
        .lm-nav-shell{
          display:flex;align-items:center;justify-content:space-between;gap:1.5rem;
          border:1px solid transparent;border-radius:9999px;padding:.55rem .55rem .55rem 1rem;
          transition:all .5s cubic-bezier(.22,1,.36,1);
        }
        .lm-nav-shell[data-scrolled="true"]{
          background:color-mix(in srgb,var(--card-bg) 88%,transparent);
          border-color:var(--card-border);
          backdrop-filter:blur(18px);
          box-shadow:0 18px 40px -30px color-mix(in srgb,var(--text) 60%,transparent);
        }
        .lm-nav-link{
          position:relative;padding:.4rem .1rem;color:var(--text-muted);
          font-size:.6875rem;letter-spacing:.18em;text-transform:uppercase;transition:color .3s ease;
        }
        .lm-nav-link::after{
          content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:var(--primary);
          transform:scaleX(0);transform-origin:left;transition:transform .35s cubic-bezier(.22,1,.36,1);
        }
        .lm-nav-link:hover{color:var(--text)}
        .lm-nav-link[data-active="true"]{color:var(--text)}
        .lm-nav-link[data-active="true"]::after{transform:scaleX(1)}
        .lm-progress{position:fixed;top:0;left:0;right:0;height:2px;transform-origin:0%;background:var(--primary);z-index:60}
        /* This block ships after Tailwind, so .lm-* display rules outrank its hidden/lg:hidden utilities. */
        @media (max-width:639px){.lm-hide-mobile{display:none!important}}
        @media (min-width:1024px){.lm-hide-desktop{display:none!important}}
        .lm-menu{background:color-mix(in srgb,var(--bg) 96%,transparent);backdrop-filter:blur(24px)}
        .lm-menu-link{
          font-family:var(--display);font-size:clamp(1.9rem,9vw,3.25rem);line-height:1.05;
          color:var(--text-muted);transition:color .3s ease;
        }
        .lm-menu-link:hover,.lm-menu-link[data-active="true"]{color:var(--primary)}

        /* ── contact form re-skin (ContactFormRenderer ships slate/violet) ── */
        #contact form input,
        #contact form textarea,
        #contact form select{
          background-color:var(--soft-surface)!important;
          border-color:var(--card-border)!important;
          color:var(--text)!important;
          border-radius:calc(var(--radius) + 4px)!important;
        }
        #contact form input::placeholder,
        #contact form textarea::placeholder{color:var(--text-muted)!important;opacity:.75}
        #contact form input:focus,
        #contact form textarea:focus,
        #contact form select:focus{
          border-color:var(--primary)!important;
          box-shadow:0 0 0 3px color-mix(in srgb,var(--primary) 20%,transparent)!important;
        }
        #contact form label{color:var(--text)!important}
        #contact form label span,
        #contact form p{color:var(--text-muted)!important}
        #contact form button[type="submit"]{
          background-color:var(--primary)!important;color:var(--on-primary)!important;
          border-radius:9999px!important;letter-spacing:.12em;text-transform:uppercase;
        }
        #contact form button[type="submit"]:hover{filter:brightness(1.1)}
        #contact form label[class*="border-dashed"]{
          border-color:var(--card-border)!important;
          background-color:var(--soft-surface)!important;
          color:var(--text-muted)!important;
        }
        #contact form label[class*="border-dashed"]:hover{border-color:var(--primary)!important}
        #contact form label[class*="border-dashed"] svg{color:var(--primary)!important}
        #contact form div[class*="rounded-lg"]{
          background-color:var(--soft-surface)!important;color:var(--text)!important;
        }
        #contact form input[type="radio"],
        #contact form input[type="checkbox"]{accent-color:var(--primary)}

        @media (prefers-reduced-motion: reduce){
          .lumen-root *,.lumen-root *::before,.lumen-root *::after{
            animation:none!important;transition:none!important;scroll-behavior:auto!important;
          }
          .lm-marquee{-webkit-mask-image:none;mask-image:none}
          .lm-marquee-run:nth-child(2){display:none}
          .lm-marquee{overflow-x:auto}
          .lm-tilt{transform:none!important}
          .lm-stack-item{position:static}
        }
        /* Tilt is a mouse affordance; on touch it only causes layout jitter. */
        @media (hover:none){
          .lm-tilt{transform:none}
          .lm-spotlight::after{display:none}
        }
      `}</style>

      {show3D ? (
        <LumenScene
          mode={scene}
          colorA={merged.primaryColor}
          colorB={merged.secondaryColor}
          colorC={merged.accentColor}
        />
      ) : null}
      {showGrain ? <div className="lm-grain" aria-hidden /> : null}

      <motion.div className="lm-progress" style={{ scaleX: progress }} aria-hidden />

      {/* ── Navigation ─────────────────────────────────────── */}
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <nav className="lm-nav-shell" data-scrolled={scrolled ? "true" : "false"}>
            <button
              type="button"
              onClick={() => scrollToSection("hero")}
              aria-label={nav.logoText || "Back to top"}
              className="flex min-w-0 items-center gap-3"
            >
              {!logoFailed ? (
                <span className="lm-logo relative h-9 w-9 shrink-0 overflow-hidden rounded-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logoUrl}
                    alt=""
                    className="h-full w-full object-contain p-1.5"
                    onError={() => setLogoFailed(true)}
                  />
                </span>
              ) : (
                <span className="lm-icon-badge rounded-full text-[11px] tracking-widest">
                  {initialsOf(nav.logoText || portfolio?.profile?.name)}
                </span>
              )}
              <span className="lm-display lm-text truncate text-base tracking-tight sm:text-lg">
                {nav.logoText}
              </span>
            </button>

            <div className="hidden items-center gap-7 lg:flex">
              {nav.navLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link)}
                  data-active={
                    String(link.href || "").slice(1) === activeId ? "true" : "false"
                  }
                  className="lm-nav-link"
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {nav.showCta && nav.ctaLabel ? (
                <button
                  type="button"
                  onClick={() =>
                    handleNav({ href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab })
                  }
                  data-analytics-event="contact_click"
                  data-analytics-label="Nav — CTA"
                  className="lm-btn-primary lm-hide-mobile !px-5 !py-2.5"
                >
                  {nav.ctaLabel}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={menuOpen}
                className="lm-icon-btn lm-hide-desktop"
              >
                <Menu size={18} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* ── Mobile menu ────────────────────────────────────── */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="lm-menu fixed inset-0 z-[70] flex flex-col p-6 sm:p-10"
          >
            <div className="flex items-center justify-between">
              <span className="lm-kicker">{nav.logoText}</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="lm-icon-btn"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-1 flex-col justify-center gap-3">
              {nav.navLinks.map((link, i) => (
                <motion.button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link)}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.4, ease: EASE }}
                  data-active={String(link.href || "").slice(1) === activeId ? "true" : "false"}
                  className="lm-menu-link text-left"
                >
                  <span className="lm-kicker mr-4 align-middle opacity-50">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {link.label}
                </motion.button>
              ))}
            </div>

            {nav.showCta && nav.ctaLabel ? (
              <button
                type="button"
                onClick={() => handleNav({ href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab })}
                data-analytics-event="contact_click"
                data-analytics-label="Mobile Nav — CTA"
                className="lm-btn-primary w-full justify-center"
              >
                {nav.ctaLabel}
                <ArrowRight size={15} />
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <main className="relative z-10 flex w-full flex-col">
        {visibleIds.map((id) => (
          <React.Fragment key={id}>
            {sectionMap[id] ?? null}
            {id === "hero" && tickerItems.length > 2 ? <Marquee items={tickerItems} /> : null}
          </React.Fragment>
        ))}
      </main>
    </div>
  );
}

export default LumenTemplateView;
