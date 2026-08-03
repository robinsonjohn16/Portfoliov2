// @ts-nocheck
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import NextImage from "next/image";
import {
  Star,
  Mail,
  Phone,
  MapPin,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Download,
  Play,
  ArrowUpRight,
  Quote,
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
import { useNeshMotion } from "./useNeshMotion";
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

/**
 * Scroll reveals moved to GSAP (see useNeshMotion) so they share heynesh's
 * timing curve and batching. Spreading this onto the existing motion.* nodes
 * keeps every call site unchanged — they now render as plain elements that
 * the motion engine drives.
 */
const RISE = { "data-nesh": "rise" };

/** Cover + gallery as one de-duplicated list — the dashboard accepts 6 shots on top of the cover. */
function galleryOf(p) {
  const list = [p?.thumbnail, ...(Array.isArray(p?.images) ? p.images : [])];
  return Array.from(new Set(list.filter(Boolean)));
}

/** Dates are strings like "2024-03" — never construct a Date from them. */
function yearOf(d) {
  if (!d) return "";
  return String(d).split("-")[0];
}

function shortYear(d) {
  const y = yearOf(d);
  return y ? `’${y.slice(-2)}` : "";
}

function initialOf(value) {
  const s = String(value || "").trim();
  return s ? s[0].toUpperCase() : "•";
}

function Lettermark({ value, className = "" }) {
  return (
    <span
      className={`flex items-center justify-center border dynamic-card-border text-sm font-bold dynamic-text-muted dynamic-radius ${className}`}
      aria-hidden
    >
      {initialOf(value)}
    </span>
  );
}

function SafeImage({ src, alt = "", fallback = null, className = "", ...props }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      fallback || (
        <span
          className="absolute inset-0 flex items-center justify-center dynamic-soft-surface"
          aria-hidden
        >
          <span className="text-[10px] uppercase tracking-[0.32em] opacity-30">—</span>
        </span>
      )
    );
  }
  return (
    <NextImage
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
      unoptimized
      {...props}
    />
  );
}

function GalleryLightbox({ shots, index, onClose, onPrev, onNext, title }) {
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

  const src = shots[index];
  if (!src) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title || "Gallery"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/94 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Close gallery"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white"
      >
        <X size={18} />
      </button>
      {shots.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-white md:left-8"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-white md:right-8"
          >
            <ChevronRight size={20} />
          </button>
        </>
      )}
      <div
        className="relative h-[72vh] w-full max-w-6xl"
        onClick={(e) => e.stopPropagation()}
      >
        <SafeImage
          src={src}
          alt={title ? `${title} — ${index + 1}` : `Shot ${index + 1}`}
          fill
          className="object-contain"
        />
      </div>
      <p className="absolute bottom-6 left-0 right-0 text-center text-[10px] uppercase tracking-[0.3em] text-white/50">
        {index + 1} / {shots.length}
      </p>
    </motion.div>
  );
}

function SectionHead({ label, title, intro, align = "left" }) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      {label && (
        <span
          data-nesh="width"
          className="nesh-label mb-5 inline-block overflow-hidden whitespace-nowrap border dynamic-card-border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] dynamic-text-muted dynamic-radius"
        >
          {label}
        </span>
      )}
      <h2 data-nesh="lines" data-nesh-delay="0.15" className="nesh-title dynamic-text">
        {title}
      </h2>
      {intro && (
        <p
          data-nesh="lines"
          data-nesh-delay="0.3"
          className={`mt-5 max-w-xl text-base leading-relaxed dynamic-text-muted ${
            align === "center" ? "mx-auto" : ""
          }`}
        >
          {intro}
        </p>
      )}
    </div>
  );
}

