// @ts-nocheck
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import Image from "next/image";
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

const ease = [0.22, 1, 0.36, 1];

function galleryOf(p) {
  const list = [p?.thumbnail, ...(Array.isArray(p?.images) ? p.images : [])];
  return Array.from(new Set(list.filter(Boolean)));
}

function yearOf(d) {
  if (!d) return "";
  return String(d).split("-")[0];
}

function SafeImage({ src, alt = "", fallback = null, className = "", ...props }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      fallback || (
        <div
          className={`absolute inset-0 flex items-center justify-center bg-white/5 ${className}`}
          aria-hidden
        >
          <span className="text-xs uppercase tracking-[0.3em] opacity-30">—</span>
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
      {...props}
    />
  );
}

function AmbientBackground({ showBlobs, showDots }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {showBlobs && (
        <>
          <div
            className="absolute -left-[12%] -top-[12%] h-[52vw] w-[52vw] rounded-full opacity-55 blur-[80px]"
            style={{ background: "color-mix(in srgb, var(--hero-glow) 55%, transparent)" }}
          />
          <div
            className="absolute right-[-10%] top-[36%] h-[42vw] w-[42vw] rounded-full opacity-45 blur-[80px]"
            style={{ background: "color-mix(in srgb, var(--primary) 28%, transparent)" }}
          />
          <div
            className="absolute bottom-[-18%] left-[36%] h-[48vw] w-[48vw] rounded-full opacity-35 blur-[80px]"
            style={{ background: "color-mix(in srgb, var(--secondary) 30%, transparent)" }}
          />
        </>
      )}
      {showDots && (
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, #000 30%, transparent 75%)",
          }}
        />
      )}
    </div>
  );
}

function GalleryLightbox({ images, index, onClose, onPrev, onNext, title }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, onPrev, onNext]);

  const src = images[index];
  if (!src) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title || "Gallery"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white"
      >
        <X size={18} />
      </button>
      <button
        type="button"
        aria-label="Previous"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white md:left-6"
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
        className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white md:right-6"
      >
        <ChevronRight size={20} />
      </button>
      <div
        className="relative h-[70vh] w-full max-w-5xl"
        onClick={(e) => e.stopPropagation()}
      >
        <SafeImage
          src={src}
          alt={title || `Image ${index + 1}`}
          fill
          unoptimized
          className="object-contain"
        />
      </div>
      <p className="absolute bottom-6 left-0 right-0 text-center text-xs uppercase tracking-[0.25em] text-white/45">
        {index + 1} / {images.length}
      </p>
    </motion.div>
  );
}