export function NeshTemplateView({
  portfolio,
  customization = {},
  isDarkMode = false,
  previewViewport = null,
}) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [markFailed, setMarkFailed] = useState(false);
  const brandMark = resolvePortfolioLogo(portfolio);
  const rootRef = useRef(null);
  // Smooth scroll + sticky work track stay off inside the dashboard preview.
  const motionApi = useNeshMotion(rootRef, !previewViewport);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToSection = (id) => {
    motionApi.current.scrollTo(document.getElementById(id));
    setMenuOpen(false);
  };

  const nav = resolveNavbar(
    portfolio?.navbar || {},
    portfolio,
    buildAutoNavLinks(portfolio)
  );

  const handleNav = (entry) => {
    const href = String(entry?.href || "").trim();
    if (href.startsWith("#")) return scrollToSection(href.slice(1));
    if (entry?.openInNewTab || /^https?:\/\//i.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer");
    } else if (href) {
      window.location.assign(href);
    }
    setMenuOpen(false);
  };

  const sectionsToRender = getOrderedLiveSections(
    portfolio?.sectionVisibility,
    portfolio?.sectionOrder
  );
  const titles = portfolio?.sectionTitles || {};
  const heading = (id, fallback) => getSectionTitle(titles, id, fallback);

  const FONT_STACKS = {
    Archivo: "'Archivo', sans-serif",
    "Space Grotesk": "'Space Grotesk', sans-serif",
    Syne: "'Syne', sans-serif",
    Inter: "'Inter', sans-serif",
    "DM Sans": "'DM Sans', sans-serif",
  };
  const fontFamily = FONT_STACKS[merged.fontFamily] || FONT_STACKS.Archivo;

  const sectionMap = {
    hero: (
      <HeroBlock
        key="hero"
        profile={portfolio?.profile}
        about={portfolio?.about}
        projects={portfolio?.projects}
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
        heading={heading("about", "About Me")}
      />
    ),
    skills: (
      <SkillsBlock
        key="skills"
        skills={portfolio?.skills}
        merged={merged}
        heading={heading("skills", "Capabilities")}
      />
    ),
    projects: (
      <ProjectsBlock
        key="projects"
        projects={portfolio?.projects}
        merged={merged}
        heading={heading("projects", "Selected Work")}
      />
    ),
    publications: (
      <PublicationsBlock
        key="publications"
        publications={portfolio?.publications}
        merged={merged}
        heading={heading("publications", "Writing")}
      />
    ),
    services: (
      <ServicesBlock
        key="services"
        services={portfolio?.services}
        merged={merged}
        heading={heading("services", "Solutions That Deliver")}
      />
    ),
    experience: (
      <ExperienceBlock
        key="experience"
        experience={portfolio?.experience}
        merged={merged}
        heading={heading("experience", "The Journey")}
      />
    ),
    education: (
      <EducationBlock
        key="education"
        education={portfolio?.education}
        merged={merged}
        heading={heading("education", "Education")}
      />
    ),
    credentials: (
      <CredentialsBlock
        key="credentials"
        certifications={portfolio?.certifications}
        achievements={portfolio?.achievements}
        merged={merged}
        heading={heading("credentials", "Credentials")}
      />
    ),
    testimonials: (
      <TestimonialsBlock
        key="testimonials"
        testimonials={portfolio?.testimonials}
        merged={merged}
        heading={heading("testimonials", "From People I’ve Worked With")}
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
        heading={heading("contact", "Let’s Talk")}
      />
    ),
  };

  // overflow-x-clip, not -hidden: -hidden makes this a scroll container and
  // kills `position: sticky` on the work track.
  const clamp =
    previewViewport === "mobile" ? "max-w-[400px] mx-auto overflow-x-clip" : "";

  return (
    <div
      ref={rootRef}
      className={`relative min-h-screen overflow-x-clip antialiased ${clamp} ${
        isDarkMode ? "dark" : ""
      }`}
      style={{
        fontFamily,
        backgroundColor: merged.backgroundColor,
        color: merged.textColor,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800;900&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&family=Syne:wght@400;500;600;700;800&display=swap');
        :root{
          --primary:${merged.primaryColor};
          --secondary:${merged.secondaryColor};
          --accent:${merged.accentColor};
          --bg:${merged.backgroundColor};
          --text:${merged.textColor};
          --text-muted:${merged.textSecondaryColor};
          --card-bg:${merged.cardBackgroundColor};
          --card-border:${merged.cardBorderColor};
          --inv-bg:${merged.invertedBackgroundColor};
          --inv-text:${merged.invertedTextColor};
          --radius:${merged.borderRadius};
          --soft-surface:color-mix(in srgb, var(--text) 4%, var(--card-bg));
        }
        .dynamic-primary-bg{background-color:var(--primary)!important}
        .dynamic-primary-text{color:var(--primary)!important}
        .dynamic-secondary-text{color:var(--secondary)!important}
        .dynamic-accent-text{color:var(--accent)!important}
        .dynamic-bg{background-color:var(--bg)!important}
        .dynamic-text{color:var(--text)!important}
        .dynamic-text-muted{color:var(--text-muted)!important}
        .dynamic-card-bg{background-color:var(--card-bg)!important}
        .dynamic-card-border{border-color:var(--card-border)!important}
        .dynamic-soft-surface{background-color:var(--soft-surface)!important}
        .dynamic-radius{border-radius:var(--radius)!important}
        .nesh-section{position:relative;padding:clamp(4.5rem,9vw,8rem) clamp(1.25rem,5vw,4rem)}
        .nesh-title{
          font-weight:800;letter-spacing:-0.035em;line-height:0.95;
          font-size:clamp(2.1rem,5.4vw,4rem);text-transform:uppercase;
        }
        .nesh-display{font-weight:900;letter-spacing:-0.045em;line-height:0.86;text-transform:uppercase}
        .nesh-cta{background-color:var(--primary)!important;color:var(--accent)!important;font-weight:700}
        .nesh-outline{border:1px solid color-mix(in srgb, var(--text) 22%, transparent);color:var(--text)}
        .nesh-pill{border:1px solid var(--card-border);background-color:var(--card-bg)}
        .nesh-rule{border-color:var(--card-border)}

        /* One inverted band — every helper class remaps inside it. */
        .nesh-inv{background-color:var(--inv-bg)!important;color:var(--inv-text)!important}
        .nesh-inv .dynamic-text{color:var(--inv-text)!important}
        .nesh-inv .dynamic-text-muted{color:color-mix(in srgb, var(--inv-text) 62%, transparent)!important}
        .nesh-inv .dynamic-card-bg{background-color:color-mix(in srgb, var(--inv-text) 7%, var(--inv-bg))!important}
        .nesh-inv .dynamic-card-border{border-color:color-mix(in srgb, var(--inv-text) 16%, transparent)!important}
        .nesh-inv .dynamic-soft-surface{background-color:color-mix(in srgb, var(--inv-text) 9%, var(--inv-bg))!important}
        .nesh-inv .dynamic-accent-text{color:var(--inv-text)!important}
        .nesh-inv .nesh-outline{border-color:color-mix(in srgb, var(--inv-text) 28%, transparent);color:var(--inv-text)}
        .nesh-inv .nesh-pill{background-color:color-mix(in srgb, var(--inv-text) 7%, var(--inv-bg));border-color:color-mix(in srgb, var(--inv-text) 16%, transparent)}

        /* ── Motion primitives (see useNeshMotion.js) ── */
        [data-nesh]{will-change:transform,opacity,filter}
        .nesh-label{max-width:100%}

        /* Pre-hide the reveal targets in CSS so there is no flash between
           paint and the first gsap.set. The noscript block below restores
           them when JS never arrives; reduced motion never hides them. */
        @media (prefers-reduced-motion: no-preference){
          [data-nesh="rise"],[data-nesh="pop"],[data-nesh="fade"],[data-nesh="blur"]{opacity:0}
          [data-nesh="clip"]{clip-path:inset(100% 0% 0% 0%)}
          [data-nesh="width"]{width:0;opacity:0}
        }

        /* Masked button label swap — heynesh [data-button-hover] */
        .nesh-hover-mask{position:relative;overflow:hidden;display:inline-block}
        .nesh-hover-real,.nesh-hover-clone{display:block;will-change:transform}
        .nesh-hover-clone{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}

        /* Horizontal work track — heynesh .work_section / .work-sticky / .work-track */
        .nesh-work-sticky{width:100%}
        [data-nesh-sticky="on"] .nesh-work-sticky{
          position:sticky;top:0;min-height:100vh;
          display:flex;flex-direction:column;justify-content:center;
          padding:clamp(4rem,7vw,7rem) 0;overflow:hidden;
        }
        .nesh-track-wrap{
          overflow-x:auto;overflow-y:hidden;
          scrollbar-width:none;-ms-overflow-style:none;
          scroll-snap-type:x mandatory;
        }
        .nesh-track-wrap::-webkit-scrollbar{display:none}
        [data-nesh-sticky="on"] .nesh-track-wrap{overflow:visible;scroll-snap-type:none}
        /* Inline padding lives on the track so the scrub distance math is exact. */
        .nesh-track{
          display:flex;gap:clamp(1rem,2.1vw,2rem);width:max-content;
          padding-inline:clamp(1.25rem,5vw,4rem);will-change:transform;
        }
        .nesh-card{flex:none;width:min(86vw,clamp(19rem,30vw,32rem));scroll-snap-align:center}
        .nesh-card-wide{width:min(92vw,clamp(24rem,42vw,44rem))}
        @media (min-width:992px){
          /* Hovering one card dims its siblings — heynesh .work-track:hover */
          .nesh-track:hover .nesh-card{opacity:.4}
          .nesh-track:hover .nesh-card:hover{opacity:1}
          .nesh-card{transition:opacity .4s ease}
        }
        .nesh-arrow-wrap{position:relative;overflow:hidden}
        .nesh-arrow-in,.nesh-arrow-out{transition:transform .4s cubic-bezier(.22,1,.36,1)}
        .nesh-arrow-out{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform:translate(-115%,115%)}
        .nesh-card:hover .nesh-arrow-in{transform:translate(115%,-115%)}
        .nesh-card:hover .nesh-arrow-out{transform:translate(0,0)}

        .nesh-marquee{
          overflow:hidden;
          -webkit-mask:linear-gradient(90deg,transparent,black 8%,black 92%,transparent);
          mask:linear-gradient(90deg,transparent,black 8%,black 92%,transparent);
        }
        .nesh-marquee-track{display:inline-flex;gap:2.5rem;white-space:nowrap;animation:nesh-scroll 28s linear infinite}
        @keyframes nesh-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}

        #contact form input,
        #contact form textarea,
        #contact form select{
          background-color:var(--card-bg)!important;
          border-color:var(--card-border)!important;
          color:var(--text)!important;
          border-radius:calc(var(--radius) / 1.5);
        }
        #contact form input::placeholder,
        #contact form textarea::placeholder{color:var(--text-muted)!important;opacity:.85}
        #contact form input:focus,
        #contact form textarea:focus,
        #contact form select:focus{
          border-color:var(--primary)!important;
          box-shadow:0 0 0 3px color-mix(in srgb, var(--primary) 24%, transparent)!important;
          outline:none!important;
        }
        #contact form label{color:var(--text)!important}
        #contact form button[type="submit"]{
          background-color:var(--primary)!important;
          color:var(--accent)!important;
          border-radius:calc(var(--radius) / 1.5);
        }
        #contact form label[class*="border-dashed"]{
          border-color:var(--card-border)!important;
          background-color:var(--soft-surface)!important;
          color:var(--text-muted)!important;
        }
        #contact form label[class*="border-dashed"] svg{color:var(--primary)!important}
        #contact form input[type="radio"],
        #contact form input[type="checkbox"]{accent-color:var(--primary)}

        @media (prefers-reduced-motion: reduce){
          *,*::before,*::after{animation:none!important;transition:none!important}
        }
      `}</style>

      <header
        className={`fixed left-0 right-0 top-0 z-50 transition-all duration-400 ${
          scrolled ? "backdrop-blur-md" : ""
        }`}
        style={
          scrolled
            ? {
                backgroundColor:
                  "color-mix(in srgb, var(--bg) 86%, transparent)",
                borderBottom: "1px solid var(--card-border)",
              }
            : undefined
        }
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 py-4 md:px-10">
          <button
            type="button"
            onClick={() => scrollToSection("hero")}
            className="flex min-w-0 items-center gap-3"
            aria-label={nav.logoText || "Back to top"}
          >
            {!markFailed ? (
              <span className="relative h-9 w-9 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={brandMark}
                  alt=""
                  className="h-full w-full object-contain"
                  onError={() => setMarkFailed(true)}
                />
              </span>
            ) : (
              <Lettermark value={nav.logoText} className="h-9 w-9" />
            )}
            {nav.logoText && (
              <span className="nesh-display truncate text-lg dynamic-text md:text-xl">
                {nav.logoText}
              </span>
            )}
          </button>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {nav.navLinks.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleNav(entry)}
                className="nesh-pill px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] dynamic-text-muted transition hover:opacity-70 dynamic-radius"
              >
                {entry.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {nav.showCta && nav.ctaLabel && (
              <button
                type="button"
                onClick={() =>
                  handleNav({
                    href: nav.ctaHref,
                    openInNewTab: nav.ctaOpenInNewTab,
                  })
                }
                data-analytics-event="contact_click"
                data-analytics-label="Nav — CTA"
                data-nesh-hover
                className="nesh-cta hidden px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] sm:inline-flex dynamic-radius"
              >
                {nav.ctaLabel}
              </button>
            )}
            <button
              type="button"
              className="nesh-pill p-2.5 lg:hidden dynamic-text dynamic-radius"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center dynamic-bg"
          >
            <button
              type="button"
              aria-label="Close menu"
              className="absolute right-5 top-5 p-2 dynamic-text"
              onClick={() => setMenuOpen(false)}
            >
              <X size={28} strokeWidth={1.25} />
            </button>
            <div className="flex max-h-[80vh] flex-col items-center gap-5 overflow-y-auto px-6">
              {nav.navLinks.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleNav(entry)}
                  className="nesh-display text-3xl dynamic-text"
                >
                  {entry.label}
                </button>
              ))}
              {nav.showCta && nav.ctaLabel && (
                <button
                  type="button"
                  onClick={() =>
                    handleNav({
                      href: nav.ctaHref,
                      openInNewTab: nav.ctaOpenInNewTab,
                    })
                  }
                  data-analytics-event="contact_click"
                  data-analytics-label="Mobile menu — CTA"
                  className="nesh-cta mt-4 px-8 py-3 text-xs uppercase tracking-[0.18em] dynamic-radius"
                >
                  {nav.ctaLabel}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-[1]">
        {sectionsToRender.map((id) =>
          isSectionVisible(portfolio?.sectionVisibility, id) ? sectionMap[id] : null
        )}
      </main>
    </div>
  );
}

export default NeshTemplateView;

/* ─── Sections ──────────────────────────────────────────────────────── */

function StatCard({ value, caption, accent = false, count = null, suffix = "" }) {
  return (
    <div
      data-nesh="pop"
      className={`flex flex-col justify-between p-5 dynamic-radius ${
        accent ? "dynamic-primary-bg" : "nesh-pill"
      }`}
      style={accent ? { color: "var(--accent)" } : undefined}
    >
      <p
        className="nesh-display text-4xl md:text-5xl"
        data-nesh-count={count ?? undefined}
        data-nesh-count-suffix={count != null ? suffix : undefined}
      >
        {value}
      </p>
      <p className="mt-3 text-[10px] font-semibold uppercase leading-tight tracking-[0.2em] opacity-70">
        {caption}
      </p>
    </div>
  );
}

function HeroBlock({ profile, about, projects, scrollToSection, merged }) {
  if (!profile) return null;

  const projectCount = Array.isArray(projects) ? projects.length : 0;
  const portrait = profile.avatar || projects?.[0]?.thumbnail || about?.aboutImage;
  const years = about?.yearsOfExperience;
  const hasSignal =
    profile.name || profile.headline || profile.tagline || portrait || projectCount;
  if (!hasSignal) return null;

  return (
    <section
      id="hero"
      data-section="hero"
      data-radius={merged.borderRadius}
      className="relative flex min-h-[100svh] items-center overflow-hidden px-[clamp(1.25rem,5vw,4rem)] pb-16 pt-28 md:pb-24 md:pt-36"
    >
      <div className="mx-auto grid w-full max-w-[1400px] items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div>
          {profile.availability && (
            <span
              data-nesh="width"
              className="nesh-pill nesh-label mb-7 inline-flex items-center gap-2 overflow-hidden whitespace-nowrap px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] dynamic-text-muted dynamic-radius"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full dynamic-primary-bg" />
              {profile.availability}
            </span>
          )}

          {profile.name && (
            <h1
              data-nesh="lines"
              data-nesh-delay="0.2"
              className="nesh-display dynamic-text"
              style={{ fontSize: "clamp(2.75rem, 9.5vw, 7rem)" }}
            >
              {profile.name}
            </h1>
          )}

          {profile.headline && (
            <p
              data-nesh="lines"
              data-nesh-delay="0.45"
              className="mt-6 max-w-xl text-lg font-medium leading-snug dynamic-text md:text-2xl"
            >
              {profile.headline}
            </p>
          )}
          {profile.tagline && (
            <p
              data-nesh="fade"
              data-nesh-delay="0.6"
              className="mt-4 max-w-xl text-base leading-relaxed dynamic-text-muted"
            >
              {profile.tagline}
            </p>
          )}

          <div
            data-nesh="fade"
            data-nesh-delay="0.75"
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              data-analytics-event="contact_click"
              data-analytics-label="Hero — Get in touch"
              data-nesh-hover
              className="nesh-cta px-7 py-3.5 text-[11px] uppercase tracking-[0.2em] dynamic-radius"
            >
              Get in touch
            </button>
            {profile.resumeUrl && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="resume_download"
                data-analytics-label="Hero — Download CV"
                className="nesh-outline inline-flex items-center gap-2 px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] dynamic-radius"
              >
                <Download size={14} />
                Download CV
              </a>
            )}
          </div>

          {profile.languages?.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {profile.languages.map((lang, i) => (
                <span
                  key={`${lang?.name || "lang"}-${i}`}
                  data-nesh="pop"
                  data-nesh-delay="0.85"
                  className="nesh-pill px-3 py-1 text-[10px] uppercase tracking-[0.16em] dynamic-text-muted dynamic-radius"
                >
                  {lang?.name}
                  {lang?.level ? ` · ${lang.level}` : ""}
                </span>
              ))}
            </div>
          )}

          {profile.location && (
            <p
              data-nesh="fade"
              data-nesh-delay="0.9"
              className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] dynamic-text-muted"
            >
              <MapPin size={14} />
              {profile.location}
            </p>
          )}
        </div>

        <div className="grid gap-4">
          {portrait && (
            <div
              data-nesh="clip"
              data-nesh-delay="0.35"
              className="relative aspect-[4/5] w-full overflow-hidden dynamic-radius sm:aspect-[5/4] lg:aspect-[4/5]"
            >
              <SafeImage
                src={portrait}
                alt={profile.name || "Portrait"}
                fill
                className="object-cover"
              />
            </div>
          )}
          {(years != null && years !== "") || projectCount > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {projectCount > 0 && (
                <StatCard
                  value={`${projectCount}+`}
                  count={projectCount}
                  suffix="+"
                  caption="Projects delivered"
                  accent
                />
              )}
              {years != null && years !== "" && (
                <StatCard
                  value={`${years}+`}
                  count={Number.isFinite(Number(years)) ? Number(years) : null}
                  suffix="+"
                  caption="Years of experience"
                />
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function AboutBlock({ about, profile, merged, heading }) {
  if (!about) return null;
  const portrait = about.aboutImage || profile?.avatar;
  const highlights = Array.isArray(about.highlights) ? about.highlights : [];
  const has =
    about.summary ||
    about.description ||
    portrait ||
    highlights.length > 0 ||
    (about.yearsOfExperience != null && about.yearsOfExperience !== "");
  if (!has) return null;

  return (
    <section
      id="about"
      data-section="about"
      data-radius={merged.borderRadius}
      className="nesh-section dynamic-bg"
    >
      <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        {portrait && (
          <div className="relative">
            <div data-nesh="clip" className="relative aspect-[4/5] overflow-hidden dynamic-radius">
              <SafeImage src={portrait} alt={profile?.name || heading} fill className="object-cover" />
            </div>
            {about.yearsOfExperience != null && about.yearsOfExperience !== "" && (
              <div
                data-nesh="pop"
                data-nesh-delay="0.5"
                className="absolute -bottom-5 -right-3 px-6 py-4 dynamic-primary-bg dynamic-radius"
                style={{ color: "var(--accent)" }}
              >
                <p
                  className="nesh-display text-4xl"
                  data-nesh-count={
                    Number.isFinite(Number(about.yearsOfExperience))
                      ? Number(about.yearsOfExperience)
                      : undefined
                  }
                  data-nesh-count-suffix="+"
                >
                  {about.yearsOfExperience}+
                </p>
                <p className="text-[9px] font-semibold uppercase tracking-[0.22em] opacity-75">
                  Years
                </p>
              </div>
            )}
          </div>
        )}

        <div className={portrait ? "" : "mx-auto max-w-3xl"}>
          <SectionHead label="Start small, grow big" title={heading} />

          {about.summary && (
            <motion.p
              data-nesh="lines"
              data-nesh-delay="0.2"
              className="mt-8 border-l-4 pl-5 text-xl font-medium leading-snug dynamic-text md:text-2xl"
              style={{ borderColor: "var(--primary)" }}
            >
              {about.summary}
            </motion.p>
          )}

          {about.description && (
            <motion.div
              {...RISE}
              className="mt-8 space-y-4 text-base leading-relaxed dynamic-text-muted"
            >
              {String(about.description)
                .split("\n\n")
                .map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
            </motion.div>
          )}

          {highlights.length > 0 && (
            <motion.ul {...RISE} className="mt-10 grid gap-3 sm:grid-cols-2">
              {highlights.map((h, i) => (
                <li
                  key={i}
                  className="nesh-pill flex items-center gap-3 px-4 py-3 text-sm font-medium dynamic-text dynamic-radius"
                >
                  <SavedMedia
                    value={h?.icon}
                    label={h?.text}
                    size={18}
                    fallback={<span className="h-1.5 w-1.5 rounded-full dynamic-primary-bg" />}
                  />
                  <span>{h?.text}</span>
                </li>
              ))}
            </motion.ul>
          )}
        </div>
      </div>
    </section>
  );
}

function SkillsBlock({ skills, merged, heading }) {
  if (!skills || skills.length === 0) return null;
  const sorted = [...skills].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const groups = sorted.reduce((acc, s) => {
    const cat = s.category || "General";
    (acc[cat] ||= []).push(s);
    return acc;
  }, {});
  const marquee = merged.showMarquee !== false && sorted.length > 3;

  return (
    <section
      id="skills"
      data-section="skills"
      data-radius={merged.borderRadius}
      className="nesh-section dynamic-bg"
    >
      <div className="mx-auto max-w-[1200px]">
        <SectionHead label="What I work with" title={heading} />

        {marquee && (
          <div className="nesh-marquee mt-12 border-y py-5 nesh-rule" aria-hidden>
            <div className="nesh-marquee-track">
              {[0, 1].map((pass) => (
                <span key={pass} className="inline-flex gap-10">
                  {sorted.map((s, i) => (
                    <span
                      key={`${pass}-${s.name || i}`}
                      className="inline-flex items-center gap-2 text-lg font-bold uppercase tracking-tight dynamic-text-muted"
                    >
                      <SavedMedia value={s.icon} label={s.name} size={18} />
                      {s.name}
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {Object.entries(groups).map(([cat, items]) => (
            <motion.div
              key={cat}
              {...RISE}
              className="nesh-pill p-7 dynamic-radius"
            >
              <h3 className="mb-6 text-[10px] font-bold uppercase tracking-[0.26em] dynamic-secondary-text">
                {cat}
              </h3>
              <ul className="space-y-5">
                {items.map((s, i) => (
                  <li key={s.name || i}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2.5 text-base font-semibold dynamic-text">
                        <SavedMedia value={s.icon} label={s.name} size={18} />
                        {s.name}
                      </span>
                      {typeof s.level === "string" && s.level && (
                        <span className="text-[10px] uppercase tracking-[0.16em] dynamic-text-muted">
                          {s.level}
                        </span>
                      )}
                    </div>
                    {typeof s.level === "number" && (
                      <div
                        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full"
                        style={{
                          background: "color-mix(in srgb, var(--text) 10%, transparent)",
                        }}
                      >
                        <div
                          className="h-full rounded-full dynamic-primary-bg"
                          style={{ width: `${Math.max(0, Math.min(100, s.level))}%` }}
                        />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectsBlock({ projects, merged, heading }) {
  const [filter, setFilter] = useState("All");
  const [box, setBox] = useState(null);

  if (!projects || projects.length === 0) return null;
  const sorted = [...projects].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const cats = ["All", ...Array.from(new Set(sorted.map((p) => p.category).filter(Boolean)))];
  const shown = filter === "All" ? sorted : sorted.filter((p) => p.category === filter);
  const inverted = merged.invertProjects !== false;

  const openGallery = (project, start = 0) => {
    const shots = galleryOf(project);
    if (!shots.length) return;
    setBox({ shots, index: start, title: project.title });
  };

  return (
    <section
      id="projects"
      data-section="projects"
      data-radius={merged.borderRadius}
      className={`relative ${inverted ? "nesh-inv" : "dynamic-bg"}`}
    >
      {/* Sticky viewport + horizontal track — heynesh's .work-sticky / .work-track */}
      <div className="nesh-work-sticky py-[clamp(4.5rem,9vw,8rem)]">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-7 px-[clamp(1.25rem,5vw,4rem)] md:flex-row md:items-end md:justify-between">
          <SectionHead label="Selected work" title={heading} />
          {cats.length > 2 && (
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  className={`px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition dynamic-radius ${
                    filter === c
                      ? "nesh-cta"
                      : "nesh-pill dynamic-text-muted"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="nesh-track-wrap mt-12">
          <div className="nesh-track" data-nesh-track>
          {shown.map((p, i) => {
            const shots = galleryOf(p);
            const cover = shots[0];
            const rest = shots.slice(1);
            const techs = Array.isArray(p.technologies) ? p.technologies : [];
            const tags = Array.isArray(p.tags) ? p.tags : [];
            return (
              <article
                key={`${p.slug || p.title || "project"}-${i}`}
                data-nesh="rise"
                className={`nesh-card group overflow-hidden border dynamic-card-border dynamic-card-bg dynamic-radius ${
                  p.featured ? "nesh-card-wide" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => openGallery(p, 0)}
                  data-analytics-event="project_click"
                  data-analytics-label={`Project — ${p.title || "Untitled"}`}
                  aria-label={`Open ${p.title || "project"} gallery`}
                  className={`relative block w-full overflow-hidden dynamic-soft-surface ${
                    p.featured ? "aspect-[16/9]" : "aspect-[4/3]"
                  }`}
                >
                  <SafeImage
                    src={cover}
                    alt={p.title || ""}
                    fill
                    className="object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="pointer-events-none absolute left-5 top-5 text-[10px] font-bold uppercase tracking-[0.24em] text-white mix-blend-difference">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {p.featured && (
                    <span
                      className="pointer-events-none absolute right-5 top-5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.18em] dynamic-primary-bg dynamic-radius"
                      style={{ color: "var(--accent)" }}
                    >
                      Featured
                    </span>
                  )}
                  {p.mediaType === "video" && (
                    <span
                      className="pointer-events-none absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full dynamic-primary-bg"
                      style={{ color: "var(--accent)" }}
                    >
                      <Play size={22} className="ml-1" fill="currentColor" />
                    </span>
                  )}
                  {shots.length > 1 && (
                    <span className="pointer-events-none absolute bottom-5 right-5 border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] dynamic-card-border dynamic-card-bg dynamic-text-muted dynamic-radius">
                      {shots.length} shots
                    </span>
                  )}
                </button>

                <div className="space-y-4 p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.18em] dynamic-text-muted">
                    {p.category && <span className="dynamic-primary-text">{p.category}</span>}
                    {(p.startDate || p.endDate) && (
                      <span>
                        {yearOf(p.startDate)}
                        {p.endDate ? ` — ${yearOf(p.endDate)}` : ""}
                      </span>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <h3 className="nesh-display text-2xl dynamic-text md:text-3xl">{p.title}</h3>
                    {(p.liveUrl || p.externalUrl) && (
                      <a
                        href={p.liveUrl || p.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-analytics-event="project_click"
                        data-analytics-label={`Visit — ${p.title || "Untitled"}`}
                        aria-label={`Visit ${p.title || "project"}`}
                        className="nesh-arrow-wrap flex h-11 w-11 shrink-0 items-center justify-center rounded-full dynamic-primary-bg"
                        style={{ color: "var(--accent)" }}
                      >
                        <ArrowUpRight size={20} className="nesh-arrow-in" />
                        <ArrowUpRight size={20} className="nesh-arrow-out" aria-hidden />
                      </a>
                    )}
                  </div>

                  {p.description && (
                    <p className="text-sm leading-relaxed dynamic-text-muted">{p.description}</p>
                  )}

                  {(p.client || p.role) && (
                    <p className="text-xs dynamic-text-muted">
                      {[p.client && `Client: ${p.client}`, p.role].filter(Boolean).join(" · ")}
                    </p>
                  )}

                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {tags.map((t, ti) => (
                        <span
                          key={`${t}-${ti}`}
                          className="border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] dynamic-card-border dynamic-text-muted dynamic-radius"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  {techs.length > 0 && (
                    <div className="flex flex-wrap gap-4">
                      {techs.map((tech, ti) => (
                        <span
                          key={`${tech?.name || "tech"}-${ti}`}
                          className="inline-flex items-center gap-1.5 text-xs dynamic-text-muted"
                        >
                          <SavedMedia value={tech?.icon} label={tech?.name} size={15} />
                          {tech?.name}
                        </span>
                      ))}
                    </div>
                  )}

                  {rest.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {rest.map((src, ri) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => openGallery(p, ri + 1)}
                          data-analytics-event="project_click"
                          data-analytics-label={`Gallery — ${p.title || "Untitled"}`}
                          aria-label={`Open shot ${ri + 2}`}
                          className="relative h-14 w-20 shrink-0 overflow-hidden border dynamic-card-border dynamic-radius"
                        >
                          <SafeImage src={src} alt="" fill className="object-cover" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-5 border-t pt-4 text-[10px] font-bold uppercase tracking-[0.18em] nesh-rule">
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 dynamic-primary-text"
                      >
                        Live <ArrowUpRight size={12} />
                      </a>
                    )}
                    {p.githubUrl && (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 dynamic-text-muted"
                      >
                        <SavedMedia value="simple-icons:github" label="GitHub" size={12} />
                        Code
                      </a>
                    )}
                    {p.videoUrl && (
                      <a
                        href={p.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 dynamic-text-muted"
                      >
                        <Play size={12} /> Video
                      </a>
                    )}
                    {p.externalUrl && !p.liveUrl && (
                      <a
                        href={p.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 dynamic-text-muted"
                      >
                        <ExternalLink size={12} /> Visit
                      </a>
                    )}
                    {p.caseStudy && (
                      <span className="dynamic-text-muted normal-case tracking-normal">
                        {p.caseStudy}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {box && (
          <GalleryLightbox
            shots={box.shots}
            index={box.index}
            title={box.title}
            onClose={() => setBox(null)}
            onPrev={() =>
              setBox((c) => ({
                ...c,
                index: (c.index - 1 + c.shots.length) % c.shots.length,
              }))
            }
            onNext={() =>
              setBox((c) => ({ ...c, index: (c.index + 1) % c.shots.length }))
            }
          />
        )}
      </AnimatePresence>
    </section>
  );
}

function PublicationsBlock({ publications, merged, heading }) {
  if (!publications || publications.length === 0) return null;
  const sorted = [...publications].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section
      id="publications"
      data-section="publications"
      data-radius={merged.borderRadius}
      className="nesh-section dynamic-bg"
    >
      <div className="mx-auto max-w-[1200px]">
        <SectionHead label="In print" title={heading} />
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((pub, i) => {
            const href = pub.url;
            const body = (
              <>
                <div className="relative aspect-[16/10] overflow-hidden dynamic-soft-surface">
                  <SafeImage src={pub.thumbnail} alt={pub.title || ""} fill className="object-cover" />
                </div>
                <div className="space-y-2.5 p-6">
                  <div className="flex flex-wrap justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] dynamic-text-muted">
                    {pub.publisher && (
                      <span className="dynamic-primary-text">{pub.publisher}</span>
                    )}
                    {pub.date && <span>{yearOf(pub.date)}</span>}
                  </div>
                  <h3 className="text-lg font-bold leading-snug tracking-tight dynamic-text">
                    {pub.title}
                  </h3>
                  {pub.author && <p className="text-xs dynamic-text-muted">{pub.author}</p>}
                  {pub.description && (
                    <p className="text-sm leading-relaxed dynamic-text-muted">{pub.description}</p>
                  )}
                  {href && (
                    <span className="inline-flex items-center gap-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] dynamic-primary-text">
                      Read <ArrowUpRight size={12} />
                    </span>
                  )}
                </div>
              </>
            );
            const shell =
              "block overflow-hidden border dynamic-card-border dynamic-card-bg transition hover:opacity-90 dynamic-radius";
            return href ? (
              <motion.a
                key={pub.title || i}
                {...RISE}
                href={href}
                target="_blank"
                rel="noreferrer"
                className={shell}
              >
                {body}
              </motion.a>
            ) : (
              <motion.div key={pub.title || i} {...RISE} className={shell}>
                {body}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ServicesBlock({ services, merged, heading }) {
  if (!services || services.length === 0) return null;
  const sorted = [...services]
    .filter((s) => !s.hidden)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  if (!sorted.length) return null;

  return (
    <section
      id="services"
      data-section="services"
      data-radius={merged.borderRadius}
      className="nesh-section dynamic-bg"
    >
      <div className="mx-auto max-w-[1200px]">
        <SectionHead
          label="Services"
          title={heading}
          intro="Same quality, same attention to detail — the difference is scope."
        />
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((s, i) => (
            <motion.div
              key={s.title || i}
              {...RISE}
              className="flex flex-col border p-7 dynamic-card-border dynamic-card-bg dynamic-radius md:p-8"
            >
              <span
                className="mb-6 inline-flex h-12 w-12 items-center justify-center dynamic-primary-bg dynamic-radius"
                style={{ color: "var(--accent)" }}
              >
                <SavedMedia
                  value={s.icon}
                  label={s.title}
                  size={22}
                  fallback={<span className="text-sm font-black">{initialOf(s.title)}</span>}
                />
              </span>

              <h3 className="nesh-display text-xl dynamic-text md:text-2xl">{s.title}</h3>

              {(s.price || s.priceUnit) && (
                <p className="mt-4 flex items-baseline gap-2">
                  <span className="nesh-display text-3xl dynamic-text">{s.price}</span>
                  {s.priceUnit && (
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] dynamic-text-muted">
                      {s.priceUnit}
                    </span>
                  )}
                </p>
              )}

              {s.description && (
                <p className="mt-4 flex-grow text-sm leading-relaxed dynamic-text-muted">
                  {s.description}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-5 nesh-rule">
                {s.timeline && (
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] dynamic-text-muted">
                    {s.timeline}
                  </span>
                )}
                {s.ctaUrl && (
                  <a
                    href={s.ctaUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-analytics-event="service_click"
                    data-analytics-label={`Service — ${s.title || "Untitled"}`}
                    className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] dynamic-primary-text"
                  >
                    Enquire <ArrowUpRight size={12} />
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ExperienceBlock({ experience, merged, heading }) {
  if (!experience || experience.length === 0) return null;
  const sorted = [...experience].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section
      id="experience"
      data-section="experience"
      data-radius={merged.borderRadius}
      className="nesh-section dynamic-bg"
    >
      <div className="mx-auto max-w-[1100px]">
        <SectionHead label="Where I've been" title={heading} />

        <div className="relative mt-16">
          <span
            aria-hidden
            className="absolute left-[13px] top-2 h-full w-px md:left-1/2"
            style={{ background: "var(--card-border)" }}
          />
          <div className="space-y-10">
            {sorted.map((exp, i) => {
              const flip = i % 2 === 1;
              const achievements = Array.isArray(exp.achievements) ? exp.achievements : [];
              return (
                <motion.div
                  key={`${exp.company || ""}-${exp.role || ""}-${i}`}
                  {...RISE}
                  className="relative grid gap-4 pl-10 md:grid-cols-2 md:gap-12 md:pl-0"
                >
                  <span
                    aria-hidden
                    className="absolute left-[7px] top-6 flex h-3.5 w-3.5 items-center justify-center rounded-full dynamic-primary-bg md:left-1/2 md:-ml-[7px]"
                  />
                  <span
                    className={`hidden items-center text-[10px] font-bold uppercase tracking-[0.24em] dynamic-text-muted md:flex ${
                      flip ? "md:order-2 md:pl-12" : "md:order-1 md:justify-end md:pr-12"
                    }`}
                  >
                    {shortYear(exp.startDate)}
                    {" — "}
                    {exp.currentlyWorking ? "Now" : shortYear(exp.endDate) || "—"}
                  </span>

                  <div
                    className={`border p-6 dynamic-card-border dynamic-card-bg dynamic-radius md:p-7 ${
                      flip ? "md:order-1 md:mr-12" : "md:order-2 md:ml-12"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      {exp.logo ? (
                        <span className="relative h-11 w-11 shrink-0 overflow-hidden dynamic-radius">
                          <SafeImage
                            src={exp.logo}
                            alt=""
                            fill
                            className="object-contain"
                            fallback={<Lettermark value={exp.company} className="h-11 w-11" />}
                          />
                        </span>
                      ) : (
                        <Lettermark value={exp.company} className="h-11 w-11 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] dynamic-text-muted md:hidden">
                          {yearOf(exp.startDate)}
                          {" — "}
                          {exp.currentlyWorking ? "Present" : yearOf(exp.endDate) || "—"}
                        </p>
                        <h3 className="mt-1 text-lg font-bold tracking-tight dynamic-text md:mt-0">
                          {exp.role}
                        </h3>
                        <p className="text-sm font-semibold dynamic-primary-text">{exp.company}</p>
                        <p className="text-[11px] uppercase tracking-[0.14em] dynamic-text-muted">
                          {[exp.location, exp.type].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    </div>

                    {exp.description && (
                      <p className="mt-4 text-sm leading-relaxed dynamic-text-muted">
                        {exp.description}
                      </p>
                    )}
                    {achievements.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {achievements.map((a, j) => (
                          <li
                            key={j}
                            className="flex gap-2.5 text-sm leading-relaxed dynamic-text-muted"
                          >
                            <span
                              aria-hidden
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full dynamic-primary-bg"
                            />
                            <span>{a}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function EducationBlock({ education, merged, heading }) {
  if (!education || education.length === 0) return null;
  const sorted = [...education].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section
      id="education"
      data-section="education"
      data-radius={merged.borderRadius}
      className="nesh-section dynamic-bg"
    >
      <div className="mx-auto max-w-[1100px]">
        <SectionHead label="Background" title={heading} />
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {sorted.map((ed, i) => (
            <motion.div
              key={`${ed.institution || "edu"}-${i}`}
              {...RISE}
              className="flex gap-4 border p-6 dynamic-card-border dynamic-card-bg dynamic-radius md:p-7"
            >
              {ed.logo ? (
                <span className="relative h-11 w-11 shrink-0 overflow-hidden dynamic-radius">
                  <SafeImage
                    src={ed.logo}
                    alt=""
                    fill
                    className="object-contain"
                    fallback={<Lettermark value={ed.institution} className="h-11 w-11" />}
                  />
                </span>
              ) : (
                <Lettermark value={ed.institution} className="h-11 w-11 shrink-0" />
              )}
              <div className="min-w-0">
                <h3 className="text-lg font-bold leading-snug tracking-tight dynamic-text">
                  {[ed.degree, ed.field].filter(Boolean).join(" · ")}
                </h3>
                <p className="text-sm font-semibold dynamic-primary-text">{ed.institution}</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] dynamic-text-muted">
                  {[yearOf(ed.startDate), yearOf(ed.endDate)].filter(Boolean).join(" — ")}
                  {ed.location ? ` · ${ed.location}` : ""}
                </p>
                {ed.grade && (
                  <p className="mt-2 inline-block border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] dynamic-card-border dynamic-text-muted dynamic-radius">
                    {ed.grade}
                  </p>
                )}
                {ed.description && (
                  <p className="mt-3 text-sm leading-relaxed dynamic-text-muted">
                    {ed.description}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CredentialsBlock({ certifications, achievements, merged, heading }) {
  const certs = Array.isArray(certifications)
    ? [...certifications].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];
  const awards = Array.isArray(achievements)
    ? [...achievements].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];
  if (!certs.length && !awards.length) return null;

  return (
    <section
      id="credentials"
      data-section="credentials"
      data-radius={merged.borderRadius}
      className="nesh-section dynamic-bg"
    >
      <div className="mx-auto max-w-[1100px]">
        <SectionHead label="Proof" title={heading} />
        <div className="mt-14 grid gap-10 md:grid-cols-2 md:gap-14">
          {certs.length > 0 && (
            <div>
              <h3 className="mb-6 text-[10px] font-bold uppercase tracking-[0.26em] dynamic-secondary-text">
                Certifications
              </h3>
              <div className="space-y-4">
                {certs.map((c, i) => (
                  <motion.div
                    key={c.title || i}
                    {...RISE}
                    className="flex gap-3.5 border p-5 dynamic-card-border dynamic-card-bg dynamic-radius"
                  >
                    {c.logo ? (
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden dynamic-radius">
                        <SafeImage
                          src={c.logo}
                          alt=""
                          fill
                          className="object-contain"
                          fallback={<Lettermark value={c.issuer || c.title} className="h-10 w-10" />}
                        />
                      </span>
                    ) : (
                      <Lettermark value={c.issuer || c.title} className="h-10 w-10 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <h4 className="font-bold leading-snug tracking-tight dynamic-text">
                        {c.title}
                      </h4>
                      {c.issuer && (
                        <p className="text-sm font-medium dynamic-primary-text">{c.issuer}</p>
                      )}
                      <p className="text-[11px] uppercase tracking-[0.14em] dynamic-text-muted">
                        {[
                          yearOf(c.issueDate),
                          c.expiryDate && `expires ${yearOf(c.expiryDate)}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      {c.credentialUrl && (
                        <a
                          href={c.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] dynamic-text-muted"
                        >
                          Verify <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {awards.length > 0 && (
            <div>
              <h3 className="mb-6 text-[10px] font-bold uppercase tracking-[0.26em] dynamic-secondary-text">
                Achievements
              </h3>
              <div className="space-y-4">
                {awards.map((a, i) => (
                  <motion.div
                    key={a.title || i}
                    {...RISE}
                    className="border-l-4 pl-5"
                    style={{ borderColor: "var(--primary)" }}
                  >
                    <h4 className="font-bold leading-snug tracking-tight dynamic-text">
                      {a.title}
                    </h4>
                    {a.organization && (
                      <p className="text-sm font-medium dynamic-primary-text">{a.organization}</p>
                    )}
                    {a.date && (
                      <p className="text-[11px] uppercase tracking-[0.14em] dynamic-text-muted">
                        {yearOf(a.date)}
                      </p>
                    )}
                    {a.description && (
                      <p className="mt-2 text-sm leading-relaxed dynamic-text-muted">
                        {a.description}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function TestimonialsBlock({ testimonials, merged, heading }) {
  const [index, setIndex] = useState(0);
  if (!testimonials || testimonials.length === 0) return null;
  const sorted = [...testimonials].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const t = sorted[index % sorted.length];

  return (
    <section
      id="testimonials"
      data-section="testimonials"
      data-radius={merged.borderRadius}
      className="nesh-section dynamic-bg"
    >
      <div className="mx-auto max-w-[900px]">
        <SectionHead label="Testimonials" title={heading} align="center" />

        <div className="mt-14 border p-8 dynamic-card-border dynamic-card-bg dynamic-radius md:p-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <div className="flex items-start justify-between gap-5">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center dynamic-primary-bg dynamic-radius"
                  style={{ color: "var(--accent)" }}
                  aria-hidden
                >
                  <Quote size={20} fill="currentColor" />
                </span>
                {t.rating ? (
                  <div className="flex gap-1" aria-label={`Rated ${t.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={
                          i < t.rating ? "dynamic-primary-text fill-current" : "opacity-20"
                        }
                      />
                    ))}
                  </div>
                ) : null}
              </div>

              {t.message && (
                <p className="mt-7 text-[clamp(1.15rem,2.6vw,1.75rem)] font-medium leading-snug tracking-tight dynamic-text">
                  “{t.message}”
                </p>
              )}

              <div className="mt-8 flex items-center gap-4 border-t pt-6 nesh-rule">
                {t.avatar ? (
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                    <SafeImage
                      src={t.avatar}
                      alt={t.name || ""}
                      fill
                      className="object-cover"
                      fallback={<Lettermark value={t.name} className="h-12 w-12 !rounded-full" />}
                    />
                  </span>
                ) : (
                  <Lettermark value={t.name} className="h-12 w-12 shrink-0 !rounded-full" />
                )}
                <div>
                  {t.name && (
                    <p className="text-sm font-bold uppercase tracking-[0.12em] dynamic-text">
                      {t.name}
                    </p>
                  )}
                  {(t.role || t.company) && (
                    <p className="text-xs dynamic-text-muted">
                      {[t.role, t.company].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {sorted.length > 1 && (
          <div className="mt-8 flex items-center justify-center gap-5">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => setIndex((i) => (i - 1 + sorted.length) % sorted.length)}
              className="nesh-pill flex h-11 w-11 items-center justify-center dynamic-text dynamic-radius"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex gap-2">
              {sorted.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to testimonial ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index % sorted.length ? "w-7 dynamic-primary-bg" : "w-1.5"
                  }`}
                  style={
                    i === index % sorted.length
                      ? undefined
                      : { background: "color-mix(in srgb, var(--text) 20%, transparent)" }
                  }
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => setIndex((i) => (i + 1) % sorted.length)}
              className="nesh-pill flex h-11 w-11 items-center justify-center dynamic-text dynamic-radius"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function ContactBlock({
  profile,
  socialLinks,
  contactForm,
  portfolioId,
  merged,
  heading,
}) {
  if (!profile && !contactForm?.isEnabled) return null;
  const year = new Date().getFullYear();
  const customEntries = Array.isArray(socialLinks?.customLinks)
    ? socialLinks.customLinks
    : [];

  return (
    <section
      id="contact"
      data-section="contact"
      data-radius={merged.borderRadius}
      className="nesh-section dynamic-bg"
    >
      <div className="mx-auto max-w-[1100px]">
        <div className="text-center">
          <h2
            data-nesh="lines"
            className="nesh-display dynamic-text"
            style={{ fontSize: "clamp(2.5rem, 9vw, 6rem)" }}
          >
            {heading}
          </h2>
          {profile?.tagline && (
            <p
              data-nesh="lines"
              data-nesh-delay="0.2"
              className="mx-auto mt-5 max-w-lg text-base leading-relaxed dynamic-text-muted"
            >
              {profile.tagline}
            </p>
          )}
        </div>

        <div className="mt-14 grid gap-3 sm:grid-cols-2">
          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              className="nesh-pill flex items-center gap-3 px-5 py-4 text-sm dynamic-text dynamic-radius"
            >
              <Mail size={16} className="shrink-0 dynamic-primary-text" />
              <span className="truncate">{profile.email}</span>
            </a>
          )}
          {profile?.phone && (
            <a
              href={`tel:${String(profile.phone).replace(/[^\d+]/g, "")}`}
              className="nesh-pill flex items-center gap-3 px-5 py-4 text-sm dynamic-text dynamic-radius"
            >
              <Phone size={16} className="shrink-0 dynamic-primary-text" />
              <span className="truncate">{profile.phone}</span>
            </a>
          )}
          {profile?.location && (
            <span className="nesh-pill flex items-center gap-3 px-5 py-4 text-sm dynamic-text dynamic-radius">
              <MapPin size={16} className="shrink-0 dynamic-primary-text" />
              <span className="truncate">{profile.location}</span>
            </span>
          )}
          {profile?.website && (
            <a
              href={profile.website}
              target="_blank"
              rel="noreferrer"
              className="nesh-pill flex items-center gap-3 px-5 py-4 text-sm dynamic-text dynamic-radius"
            >
              <ExternalLink size={16} className="shrink-0 dynamic-primary-text" />
              <span className="truncate">
                {String(profile.website).replace(/^https?:\/\//, "")}
              </span>
            </a>
          )}
        </div>

        {profile?.resumeUrl && (
          <div className="mt-6 text-center">
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer"
              data-analytics-event="resume_download"
              data-analytics-label="Contact — Download CV"
              className="nesh-cta inline-flex items-center gap-2 px-7 py-3.5 text-[11px] uppercase tracking-[0.2em] dynamic-radius"
            >
              <Download size={14} />
              Download CV
            </a>
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
          {Object.keys(SOCIAL_META).map((key) => {
            const href = socialLinks?.[key];
            if (!href) return null;
            const meta = SOCIAL_META[key];
            return (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={meta.label}
                title={meta.label}
                className="nesh-pill flex h-11 w-11 items-center justify-center dynamic-text-muted transition hover:opacity-70 dynamic-radius"
              >
                <SavedMedia value={meta.icon} label={meta.label} size={16} />
              </a>
            );
          })}
          {customEntries.map((entry, i) => (
            <a
              key={`${entry?.label || "custom"}-${i}`}
              href={entry?.url}
              target="_blank"
              rel="noreferrer"
              aria-label={entry?.label || "External profile"}
              title={entry?.label}
              className="nesh-pill flex h-11 items-center gap-2 px-4 text-xs font-semibold dynamic-text-muted dynamic-radius"
            >
              <SavedMedia
                value={entry?.icon}
                label={entry?.label}
                size={15}
                fallback={<ExternalLink size={14} />}
              />
              {entry?.label}
            </a>
          ))}
        </div>

        {contactForm?.isEnabled && contactForm?.fields?.length > 0 && (
          <div className="mx-auto mt-16 max-w-2xl border p-6 dynamic-card-border dynamic-card-bg dynamic-radius md:p-10">
            <ContactFormRenderer portfolioId={portfolioId} contactForm={contactForm} />
          </div>
        )}

        {profile?.name && (
          <p
            data-nesh="lines"
            className="nesh-display mt-24 select-none text-center leading-[0.8] dynamic-text"
            style={{ fontSize: "clamp(3rem, 16vw, 12rem)", opacity: 0.12 }}
            aria-hidden
          >
            {profile.name}
          </p>
        )}

        <p className="mt-10 border-t pt-8 text-center text-[10px] uppercase tracking-[0.24em] dynamic-text-muted nesh-rule">
          © {year} {profile?.name || "Portfolio"}
        </p>
      </div>
    </section>
  );
}