export function NimbusTemplateView({
  portfolio,
  customization = {},
  isDarkMode = true,
  previewViewport = null,
}) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const logoUrl = resolvePortfolioLogo(portfolio);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const nav = resolveNavbar(
    portfolio?.navbar || {},
    portfolio,
    buildAutoNavLinks(portfolio)
  );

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
  const titles = portfolio?.sectionTitles || {};
  const heading = (id, fallback) => getSectionTitle(titles, id, fallback);

  const fontFamily =
    merged.fontFamily === "Outfit"
      ? "'Outfit', sans-serif"
      : merged.fontFamily === "Space Grotesk"
        ? "'Space Grotesk', sans-serif"
        : merged.fontFamily === "Plus Jakarta Sans"
          ? "'Plus Jakarta Sans', sans-serif"
          : merged.fontFamily === "DM Sans"
            ? "'DM Sans', sans-serif"
            : "'Inter', system-ui, sans-serif";

  const sectionMap = {
    hero: (
      <HeroBlock
        key="hero"
        profile={portfolio?.profile}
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
        heading={heading("about", "About")}
      />
    ),
    skills: (
      <SkillsBlock
        key="skills"
        skills={portfolio?.skills}
        merged={merged}
        heading={heading("skills", "Craft")}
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
        heading={heading("publications", "Features")}
      />
    ),
    services: (
      <ServicesBlock
        key="services"
        services={portfolio?.services}
        merged={merged}
        heading={heading("services", "Services")}
      />
    ),
    experience: (
      <ExperienceBlock
        key="experience"
        experience={portfolio?.experience}
        merged={merged}
        heading={heading("experience", "Experience")}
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
        heading={heading("contact", "Let's talk")}
      />
    ),
  };

  const clamp =
    previewViewport === "mobile"
      ? "max-w-[400px] mx-auto overflow-x-hidden"
      : "";

  return (
    <div
      className={`min-h-screen antialiased relative overflow-x-hidden ${clamp}`}
      style={{
        fontFamily,
        backgroundColor: merged.backgroundColor,
        color: merged.textColor,
      }}
      data-dark={isDarkMode ? "true" : "false"}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&family=Outfit:wght@300;400;500&family=Plus+Jakarta+Sans:wght@300;400;500;600&family=Space+Grotesk:wght@300;400;500&display=swap');
        :root{
          --primary:${merged.primaryColor};
          --secondary:${merged.secondaryColor};
          --accent:${merged.accentColor};
          --bg:${merged.backgroundColor};
          --text:${merged.textColor};
          --text-muted:${merged.textSecondaryColor};
          --card-bg:${merged.cardBackgroundColor};
          --card-border:${merged.cardBorderColor};
          --soft-surface:${merged.softSurfaceColor};
          --hero-glow:${merged.heroGlowColor};
          --radius:${merged.borderRadius};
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
        .dynamic-radius{border-radius:var(--radius)!important}
        .nimbus-glass{
          background:var(--card-bg);
          border:1px solid var(--card-border);
          border-radius:var(--radius);
          box-shadow:0 10px 28px -20px rgba(15,23,42,.24), inset 0 1px 0 #fff;
          backdrop-filter:blur(14px);
        }
        .nimbus-mono{font-family:'JetBrains Mono',ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;font-size:.72rem;font-weight:500}
        .nimbus-section{position:relative;z-index:10;padding:clamp(3.5rem,7vw,5.5rem) clamp(1.25rem,4vw,3rem)}
        .nimbus-title{font-weight:300;letter-spacing:-0.045em;line-height:1.05}
        #contact form input,
        #contact form textarea,
        #contact form select{
          background-color:var(--soft-surface)!important;
          border-color:color-mix(in srgb, var(--text-muted) 35%, transparent)!important;
          color:var(--text)!important;
          border-radius:calc(var(--radius) / 2);
        }
        #contact form input::placeholder,
        #contact form textarea::placeholder{color:var(--text-muted)!important;opacity:.8}
        #contact form input:focus,
        #contact form textarea:focus,
        #contact form select:focus{
          border-color:var(--primary)!important;
          box-shadow:0 0 0 3px color-mix(in srgb, var(--primary) 18%, transparent)!important;
        }
        #contact form label{color:var(--text)!important}
        #contact form button[type="submit"]{background-color:var(--primary)!important;color:#fff!important;border-radius:9999px!important}
        #contact form label[class*="border-dashed"]{
          border-color:color-mix(in srgb, var(--text-muted) 35%, transparent)!important;
          background-color:var(--soft-surface)!important;
        }
        #contact form input[type="radio"],
        #contact form input[type="checkbox"]{accent-color:var(--primary)}
        @media (prefers-reduced-motion: reduce){
          *,*::before,*::after{animation:none!important;transition:none!important}
        }
      `}</style>

      <AmbientBackground
        showBlobs={merged.showAmbientBlobs}
        showDots={merged.showDotGrid}
      />

      <header className="fixed inset-x-0 top-0 z-50 pt-5">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div
            className={`nimbus-glass flex items-center justify-between gap-4 rounded-full px-3 py-2.5 pl-4 transition ${
              scrolled ? "shadow-lg" : ""
            }`}
          >
          <button
            type="button"
            onClick={() => scrollToSection("hero")}
            className="flex items-center gap-3 min-w-0"
            aria-label={nav.logoText || "Home"}
          >
            {!logoFailed && (
              <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-blue-100 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoUrl}
                  alt=""
                  className="h-full w-full object-contain p-1"
                  onError={() => setLogoFailed(true)}
                />
              </span>
            )}
            <span className="truncate text-sm font-medium tracking-tight dynamic-text">
              {nav.logoText}
            </span>
          </button>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {nav.navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link)}
                className="text-sm dynamic-text-muted transition hover:dynamic-primary-text"
                style={{ opacity: 0.9 }}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {nav.showCta && nav.ctaLabel && (
              <button
                type="button"
                onClick={() => handleNav({ href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab })}
                data-analytics-event="contact_click"
                data-analytics-label="Nav — CTA"
                className="hidden dynamic-primary-bg rounded-full px-4 py-2 text-xs font-medium text-white md:inline-flex"
              >
                {nav.ctaLabel}
              </button>
            )}
            <button
              type="button"
              className="rounded-full border border-slate-200 bg-white p-2 md:hidden dynamic-text"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
          </div>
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
              className="absolute right-6 top-6 p-2 dynamic-text"
              onClick={() => setMenuOpen(false)}
            >
              <X size={28} strokeWidth={1} />
            </button>
            <div className="flex flex-col items-center gap-7">
              {nav.navLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link)}
                  className="nimbus-title text-3xl tracking-[0.12em] dynamic-text"
                >
                  {link.label}
                </button>
              ))}
              {nav.showCta && nav.ctaLabel && (
                <button
                  type="button"
                  onClick={() =>
                    handleNav({ href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab })
                  }
                  data-analytics-event="contact_click"
                  data-analytics-label="Mobile Nav — CTA"
                  className="mt-4 dynamic-primary-bg px-8 py-3 text-sm uppercase tracking-[0.2em] text-white dynamic-radius"
                >
                  {nav.ctaLabel}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        {sectionsToRender.map((id) =>
          isSectionVisible(portfolio?.sectionVisibility, id)
            ? sectionMap[id]
            : null
        )}
      </main>
    </div>
  );
}

export default NimbusTemplateView;

/* ─── Sections ───────────────────────────────────────────────────── */

function HeroBlock({ profile, projects, scrollToSection, merged }) {
  if (!profile) return null;
  const hasSignal =
    profile.name ||
    profile.headline ||
    profile.tagline ||
    profile.avatar ||
    projects?.[0]?.thumbnail;
  if (!hasSignal) return null;

  const heroImg = profile.avatar || projects?.[0]?.thumbnail;

  return (
    <section
      id="hero"
      data-section="hero"
      className="relative z-10 flex min-h-[100svh] items-center overflow-hidden"
    >
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 pb-16 pt-32 md:grid-cols-[1.05fr_0.95fr] md:px-10 md:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease }}
        >
          {profile.availability && (
            <div className="nimbus-glass mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1.5 dynamic-primary-text">
              <span className="nimbus-mono !normal-case tracking-[0.08em]">
                {profile.availability}
              </span>
            </div>
          )}
          {profile.name && (
            <h1 className="nimbus-title text-[clamp(2.75rem,7vw,5rem)] dynamic-text">
              {profile.name}
            </h1>
          )}
          {(profile.headline || profile.tagline) && (
            <p className="mt-4 max-w-xl text-lg font-light leading-relaxed dynamic-text-muted md:text-xl">
              {profile.tagline || profile.headline}
            </p>
          )}
          {profile.headline && profile.tagline && (
            <p className="nimbus-mono mt-3 dynamic-primary-text">{profile.headline}</p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              data-analytics-event="contact_click"
              data-analytics-label="Hero — Get in touch"
              className="dynamic-primary-bg rounded-full px-6 py-3 text-sm font-medium text-white shadow-[0_10px_24px_rgba(59,130,246,0.26)]"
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
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm dynamic-text shadow-sm"
              >
                <Download size={14} />
                Download CV
              </a>
            )}
          </div>

          {profile.languages?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {profile.languages.map((lang, i) => (
                <span
                  key={i}
                  className="rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs dynamic-text-muted"
                >
                  {lang.name}
                  {lang.level ? ` · ${lang.level}` : ""}
                </span>
              ))}
            </div>
          )}
          {profile.location && (
            <div className="mt-5 flex items-center gap-2 text-sm dynamic-text-muted">
              <MapPin size={14} />
              {profile.location}
            </div>
          )}
        </motion.div>

        {heroImg && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease }}
            className="nimbus-glass relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden p-2 md:max-w-none"
          >
            <div className="relative h-full w-full overflow-hidden rounded-[calc(var(--radius)-0.5rem)]">
              <SafeImage
                src={heroImg}
                alt={profile.name || "Portrait"}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

function AboutBlock({ about, profile, merged, heading }) {
  if (!about) return null;
  const img = about.aboutImage || profile?.avatar;
  const has =
    about.summary ||
    about.description ||
    img ||
    (about.highlights && about.highlights.length > 0) ||
    about.yearsOfExperience;
  if (!has) return null;

  return (
    <section id="about" data-section="about" className="nimbus-section dynamic-bg">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 md:items-center md:gap-16">
        {img && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative aspect-[4/5] overflow-hidden dynamic-radius"
          >
            <SafeImage src={img} alt={heading} fill unoptimized className="object-cover" />
            {about.yearsOfExperience != null && about.yearsOfExperience !== "" && (
              <div className="absolute bottom-4 right-4 border border-white/15 bg-black/70 px-5 py-4 backdrop-blur-sm">
                <p className="text-3xl font-medium dynamic-primary-text">
                  {about.yearsOfExperience}+
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/55">Years</p>
              </div>
            )}
          </motion.div>
        )}
        <div className={img ? "" : "md:col-span-2 max-w-3xl mx-auto text-center"}>
          <h2 className="nimbus-title text-[clamp(2.5rem,6vw,4.5rem)] dynamic-text">{heading}</h2>
          {about.summary && (
            <p className="mt-6 text-xl font-light italic leading-relaxed dynamic-primary-text md:text-2xl">
              “{about.summary}”
            </p>
          )}
          {about.description && (
            <div className="mt-8 space-y-4 text-base font-light leading-relaxed dynamic-text-muted md:text-lg">
              {about.description.split("\n\n").map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}
          {about.highlights?.length > 0 && (
            <ul className="mt-10 space-y-3 border-t dynamic-card-border pt-8">
              {about.highlights.map((h, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 text-sm uppercase tracking-[0.16em] dynamic-text-muted"
                >
                  {h.icon && (
                    <SavedMedia value={h.icon} label={h.text} size={18} />
                  )}
                  <span>{h.text}</span>
                </li>
              ))}
            </ul>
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

  return (
    <section id="skills" data-section="skills" className="nimbus-section dynamic-bg">
      <div className="mx-auto max-w-6xl">
        <h2 className="nimbus-title mb-14 text-center text-[clamp(2.5rem,6vw,4.5rem)] dynamic-text">
          {heading}
        </h2>
        <div className="grid gap-12 md:grid-cols-2">
          {Object.entries(groups).map(([cat, items]) => (
            <div key={cat}>
              <h3 className="mb-6 text-[11px] uppercase tracking-[0.28em] dynamic-secondary-text">
                {cat}
              </h3>
              <ul className="space-y-5">
                {items.map((s, i) => (
                  <li key={s.name || i} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {s.icon && (
                          <SavedMedia value={s.icon} label={s.name} size={18} />
                        )}
                        <span className="text-lg font-light dynamic-text">{s.name}</span>
                      </div>
                      {typeof s.level === "string" && s.level && (
                        <span className="text-xs uppercase tracking-[0.16em] dynamic-text-muted">
                          {s.level}
                        </span>
                      )}
                    </div>
                    {typeof s.level === "number" && (
                      <div className="h-px w-full bg-white/10">
                        <div
                          className="h-px dynamic-primary-bg"
                          style={{ width: `${Math.max(0, Math.min(100, s.level))}%` }}
                        />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectsBlock({ projects, merged, heading }) {
  const [filter, setFilter] = useState("All");
  const [lb, setLb] = useState(null);

  if (!projects || projects.length === 0) return null;
  const sorted = [...projects].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const cats = [
    "All",
    ...Array.from(new Set(sorted.map((p) => p.category).filter(Boolean))),
  ];
  const filtered =
    filter === "All" ? sorted : sorted.filter((p) => p.category === filter);

  const openGallery = (project, start = 0) => {
    const imgs = galleryOf(project);
    if (!imgs.length) return;
    setLb({ images: imgs, index: start, title: project.title, project });
  };

  return (
    <section id="projects" data-section="projects" className="nimbus-section dynamic-bg">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="nimbus-title text-[clamp(2.5rem,6vw,4.5rem)] dynamic-text">
            {heading}
          </h2>
          {cats.length > 2 && (
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] transition ${
                    filter === c
                      ? "dynamic-primary-bg text-white"
                      : "border border-white/15 dynamic-text-muted"
                  } dynamic-radius`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, i) => {
            const imgs = galleryOf(p);
            const cover = imgs[0];
            const rest = imgs.slice(1);
            return (
              <article
                key={`${p.slug || p.title}-${i}`}
                className={`group relative overflow-hidden dynamic-card-bg dynamic-radius ${
                  p.featured ? "sm:col-span-2 lg:col-span-2" : ""
                }`}
              >
                <button
                  type="button"
                  className={`relative block w-full overflow-hidden ${
                    p.featured ? "aspect-[16/10]" : "aspect-video"
                  }`}
                  onClick={() => openGallery(p, 0)}
                  data-analytics-event="project_click"
                  data-analytics-label={`Project — ${p.title}`}
                  aria-label={`Open ${p.title}`}
                >
                  {cover && (
                    <SafeImage
                      src={cover}
                      alt={p.title}
                      fill
                      unoptimized
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  )}
                  {p.featured && (
                    <span className="pointer-events-none absolute left-4 top-4 border border-white/20 bg-black/55 px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                      Featured
                    </span>
                  )}
                  {p.mediaType === "video" && (
                    <span className="pointer-events-none absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-sm">
                      <Play size={20} className="ml-0.5" fill="currentColor" />
                    </span>
                  )}
                  {imgs.length > 1 && (
                    <span className="pointer-events-none absolute bottom-3 right-3 border border-white/15 bg-black/55 px-2 py-1 text-[10px] tracking-[0.16em] text-white/80">
                      {imgs.length} frames
                    </span>
                  )}
                </button>

                <div className="space-y-3 p-5">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em] dynamic-text-muted">
                    {p.category && (
                      <span className="dynamic-accent-text">{p.category}</span>
                    )}
                    {(p.startDate || p.endDate) && (
                      <span>
                        {yearOf(p.startDate)}
                        {p.endDate ? ` — ${yearOf(p.endDate)}` : ""}
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl font-medium dynamic-text">{p.title}</h3>
                  {p.description && (
                    <p className="text-sm font-light leading-relaxed dynamic-text-muted">
                      {p.description}
                    </p>
                  )}
                  {(p.client || p.role) && (
                    <p className="text-xs tracking-wide dynamic-text-muted">
                      {[p.client && `Client: ${p.client}`, p.role].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {p.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {p.tags.map((t) => (
                        <span
                          key={t}
                          className="border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] dynamic-text-muted"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {p.technologies?.length > 0 && (
                    <div className="flex flex-wrap gap-3">
                      {p.technologies.map((tech, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 text-xs dynamic-text-muted"
                        >
                          {tech.icon && (
                            <SavedMedia value={tech.icon} label={tech.name} size={14} />
                          )}
                          {tech.name}
                        </span>
                      ))}
                    </div>
                  )}
                  {rest.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pt-1">
                      {rest.map((src, i) => (
                        <button
                          key={src}
                          type="button"
                          className="relative h-12 w-16 shrink-0 overflow-hidden border dynamic-card-border"
                          onClick={() => openGallery(p, i + 1)}
                          data-analytics-event="project_click"
                          data-analytics-label={`Gallery — ${p.title}`}
                          aria-label={`Open image ${i + 2}`}
                        >
                          <SafeImage
                            src={src}
                            alt=""
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-4 pt-1 text-[11px] uppercase tracking-[0.16em]">
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 dynamic-primary-text"
                      >
                        Live <ArrowUpRight size={12} />
                      </a>
                    )}
                    {p.githubUrl && (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 dynamic-text-muted"
                      >
                        Code <ExternalLink size={12} />
                      </a>
                    )}
                    {p.videoUrl && (
                      <a
                        href={p.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 dynamic-text-muted"
                      >
                        Video <Play size={12} />
                      </a>
                    )}
                    {p.externalUrl && !p.liveUrl && (
                      <a
                        href={p.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 dynamic-text-muted"
                      >
                        Link <ExternalLink size={12} />
                      </a>
                    )}
                    {p.caseStudy && (
                      <span className="dynamic-text-muted">{p.caseStudy}</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {lb && (
          <GalleryLightbox
            images={lb.images}
            index={lb.index}
            title={lb.title}
            onClose={() => setLb(null)}
            onPrev={() =>
              setLb((c) => ({
                ...c,
                index: (c.index - 1 + c.images.length) % c.images.length,
              }))
            }
            onNext={() =>
              setLb((c) => ({
                ...c,
                index: (c.index + 1) % c.images.length,
              }))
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
    <section id="publications" data-section="publications" className="nimbus-section dynamic-bg">
      <div className="mx-auto max-w-6xl">
        <h2 className="nimbus-title mb-12 text-[clamp(2.5rem,6vw,4.5rem)] dynamic-text">
          {heading}
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((pub, i) => {
            const inner = (
              <>
                {pub.thumbnail && (
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <SafeImage
                      src={pub.thumbnail}
                      alt={pub.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="space-y-2 p-5">
                  <div className="flex justify-between gap-2 text-[10px] uppercase tracking-[0.18em] dynamic-text-muted">
                    {pub.publisher && <span className="dynamic-primary-text">{pub.publisher}</span>}
                    {pub.date && <span>{yearOf(pub.date)}</span>}
                  </div>
                  <h3 className="text-xl dynamic-text">{pub.title}</h3>
                  {pub.author && (
                    <p className="text-xs dynamic-text-muted">{pub.author}</p>
                  )}
                  {pub.description && (
                    <p className="text-sm font-light dynamic-text-muted">{pub.description}</p>
                  )}
                </div>
              </>
            );
            const cls =
              "block overflow-hidden border dynamic-card-border dynamic-card-bg dynamic-radius transition hover:opacity-90";
            return pub.url ? (
              <a
                key={pub.title || i}
                href={pub.url}
                target="_blank"
                rel="noreferrer"
                className={cls}
              >
                {inner}
              </a>
            ) : (
              <div key={pub.title || i} className={cls}>
                {inner}
              </div>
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
    <section id="services" data-section="services" className="nimbus-section dynamic-bg">
      <div className="mx-auto max-w-6xl">
        <h2 className="nimbus-title mb-12 text-center text-[clamp(2.5rem,6vw,4.5rem)] dynamic-text">
          {heading}
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {sorted.map((s, i) => (
            <div
              key={s.title || i}
              className="flex flex-col border dynamic-card-border dynamic-card-bg p-8 dynamic-radius"
            >
              {s.icon && (
                <div className="mb-5">
                  <SavedMedia value={s.icon} label={s.title} size={28} />
                </div>
              )}
              <h3 className="text-2xl dynamic-text">{s.title}</h3>
              {s.description && (
                <p className="mt-3 flex-grow text-sm font-light leading-relaxed dynamic-text-muted">
                  {s.description}
                </p>
              )}
              <div className="mt-8 border-t dynamic-card-border pt-5">
                {(s.price || s.priceUnit) && (
                  <p className="mb-2 text-2xl dynamic-text">
                    {s.price}
                    {s.priceUnit && (
                      <span className="ml-2 text-xs uppercase tracking-[0.16em] dynamic-text-muted">
                        {s.priceUnit}
                      </span>
                    )}
                  </p>
                )}
                {s.timeline && (
                  <p className="mb-4 text-xs uppercase tracking-[0.16em] dynamic-text-muted">
                    {s.timeline}
                  </p>
                )}
                {s.ctaUrl && (
                  <a
                    href={s.ctaUrl}
                    data-analytics-event="service_click"
                    data-analytics-label={`Service — ${s.title}`}
                    className="inline-block text-[11px] uppercase tracking-[0.2em] dynamic-primary-text"
                  >
                    Inquire →
                  </a>
                )}
              </div>
            </div>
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
    <section id="experience" data-section="experience" className="nimbus-section dynamic-bg">
      <div className="mx-auto max-w-5xl">
        <h2 className="nimbus-title mb-14 text-[clamp(2.5rem,6vw,4.5rem)] dynamic-text">
          {heading}
        </h2>
        <div className="space-y-12">
          {sorted.map((exp, i) => (
            <div
              key={exp.company + exp.role + i}
              className="grid gap-4 border-b dynamic-card-border pb-10 md:grid-cols-[140px_1fr]"
            >
              <div className="text-xs uppercase tracking-[0.18em] dynamic-text-muted">
                {yearOf(exp.startDate)} —{" "}
                {exp.currentlyWorking ? "Present" : yearOf(exp.endDate)}
                {exp.type && (
                  <span className="mt-2 block opacity-70">{exp.type}</span>
                )}
              </div>
              <div>
                <div className="flex items-start gap-3">
                  {exp.logo ? (
                    <span className="relative mt-1 h-10 w-10 shrink-0 overflow-hidden dynamic-radius">
                      <SafeImage
                        src={exp.logo}
                        alt={exp.company || ""}
                        fill
                        unoptimized
                        className="object-contain"
                      />
                    </span>
                  ) : (
                    <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center border border-white/10 text-xs dynamic-text-muted">
                      {(exp.company || "?")[0]}
                    </span>
                  )}
                  <div>
                    <h3 className="text-xl dynamic-text">{exp.role}</h3>
                    <p className="dynamic-primary-text">{exp.company}</p>
                    {exp.location && (
                      <p className="text-xs dynamic-text-muted">{exp.location}</p>
                    )}
                  </div>
                </div>
                {exp.description && (
                  <p className="mt-4 text-sm font-light leading-relaxed dynamic-text-muted">
                    {exp.description}
                  </p>
                )}
                {exp.achievements?.length > 0 && (
                  <ul className="mt-4 list-disc space-y-1 pl-5 text-sm dynamic-text-muted">
                    {exp.achievements.map((a, j) => (
                      <li key={j}>{a}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EducationBlock({ education, merged, heading }) {
  if (!education || education.length === 0) return null;
  const sorted = [...education].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section id="education" data-section="education" className="nimbus-section dynamic-bg">
      <div className="mx-auto max-w-5xl">
        <h2 className="nimbus-title mb-14 text-[clamp(2.5rem,6vw,4.5rem)] dynamic-text">
          {heading}
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {sorted.map((ed, i) => (
            <div
              key={ed.institution + i}
              className="border dynamic-card-border dynamic-card-bg p-6 dynamic-radius"
            >
              <div className="flex gap-3">
                {ed.logo ? (
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden">
                    <SafeImage
                      src={ed.logo}
                      alt=""
                      fill
                      unoptimized
                      className="object-contain"
                    />
                  </span>
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/10 text-xs">
                    {(ed.institution || "?")[0]}
                  </span>
                )}
                <div>
                  <h3 className="text-lg dynamic-text">
                    {[ed.degree, ed.field].filter(Boolean).join(" · ")}
                  </h3>
                  <p className="dynamic-primary-text">{ed.institution}</p>
                  <p className="text-xs dynamic-text-muted">
                    {[yearOf(ed.startDate), yearOf(ed.endDate)].filter(Boolean).join(" — ")}
                    {ed.location ? ` · ${ed.location}` : ""}
                  </p>
                  {ed.grade && (
                    <p className="mt-1 text-xs dynamic-text-muted">{ed.grade}</p>
                  )}
                  {ed.description && (
                    <p className="mt-3 text-sm font-light dynamic-text-muted">
                      {ed.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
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
  const achs = Array.isArray(achievements)
    ? [...achievements].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];
  if (!certs.length && !achs.length) return null;

  return (
    <section id="credentials" data-section="credentials" className="nimbus-section dynamic-bg">
      <div className="mx-auto max-w-5xl">
        <h2 className="nimbus-title mb-14 text-[clamp(2.5rem,6vw,4.5rem)] dynamic-text">
          {heading}
        </h2>
        <div className="grid gap-10 md:grid-cols-2">
          {certs.length > 0 && (
            <div className="space-y-5">
              {certs.map((c, i) => (
                <div
                  key={c.title || i}
                  className="flex gap-3 border-b dynamic-card-border pb-5"
                >
                  {c.logo ? (
                    <span className="relative h-10 w-10 shrink-0 overflow-hidden">
                      <SafeImage
                        src={c.logo}
                        alt=""
                        fill
                        unoptimized
                        className="object-contain"
                      />
                    </span>
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/10 text-xs">
                      {(c.issuer || c.title || "?")[0]}
                    </span>
                  )}
                  <div>
                    <h3 className="dynamic-text">{c.title}</h3>
                    {c.issuer && (
                      <p className="text-sm dynamic-primary-text">{c.issuer}</p>
                    )}
                    <p className="text-xs dynamic-text-muted">
                      {[yearOf(c.issueDate), c.expiryDate && `exp ${yearOf(c.expiryDate)}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {c.credentialUrl && (
                      <a
                        href={c.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs dynamic-accent-text"
                      >
                        Credential <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          {achs.length > 0 && (
            <div className="space-y-5">
              {achs.map((a, i) => (
                <div key={a.title || i} className="border-b dynamic-card-border pb-5">
                  <h3 className="dynamic-text">{a.title}</h3>
                  {a.organization && (
                    <p className="text-sm dynamic-primary-text">{a.organization}</p>
                  )}
                  {a.date && (
                    <p className="text-xs dynamic-text-muted">{yearOf(a.date)}</p>
                  )}
                  {a.description && (
                    <p className="mt-2 text-sm font-light dynamic-text-muted">
                      {a.description}
                    </p>
                  )}
                </div>
              ))}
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
    <section id="testimonials" data-section="testimonials" className="nimbus-section dynamic-bg">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="mb-10 text-[11px] uppercase tracking-[0.3em] dynamic-text-muted">
          {heading}
        </h2>
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35 }}
          >
            {t.rating ? (
              <div className="mb-6 flex justify-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={
                      i < t.rating
                        ? "dynamic-accent-text fill-current"
                        : "opacity-20"
                    }
                  />
                ))}
              </div>
            ) : null}
            {t.message && (
              <p className="nimbus-title text-[clamp(1.5rem,3.5vw,2.4rem)] font-light italic leading-snug dynamic-text">
                “{t.message}”
              </p>
            )}
            <div className="mt-8 flex flex-col items-center gap-3">
              {t.avatar && (
                <span className="relative h-14 w-14 overflow-hidden rounded-full">
                  <SafeImage
                    src={t.avatar}
                    alt={t.name || ""}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </span>
              )}
              {t.name && (
                <p className="text-sm uppercase tracking-[0.2em] dynamic-text">{t.name}</p>
              )}
              {(t.role || t.company) && (
                <p className="text-xs dynamic-text-muted">
                  {[t.role, t.company].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
        {sorted.length > 1 && (
          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Previous"
              onClick={() => setIndex((i) => (i - 1 + sorted.length) % sorted.length)}
              className="flex h-10 w-10 items-center justify-center border border-white/15 dynamic-text"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => setIndex((i) => (i + 1) % sorted.length)}
              className="flex h-10 w-10 items-center justify-center border border-white/15 dynamic-text"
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
  const socialKeys = Object.keys(SOCIAL_META);

  return (
    <section id="contact" data-section="contact" className="nimbus-section dynamic-bg">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="nimbus-title text-[clamp(3rem,10vw,7rem)] leading-[0.9] dynamic-text">
          {heading}
        </h2>
        {profile?.name && (
          <p className="nimbus-mono mt-4 text-[clamp(1.8rem,4vw,3rem)] dynamic-text">
            {profile.name}
          </p>
        )}

        <div className="mt-14 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-12">
          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 text-sm dynamic-text-muted transition hover:opacity-100"
              style={{ opacity: 0.85 }}
            >
              <Mail size={16} />
              {profile.email}
            </a>
          )}
          {profile?.phone && (
            <a
              href={`tel:${String(profile.phone).replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 text-sm dynamic-text-muted"
            >
              <Phone size={16} />
              {profile.phone}
            </a>
          )}
          {profile?.location && (
            <span className="inline-flex items-center gap-2 text-sm dynamic-text-muted">
              <MapPin size={16} />
              {profile.location}
            </span>
          )}
          {profile?.website && (
            <a
              href={profile.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm dynamic-text-muted"
            >
              <ExternalLink size={16} />
              {profile.website.replace(/^https?:\/\//, "")}
            </a>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {socialKeys.map((key) => {
            const url = socialLinks?.[key];
            if (!url) return null;
            const meta = SOCIAL_META[key];
            return (
              <a
                key={key}
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={meta.label}
                title={meta.label}
                className="flex h-9 w-9 items-center justify-center border border-white/15 dynamic-text-muted transition hover:dynamic-primary-text"
              >
                <SavedMedia value={meta.icon} label={meta.label} size={15} />
              </a>
            );
          })}
          {socialLinks?.customLinks?.map((link, i) => (
            <a
              key={i}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              aria-label={link.label}
              title={link.label}
              className="flex h-9 min-w-9 items-center justify-center gap-2 border border-white/15 px-3 text-xs dynamic-text-muted"
            >
              <SavedMedia
                value={link.icon}
                label={link.label}
                size={15}
                fallback={<ExternalLink size={14} />}
              />
              {link.label}
            </a>
          ))}
        </div>

        {contactForm?.isEnabled && contactForm?.fields?.length > 0 && (
          <div className="mx-auto mt-16 max-w-xl text-left">
            <ContactFormRenderer
              portfolioId={portfolioId}
              contactForm={contactForm}
            />
          </div>
        )}

        <p className="mt-20 text-[10px] uppercase tracking-[0.28em] dynamic-text-muted opacity-60">
          © {year} {profile?.name || "Portfolio"}
        </p>
      </div>
    </section>
  );
}
