// @ts-nocheck
"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useInView,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  animate as animateValue,
} from "motion/react";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Github,
  Mail,
  MapPin,
  Menu,
  Phone,
  Play,
  Plus,
  Quote,
  Star,
  X,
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
import { resolvePortfolioLogo } from "@/lib/portfolio-brand-assets";

export {
  TEMPLATE_DEFAULT_CUSTOMIZATION,
  TEMPLATE_CUSTOMIZATION_FIELDS,
  TEMPLATE_COLOR_PRESETS,
};

const ease = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.08, ease },
  }),
  exit: { opacity: 0, y: -12, scale: 0.97, transition: { duration: 0.25, ease } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

/** Meter fill that grows from 0 when its parent reveal runs. */
const growBar = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.9, delay: 0.15, ease } },
};

// `caseStudy` is a long-form textarea in the dashboard; only link it when it holds a URL.
const isUrl = (value) => /^https?:\/\//i.test(String(value || "").trim());

function SafeImage({ src, alt = "", fallbackClassName = "", className = "", ...props }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        className={`absolute inset-0 flex items-center justify-center dynamic-card-bg ${fallbackClassName}`}
        aria-hidden
      >
        <Plus className="w-8 h-8 opacity-20 dynamic-primary-text" />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
      {...props}
    />
  );
}

function SectionReveal({ children, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      variants={stagger}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
    >
      {children}
    </motion.div>
  );
}

function yearOf(date) {
  if (!date) return "";
  return String(date).split("-")[0];
}

/** Counts 0 → value once scrolled into view. Renders the raw value if it isn't numeric. */
function CountUp({ value, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px 0px" });
  const [shown, setShown] = useState(0);
  const target = Number(value);
  const numeric = Number.isFinite(target);

  useEffect(() => {
    if (!inView || !numeric) return;
    const controls = animateValue(0, target, {
      duration: 1.1,
      ease,
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, numeric, target]);

  return (
    <span ref={ref} className={className}>
      {numeric ? shown : value}
    </span>
  );
}

/**
 * Full-screen image viewer for project galleries.
 * `state` is { images, index, title } or null.
 */
function Lightbox({ state, onClose, onNavigate, radius }) {
  const open = Boolean(state);
  const images = state?.images ?? [];
  const index = state?.index ?? 0;
  const count = images.length;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && count > 1) onNavigate(index + 1, 1);
      else if (e.key === "ArrowLeft" && count > 1) onNavigate(index - 1, -1);
    };
    document.addEventListener("keydown", onKey);
    // Stop the page scrolling behind the overlay.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, index, count, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={state.title ? `${state.title} gallery` : "Image gallery"}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
        >
          <div className="flex w-full max-w-5xl items-center justify-between gap-4 pb-3 text-white">
            <p className="truncate text-[12px] font-semibold">
              {state.title}
              {count > 1 ? (
                <span className="ml-2 font-normal opacity-60 tabular-nums">
                  {index + 1} / {count}
                </span>
              ) : null}
            </p>
            <motion.button
              type="button"
              onClick={onClose}
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Close gallery"
              className="care-focus rounded-full bg-white/10 p-2"
            >
              <X size={18} />
            </motion.button>
          </div>

          <div
            className="relative flex w-full max-w-5xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={images[index]}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.28, ease }}
                drag={count > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.15}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70) onNavigate(index + 1, 1);
                  else if (info.offset.x > 70) onNavigate(index - 1, -1);
                }}
                className="relative h-full max-h-[70vh] w-full overflow-hidden"
                style={{ borderRadius: radius }}
              >
                <SafeImage
                  src={images[index]}
                  alt={state.title ? `${state.title} — image ${index + 1}` : ""}
                  fill
                  className="object-contain"
                  unoptimized
                />
              </motion.div>
            </AnimatePresence>

            {count > 1 ? (
              <>
                <motion.button
                  type="button"
                  onClick={() => onNavigate(index - 1, -1)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label="Previous image"
                  className="care-focus absolute left-1 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur sm:-left-4"
                >
                  <ChevronLeft size={20} />
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => onNavigate(index + 1, 1)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label="Next image"
                  className="care-focus absolute right-1 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur sm:-right-4"
                >
                  <ChevronRight size={20} />
                </motion.button>
              </>
            ) : null}
          </div>

          {count > 1 ? (
            <div
              className="mt-4 flex max-w-full gap-2 overflow-x-auto pb-1"
              onClick={(e) => e.stopPropagation()}
            >
              {images.map((src, i) => (
                <motion.button
                  key={`${src}-${i}`}
                  type="button"
                  onClick={() => onNavigate(i, i > index ? 1 : -1)}
                  whileHover={{ y: -3 }}
                  animate={{ opacity: i === index ? 1 : 0.45 }}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === index}
                  className="care-focus relative h-12 w-16 shrink-0 overflow-hidden rounded-lg ring-2 ring-transparent"
                  style={i === index ? { boxShadow: "0 0 0 2px #fff" } : undefined}
                >
                  <SafeImage src={src} alt="" fill className="object-cover" unoptimized />
                </motion.button>
              ))}
            </div>
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** Thin reading-progress bar pinned under the navbar. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left dynamic-primary-bg"
      aria-hidden
    />
  );
}

/**
 * Every platform in the socialLinks schema, with an Iconify id.
 * `simple-icons` is monochrome and inherits currentColor, so the marks stay
 * legible on the primary-coloured pill whatever palette the user picks.
 */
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

export function CareTemplateView({
  portfolio,
  customization = {},
  isDarkMode = false,
  previewViewport = null,
}) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  void isDarkMode; // Care is light-only; prop kept for the runtime contract.

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the nav link for whichever section owns the upper third of the viewport.
  useEffect(() => {
    const nodes = document.querySelectorAll("[data-section]");
    if (!nodes.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.dataset.section);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.05, 0.3, 0.6] }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const nav = resolveNavbar(portfolio?.navbar || {}, portfolio, buildAutoNavLinks(portfolio));
  const logoUrl = resolvePortfolioLogo(portfolio);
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

  const fontStyle =
    merged.fontFamily === "Outfit"
      ? "'Outfit',sans-serif"
      : merged.fontFamily === "DM Sans"
        ? "'DM Sans',sans-serif"
        : merged.fontFamily === "Inter"
          ? "'Inter',sans-serif"
          : "'Plus Jakarta Sans',sans-serif";

  const sectionMap = {
    hero: (
      <HeroBlock
        key="hero"
        profile={portfolio?.profile}
        projects={portfolio?.projects}
        about={portfolio?.about}
        testimonials={portfolio?.testimonials}
        scrollToSection={scrollToSection}
        merged={merged}
      />
    ),
    about: (
      <AboutBlock
        key="about"
        about={portfolio?.about}
        merged={merged}
        heading={heading("about", "Why Me?")}
      />
    ),
    skills: (
      <SkillsBlock
        key="skills"
        skills={portfolio?.skills}
        merged={merged}
        heading={heading("skills", "Expertise")}
      />
    ),
    projects: (
      <ProjectsBlock
        key="projects"
        projects={portfolio?.projects}
        merged={merged}
        heading={heading("projects", "Case Studies")}
      />
    ),
    publications: (
      <PublicationsBlock
        key="publications"
        publications={portfolio?.publications}
        merged={merged}
        heading={heading("publications", "Articles")}
      />
    ),
    services: (
      <ServicesBlock
        key="services"
        services={portfolio?.services}
        merged={merged}
        heading={heading("services", "My Services")}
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
        heading={heading("testimonials", "Trusted by Patients")}
      />
    ),
    contact: (
      <ContactBlock
        key="contact"
        profile={portfolio?.profile}
        socialLinks={portfolio?.socialLinks}
        contactForm={portfolio?.contactForm}
        portfolioId={portfolio?.id}
        about={portfolio?.about}
        merged={merged}
        heading={heading("contact", "Contact Info")}
      />
    ),
  };

  const previewClamp =
    previewViewport === "mobile" ? "max-w-[400px] mx-auto overflow-x-hidden" : "";

  return (
    <div
      style={{
        fontFamily: fontStyle,
        backgroundColor: merged.backgroundColor,
        color: merged.textColor,
      }}
      className={`min-h-screen antialiased relative overflow-x-hidden ${previewClamp}`}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=Outfit:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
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
          /* Derived, not user-set: a chip surface that stays visible whether it sits on
             a card (mixes toward --text) or floats on the page (mixes toward --primary),
             so badges/pills never wash out under a dark preset the way a literal
             bg-white would. */
          --chip-bg: color-mix(in srgb, var(--text) 8%, var(--card-bg));
          --glass-surface: color-mix(in srgb, var(--card-bg) 70%, transparent);
        }
        .dynamic-primary-bg{background-color:var(--primary)!important}
        .dynamic-primary-text{color:var(--primary)!important}
        .dynamic-secondary-bg{background-color:var(--secondary)!important}
        .dynamic-accent-bg{background-color:var(--accent)!important}
        .dynamic-accent-text{color:var(--accent)!important}
        .dynamic-bg{background-color:var(--bg)!important}
        .dynamic-text{color:var(--text)!important}
        .dynamic-text-muted{color:var(--text-muted)!important}
        .dynamic-card-bg{background-color:var(--card-bg)!important}
        .dynamic-card-border{border-color:var(--card-border)!important}
        .dynamic-soft-bg{background-color:var(--soft-surface)!important}
        .dynamic-chip-bg{background-color:var(--chip-bg)!important}
        .dynamic-radius{border-radius:var(--radius)!important}
        .care-pill{border-radius:9999px}
        /* Floating chrome (nav pill, hero cards) over the page canvas — was a literal
           bg-white/NN, which reads as a stray white block once the palette goes dark. */
        .care-glass{background-color:var(--glass-surface)!important;backdrop-filter:blur(14px)}
        .care-glass:hover{background-color:color-mix(in srgb, var(--card-bg) 85%, transparent)!important}
        .care-shadow{box-shadow:0 12px 40px color-mix(in srgb, var(--primary) 8%, transparent)}
        .care-shadow-lg{box-shadow:0 20px 60px color-mix(in srgb, var(--primary) 15%, transparent)}
        .care-focus:focus-visible{outline:2px solid var(--primary);outline-offset:3px}

        /* ContactFormRenderer is shared and ships a hardcoded slate/violet palette,
           including dark: variants that fire whenever the host page carries .dark.
           Re-skin it to this template's tokens. The #contact id beats its utilities
           on specificity, so no !important is needed. */
        #contact form input,
        #contact form textarea,
        #contact form select{
          background-color:var(--card-bg)!important;
          border-color:var(--card-border)!important;
          color:var(--text)!important;
          border-radius:calc(var(--radius) / 2);
          font-size:13px;
        }
        #contact form input::placeholder,
        #contact form textarea::placeholder{color:var(--text-muted)!important;opacity:.8}
        #contact form input:focus,
        #contact form textarea:focus,
        #contact form select:focus{
          border-color:var(--primary)!important;
          box-shadow:0 0 0 3px color-mix(in srgb, var(--primary) 18%, transparent)!important;
        }
        #contact form label{color:var(--text)!important;font-weight:600}
        #contact form button[type="submit"]{
          background-color:var(--primary)!important;
          border-radius:9999px;
          padding:10px 22px;
        }
        #contact form button[type="submit"]:hover{filter:brightness(.94)}
        /* File-upload dropzone + attached-file chips */
        #contact form label[class*="border-dashed"]{
          border-color:var(--card-border)!important;
          background-color:var(--soft-surface)!important;
          color:var(--text-muted)!important;
          border-radius:calc(var(--radius) / 2);
        }
        #contact form label[class*="border-dashed"] svg{color:var(--primary)!important}
        #contact form input[type="radio"],
        #contact form input[type="checkbox"]{accent-color:var(--primary)}
        @media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}
      `}</style>

      <ScrollProgress />

      {/* Floating pill navbar */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className={`fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 transition-all duration-300 ${
          scrolled ? "pt-2 pb-2" : "pt-4 pb-0"
        }`}
      >
        <motion.div
          animate={{
            scale: scrolled ? 0.97 : 1,
            filter: scrolled
              ? "drop-shadow(0 8px 24px rgba(15,23,42,0.10))"
              : "drop-shadow(0 0 0 rgba(15,23,42,0))",
          }}
          transition={{ duration: 0.35, ease }}
          className="mx-auto max-w-[1180px] flex items-center justify-between gap-3 origin-top"
        >
          <motion.button
            type="button"
            onClick={() => scrollToSection("hero")}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="care-focus flex items-center gap-2 rounded-full border dynamic-card-border care-glass px-3.5 py-2 shadow-sm care-pill"
            aria-label="Go to top"
          >
            {logoUrl ? (
              <span className="relative h-7 w-7 overflow-hidden rounded-full dynamic-chip-bg">
                <SafeImage
                  src={logoUrl}
                  alt=""
                  fill
                  className="object-contain p-0.5"
                  unoptimized
                />
              </span>
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full dynamic-primary-bg text-white">
                <Plus className="h-3.5 w-3.5" strokeWidth={2.8} />
              </span>
            )}
            <span className="text-[13px] font-bold tracking-tight dynamic-text">
              {nav.logoText}
            </span>
          </motion.button>

          <nav
            className="hidden md:flex items-center gap-0.5 rounded-full border dynamic-card-border care-glass p-1 shadow-sm care-pill"
            aria-label="Primary"
          >
            {nav.navLinks.map((link) => {
              const isActive =
                String(link.href || "").slice(1) === activeSection &&
                activeSection !== "";
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link)}
                  aria-current={isActive ? "true" : undefined}
                  className={`care-focus relative rounded-full px-5 py-2 text-[12px] font-medium transition-colors ${
                    isActive ? "dynamic-text" : "dynamic-text-muted hover:dynamic-text"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="care-nav-active"
                      className="absolute inset-0 rounded-full dynamic-chip-bg shadow-sm"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                  <span className="relative z-10">{link.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {nav.showCta && nav.ctaLabel ? (
              <button
                type="button"
                onClick={() => handleNav({ href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab })}
                data-analytics-event="contact_click"
                data-analytics-label={`Navbar CTA — ${nav.ctaLabel}`}
                className="care-focus care-pill hidden sm:inline-flex rounded-full border dynamic-card-border care-glass px-5 py-2.5 text-[12px] font-semibold dynamic-text shadow-sm transition"
              >
                {nav.ctaLabel}
              </button>
            ) : null}
            <button
              type="button"
              className="care-focus md:hidden p-2.5 rounded-full border dynamic-card-border care-glass"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
          </div>
        </motion.div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col dynamic-bg"
          >
            <div className="flex items-center justify-between px-5 pt-5">
              <span className="text-[13px] font-bold dynamic-text">{nav.logoText}</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="care-focus dynamic-text p-2"
                aria-label="Close menu"
              >
                <X size={28} strokeWidth={1.5} />
              </button>
            </div>
            <motion.div
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } },
              }}
              initial="hidden"
              animate="show"
              className="flex flex-1 flex-col items-center justify-center gap-6 px-6"
            >
              {nav.navLinks.map((link) => (
                <motion.button
                  key={link.id}
                  variants={{
                    hidden: { opacity: 0, y: 18 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
                  }}
                  type="button"
                  onClick={() => handleNav(link)}
                  className="care-focus text-2xl font-bold tracking-tight dynamic-text"
                >
                  {link.label}
                </motion.button>
              ))}
              {nav.showCta && nav.ctaLabel ? (
                <motion.button
                  variants={{
                    hidden: { opacity: 0, y: 18 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
                  }}
                  type="button"
                  onClick={() =>
                    handleNav({ href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab })
                  }
                  data-analytics-event="contact_click"
                  data-analytics-label={`Mobile menu CTA — ${nav.ctaLabel}`}
                  className="care-focus care-pill mt-4 dynamic-primary-bg px-8 py-3 text-sm font-semibold text-white"
                >
                  {nav.ctaLabel}
                </motion.button>
              ) : null}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        {sectionsToRender.map((id) =>
          isSectionVisible(portfolio?.sectionVisibility, id) ? sectionMap[id] : null
        )}
      </main>
    </div>
  );
}

export default CareTemplateView;

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */

function HeroBlock(props) {
  const { profile } = props;
  if (!profile) return null;
  const hasContent =
    profile.name ||
    profile.headline ||
    profile.tagline ||
    profile.avatar ||
    profile.availability;
  if (!hasContent) return null;
  return <HeroContent {...props} />;
}

function HeroContent({ profile, projects, about, testimonials, scrollToSection, merged }) {
  const portrait = profile.avatar || projects?.[0]?.thumbnail;
  const years = about?.yearsOfExperience;
  const patientHint =
    testimonials?.length > 0
      ? `${testimonials.length}+`
      : profile.availability || null;

  // Portrait drifts up and the floating cards drift down as the hero scrolls away.
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const heroFade = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  return (
    <section
      ref={heroRef}
      id="hero"
      data-section="hero"
      className="relative overflow-hidden pt-20"
      style={{
        background: `linear-gradient(180deg, color-mix(in srgb, ${merged.heroGlowColor} 55%, ${merged.backgroundColor}) 0%, color-mix(in srgb, ${merged.heroGlowColor} 22%, ${merged.backgroundColor}) 55%, ${merged.backgroundColor} 100%)`,
      }}
    >
      {merged.showHeroGlow ? (
        <motion.div
          className="pointer-events-none absolute left-1/2 top-[38%] h-[420px] w-[420px] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
          style={{
            background: `radial-gradient(circle, ${merged.heroGlowColor} 0%, transparent 70%)`,
          }}
          animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.7, 0.5] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}

      <div className="relative mx-auto max-w-[1180px] px-5 pb-16 pt-5 sm:px-8 lg:px-10">
        <div
          className={`relative mt-4 grid grid-cols-1 items-start gap-6 ${
            merged.heroLayout === "centered"
              ? "lg:grid-cols-1"
              : "lg:grid-cols-[240px_1fr_240px]"
          }`}
        >
          {/* Left float — years */}
          {merged.heroLayout !== "centered" && (years || about?.summary) ? (
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, ease, delay: 0.35 }}
              style={{ y: cardY }}
              className="relative z-20 order-2 mx-auto w-full max-w-[260px] lg:order-1 lg:mt-16 lg:max-w-none"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="dynamic-radius care-glass p-4 care-shadow"
                style={{ borderRadius: merged.borderRadius }}
              >
                <div className="flex items-start gap-3">
                  {about?.aboutImage || portrait ? (
                    <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl">
                      <SafeImage
                        src={about?.aboutImage || portrait}
                        alt=""
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  ) : null}
                  <div className="pt-1">
                    {years != null && years !== "" ? (
                      <>
                        <p className="text-[26px] font-extrabold leading-none tracking-tight dynamic-text">
                          <CountUp value={years} />+
                        </p>
                        <p className="mt-1 text-[11px] font-semibold leading-snug dynamic-text-muted">
                          Years of
                          <br />
                          Experience
                        </p>
                      </>
                    ) : null}
                  </div>
                </div>
                {about?.summary ? (
                  <p className="mt-3 text-[11px] leading-relaxed dynamic-text-muted">
                    {about.summary}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => scrollToSection("contact")}
                  data-analytics-event="contact_click"
                  data-analytics-label="Hero — Get in touch"
                  className="care-focus care-pill mt-4 inline-flex w-full items-center justify-center gap-1.5 dynamic-primary-bg px-4 py-2.5 text-[11px] font-semibold text-white sm:w-auto"
                >
                  Get in touch
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.4} />
                </button>
              </motion.div>
            </motion.div>
          ) : null}

          {/* Center portrait */}
          <div
            className={`relative flex flex-col items-center ${
              merged.heroLayout === "centered" ? "order-1" : "order-1 lg:order-2"
            }`}
          >
            <motion.div style={{ y: portraitY, opacity: heroFade }} className="relative">
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, ease, delay: 0.15 }}
              className="relative"
            >
              {merged.showHeroGlow ? (
                <div
                  className="absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[400px] sm:w-[400px]"
                  style={{
                    background: `radial-gradient(circle, color-mix(in srgb, ${merged.accentColor} 55%, transparent) 0%, color-mix(in srgb, ${merged.heroGlowColor} 25%, transparent) 45%, transparent 70%)`,
                  }}
                />
              ) : null}
              {portrait ? (
                <div
                  className="relative z-10 mx-auto h-[320px] w-[280px] overflow-hidden care-shadow-lg sm:h-[400px] sm:w-[340px]"
                  style={{ borderRadius: merged.borderRadius }}
                >
                  <SafeImage
                    src={portrait}
                    alt={profile.name || "Portrait"}
                    fill
                    className="object-cover object-top"
                    unoptimized
                  />
                </div>
              ) : null}
            </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.4 }}
              className="relative z-20 -mt-6 text-center sm:-mt-8 px-4"
            >
              {profile.availability ? (
                <span className="mb-3 inline-flex items-center gap-2 care-pill border dynamic-card-border care-glass px-3 py-1 text-[11px] font-semibold dynamic-primary-text shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full dynamic-primary-bg" />
                  {profile.availability}
                </span>
              ) : null}
              {profile.name ? (
                <h1 className="text-[40px] font-extrabold leading-[1.05] tracking-tight dynamic-text sm:text-[56px] lg:text-[64px]">
                  {profile.name}
                </h1>
              ) : null}
              {profile.headline ? (
                <p className="mt-2 text-[12px] font-medium tracking-wide dynamic-text-muted sm:text-[13px]">
                  {profile.headline}
                </p>
              ) : null}
              {profile.tagline ? (
                <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed dynamic-text-muted">
                  {profile.tagline}
                </p>
              ) : null}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {/* Explicit resume_download: inference only matches
                    /resume|curriculum|.pdf/, missing extensionless Drive/S3 links. */}
                {profile.resumeUrl ? (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-analytics-event="resume_download"
                    data-analytics-label="Download CV"
                    className="care-focus care-pill inline-flex items-center gap-1.5 dynamic-primary-bg px-5 py-2.5 text-[12px] font-semibold text-white shadow-md"
                  >
                    <Download size={14} />
                    Download CV
                  </a>
                ) : null}
                {profile.location ? (
                  <span className="inline-flex items-center gap-1.5 text-[12px] dynamic-text-muted">
                    <MapPin size={14} />
                    {profile.location}
                  </span>
                ) : null}
              </div>
              {profile.languages?.length > 0 ? (
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {profile.languages.map((lang, i) =>
                    lang?.name ? (
                      <span
                        key={i}
                        className="care-pill border dynamic-card-border care-glass px-3 py-1 text-[11px] dynamic-text-muted"
                      >
                        {lang.name}
                        {lang.level ? ` · ${lang.level}` : ""}
                      </span>
                    ) : null
                  )}
                </div>
              ) : null}
            </motion.div>
          </div>

          {/* Right float */}
          {merged.heroLayout !== "centered" && (patientHint || profile.tagline) ? (
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, ease, delay: 0.5 }}
              style={{ y: cardY }}
              className="relative z-20 order-3 mx-auto w-full max-w-[260px] lg:mt-28 lg:max-w-none"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{
                  duration: 4.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.8,
                }}
                className="care-glass p-4 care-shadow"
                style={{ borderRadius: merged.borderRadius }}
              >
                {patientHint ? (
                  <div className="flex items-center gap-2.5">
                    {testimonials?.slice(0, 3).map((t, i) =>
                      t.avatar ? (
                        <div
                          key={t.slug || t.id || i}
                          className="relative h-7 w-7 overflow-hidden rounded-full border-2 -ml-2 first:ml-0"
                          style={{ borderColor: "var(--card-bg)" }}
                        >
                          <SafeImage
                            src={t.avatar}
                            alt=""
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      ) : null
                    )}
                    <div>
                      <p className="text-[14px] font-bold leading-none dynamic-text">
                        {patientHint}
                      </p>
                      {profile.availability ? (
                        <p className="mt-0.5 text-[10px] dynamic-text-muted">
                          {profile.availability}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : null}
                {profile.tagline && !years ? (
                  <p className="mt-3 text-[11px] leading-relaxed dynamic-text-muted">
                    {profile.tagline}
                  </p>
                ) : about?.summary && years ? (
                  <div className="mt-3 flex items-start gap-2.5">
                    {about?.aboutImage ? (
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                        <SafeImage
                          src={about.aboutImage}
                          alt=""
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    ) : null}
                    <p className="text-[11px] leading-relaxed dynamic-text-muted">
                      {profile.headline || about.summary}
                    </p>
                  </div>
                ) : null}
              </motion.div>
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function AboutBlock({ about, merged, heading }) {
  if (!about) return null;
  // yearsOfExperience only renders as a badge nested inside the aboutImage
  // branch below — alone it produces no visible body, so it can't gate the
  // section on its own or the heading renders over an empty card.
  const hasHighlights = Array.isArray(about.highlights)
    ? about.highlights.some((h) => h && String(h.text || "").trim())
    : false;
  const has =
    about.summary ||
    about.description ||
    about.aboutImage ||
    hasHighlights;
  if (!has) return null;

  const paragraphs = about.description
    ? String(about.description).split("\n\n").filter(Boolean)
    : [];

  return (
    <section id="about" data-section="about" className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <SectionReveal>
          <motion.h2
            variants={fadeUp}
            className="text-center text-[28px] font-bold tracking-tight dynamic-text sm:text-[32px]"
          >
            {heading}
          </motion.h2>

          {(about.summary || paragraphs.length > 0 || about.aboutImage) && (
            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-center">
              {about.aboutImage ? (
                <motion.div
                  variants={fadeUp}
                  className="relative aspect-[4/3] overflow-hidden care-shadow"
                  style={{ borderRadius: merged.borderRadius }}
                >
                  <SafeImage
                    src={about.aboutImage}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  {about.yearsOfExperience != null && about.yearsOfExperience !== "" ? (
                    <div className="absolute bottom-4 right-4 dynamic-card-bg px-5 py-3 shadow-sm"
                      style={{ borderRadius: merged.borderRadius }}
                    >
                      <p className="text-2xl font-extrabold dynamic-primary-text">
                        {about.yearsOfExperience}+
                      </p>
                      <p className="text-[10px] font-semibold dynamic-text-muted">Years</p>
                    </div>
                  ) : null}
                </motion.div>
              ) : null}
              <motion.div variants={fadeUp} className={about.aboutImage ? "" : "lg:col-span-2 max-w-3xl mx-auto text-center"}>
                {about.summary ? (
                  <p className="text-[18px] font-semibold leading-snug dynamic-text sm:text-[20px]">
                    “{about.summary}”
                  </p>
                ) : null}
                {paragraphs.map((p, i) => (
                  <p key={i} className="mt-4 text-[13px] leading-relaxed dynamic-text-muted">
                    {p}
                  </p>
                ))}
              </motion.div>
            </div>
          )}

          {about.highlights?.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {about.highlights.map((h, i) =>
                h?.text ? (
                  <motion.div
                    key={i}
                    variants={fadeUp}
                    custom={i}
                    whileHover={{ y: -6 }}
                    className="dynamic-card-bg p-6 transition-shadow"
                    style={{ borderRadius: merged.borderRadius }}
                  >
                    {h.icon ? (
                      <div className="mb-8 flex h-11 w-11 items-center justify-center rounded-2xl dynamic-chip-bg dynamic-primary-text shadow-sm">
                        <SavedMedia value={h.icon} label={h.text} size={18} />
                      </div>
                    ) : null}
                    <h3 className="text-[15px] font-bold dynamic-text">{h.text}</h3>
                  </motion.div>
                ) : null
              )}
            </div>
          ) : null}
        </SectionReveal>
      </div>
    </section>
  );
}

function SkillsBlock({ skills, merged, heading }) {
  if (!skills || skills.length === 0) return null;
  const sorted = [...skills].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const groups = {};
  sorted.forEach((s) => {
    const cat = s.category || "General";
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(s);
  });

  return (
    <section id="skills" data-section="skills" className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <SectionReveal>
          <motion.h2
            variants={fadeUp}
            className="mb-8 text-[28px] font-bold tracking-tight dynamic-text sm:text-[32px]"
          >
            {heading}
          </motion.h2>
          <div className="space-y-8">
            {Object.entries(groups).map(([cat, items]) => (
              <div key={cat}>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] dynamic-text-muted">
                  {cat}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((s, i) => (
                    <motion.div
                      key={s.slug || s.id || i}
                      variants={fadeUp}
                      custom={i}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.25, ease }}
                      className="dynamic-card-bg p-4"
                      style={{ borderRadius: merged.borderRadius }}
                    >
                      <div className="flex items-center gap-3">
                        {s.icon ? (
                          <SavedMedia value={s.icon} label={s.name} size={20} />
                        ) : null}
                        <div className="min-w-0 flex-1">
                          {s.name ? (
                            <p className="text-[13px] font-bold dynamic-text truncate">
                              {s.name}
                            </p>
                          ) : null}
                          {typeof s.level === "string" && s.level ? (
                            <p className="text-[11px] dynamic-text-muted">{s.level}</p>
                          ) : null}
                        </div>
                      </div>
                      {typeof s.level === "number" ? (
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full dynamic-chip-bg">
                          <motion.div
                            variants={growBar}
                            className="h-full origin-left rounded-full dynamic-primary-bg"
                            style={{ width: `${Math.max(0, Math.min(100, s.level))}%` }}
                          />
                        </div>
                      ) : null}
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}

/** Cover + gallery as one de-duplicated list — the dashboard allows a thumbnail plus 6 images. */
function galleryOf(p) {
  const list = [p?.thumbnail, ...(Array.isArray(p?.images) ? p.images : [])];
  return Array.from(new Set(list.filter(Boolean)));
}

function ProjectsBlock({ projects, merged, heading }) {
  const [filter, setFilter] = useState("All");
  const [lightbox, setLightbox] = useState(null);
  if (!projects || projects.length === 0) return null;
  const sorted = [...projects].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const categories = [
    "All",
    ...Array.from(new Set(sorted.map((p) => p.category).filter(Boolean))),
  ];
  const filtered =
    filter === "All" ? sorted : sorted.filter((p) => p.category === filter);

  const openLightbox = (p, startIndex) =>
    setLightbox({ images: galleryOf(p), index: startIndex, title: p.title || "" });

  return (
    <section id="projects" data-section="projects" className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <SectionReveal>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <motion.h2
              variants={fadeUp}
              className="text-[28px] font-bold tracking-tight dynamic-text sm:text-[32px]"
            >
              {heading}
            </motion.h2>
            {categories.length > 2 ? (
              <motion.div variants={fadeUp} className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilter(cat)}
                    className={`care-focus care-pill px-4 py-2 text-[11px] font-semibold transition ${
                      filter === cat
                        ? "dynamic-primary-bg text-white"
                        : "dynamic-card-bg border dynamic-card-border dynamic-text-muted"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </motion.div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((p, i) => {
              const gallery = galleryOf(p);
              const img = gallery[0];
              const extras = gallery.slice(1);
              return (
                <motion.div
                  key={p.slug || p.id || i}
                  layout
                  variants={fadeUp}
                  custom={i}
                  exit="exit"
                  whileHover={{ y: -4 }}
                  className={`group grid grid-cols-1 overflow-hidden sm:grid-cols-2 ${
                    p.featured ? "sm:col-span-2" : ""
                  }`}
                  style={{ borderRadius: merged.borderRadius }}
                >
                  <div className="relative h-[200px] w-full overflow-hidden sm:h-full sm:min-h-[200px]">
                    {img ? (
                      <button
                        type="button"
                        onClick={() => openLightbox(p, 0)}
                        data-analytics-event="project_click"
                        data-analytics-label={p.title || "Project cover"}
                        aria-label={`View ${p.title || "project"} images`}
                        className="care-focus absolute inset-0 h-full w-full cursor-zoom-in"
                      >
                        <SafeImage
                          src={img}
                          alt={p.title || ""}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                          unoptimized
                        />
                      </button>
                    ) : (
                      <div className="absolute inset-0 dynamic-card-bg" />
                    )}
                    {p.mediaType === "video" ? (
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur">
                          <Play size={18} fill="currentColor" className="ml-0.5" />
                        </span>
                      </span>
                    ) : null}
                    {p.featured ? (
                      <span className="pointer-events-none absolute left-3 top-3 care-pill dynamic-card-bg px-3 py-1 text-[10px] font-bold dynamic-primary-text">
                        Featured
                      </span>
                    ) : null}
                    {extras.length > 0 ? (
                      <span className="pointer-events-none absolute bottom-3 right-3 care-pill bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                        +{extras.length}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className="flex flex-col justify-center p-5 dynamic-card-bg"
                  >
                    {p.category ? (
                      <p className="text-[11px] dynamic-text-muted">{p.category}</p>
                    ) : null}
                    {p.title ? (
                      <p className="text-[15px] font-bold dynamic-text">{p.title}</p>
                    ) : null}
                    {(p.client || p.role) && (
                      <p className="mt-1 text-[11px] dynamic-text-muted">
                        {[p.client, p.role].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    {p.description ? (
                      <p className="mt-3 text-[12px] leading-relaxed dynamic-text-muted line-clamp-3">
                        {p.description}
                      </p>
                    ) : null}
                    {extras.length > 0 ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {extras.map((src, gi) => (
                          <motion.button
                            key={`${src}-${gi}`}
                            type="button"
                            onClick={() => openLightbox(p, gi + 1)}
                            whileHover={{ y: -3, scale: 1.04 }}
                            whileTap={{ scale: 0.95 }}
                            data-analytics-event="project_click"
                            data-analytics-label={`${p.title || "Project"} — image ${gi + 2}`}
                            aria-label={`View image ${gi + 2} of ${p.title || "project"}`}
                            className="care-focus relative h-12 w-16 shrink-0 cursor-zoom-in overflow-hidden rounded-lg"
                          >
                            <SafeImage src={src} alt="" fill className="object-cover" unoptimized />
                          </motion.button>
                        ))}
                      </div>
                    ) : null}
                    {(p.startDate || p.endDate) && (
                      <p className="mt-2 text-[11px] dynamic-text-muted">
                        {yearOf(p.startDate)}
                        {p.endDate ? ` — ${yearOf(p.endDate)}` : ""}
                      </p>
                    )}
                    {p.tags?.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {p.tags.map((tag) => (
                          <span
                            key={tag}
                            className="care-pill dynamic-chip-bg px-2.5 py-0.5 text-[10px] font-semibold dynamic-primary-text"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {p.technologies?.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {p.technologies.map((t, ti) => (
                          <span key={ti} className="inline-flex items-center gap-1 text-[11px] dynamic-text-muted">
                            {t.icon ? (
                              <SavedMedia value={t.icon} label={t.name} size={14} />
                            ) : null}
                            {t.name}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <div className="mt-5 flex flex-wrap gap-3">
                      {(isUrl(p.caseStudy) && p.caseStudy) || p.liveUrl || p.externalUrl ? (
                        <a
                          href={(isUrl(p.caseStudy) && p.caseStudy) || p.liveUrl || p.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="care-focus care-pill inline-flex w-fit items-center gap-1.5 dynamic-primary-bg px-4 py-2 text-[11px] font-semibold text-white"
                        >
                          Full Case Study
                          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
                        </a>
                      ) : null}
                      {p.githubUrl ? (
                        <a
                          href={p.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="care-focus inline-flex items-center gap-1 text-[11px] font-semibold dynamic-text-muted hover:dynamic-primary-text"
                        >
                          <Github size={14} /> Source
                        </a>
                      ) : null}
                      {p.videoUrl ? (
                        <a
                          href={p.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="care-focus inline-flex items-center gap-1 text-[11px] font-semibold dynamic-text-muted"
                        >
                          <Play size={14} /> Video
                        </a>
                      ) : null}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            </AnimatePresence>
          </div>
        </SectionReveal>
      </div>

      <Lightbox
        state={lightbox}
        radius={merged.borderRadius}
        onClose={() => setLightbox(null)}
        onNavigate={(next) =>
          setLightbox((s) =>
            s
              ? { ...s, index: ((next % s.images.length) + s.images.length) % s.images.length }
              : s
          )
        }
      />
    </section>
  );
}

function PublicationsBlock({ publications, merged, heading }) {
  if (!publications || publications.length === 0) return null;
  const sorted = [...publications].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section id="publications" data-section="publications" className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <SectionReveal>
          <motion.h2
            variants={fadeUp}
            className="mb-8 text-[28px] font-bold tracking-tight dynamic-text sm:text-[32px]"
          >
            {heading}
          </motion.h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((a, i) => {
              const inner = (
                <>
                  {a.thumbnail ? (
                    <div className="relative h-[200px] w-full overflow-hidden">
                      <SafeImage
                        src={a.thumbnail}
                        alt={a.title || ""}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        unoptimized
                      />
                    </div>
                  ) : null}
                  <div className="p-5">
                    {a.publisher ? (
                      <span className="care-pill inline-block dynamic-card-bg px-3 py-1 text-[11px] font-semibold dynamic-primary-text">
                        {a.publisher}
                      </span>
                    ) : null}
                    {a.title ? (
                      <h3 className="mt-3 text-[15px] font-bold leading-snug dynamic-text">
                        {a.title}
                      </h3>
                    ) : null}
                    {a.author ? (
                      <p className="mt-1 text-[11px] dynamic-text-muted">{a.author}</p>
                    ) : null}
                    {a.description ? (
                      <p className="mt-2 text-[12px] leading-relaxed dynamic-text-muted line-clamp-3">
                        {a.description}
                      </p>
                    ) : null}
                    {a.date ? (
                      <p className="mt-3 text-[11px] dynamic-text-muted">{a.date}</p>
                    ) : null}
                  </div>
                </>
              );
              const cls = "group overflow-hidden dynamic-card-bg block";
              const style = { borderRadius: merged.borderRadius };
              return a.url ? (
                <motion.a
                  key={a.slug || a.id || i}
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -6 }}
                  className={cls}
                  style={style}
                >
                  {inner}
                </motion.a>
              ) : (
                <motion.article
                  key={a.slug || a.id || i}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -6 }}
                  className={cls}
                  style={style}
                >
                  {inner}
                </motion.article>
              );
            })}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}

function ServicesBlock({ services, merged, heading }) {
  if (!services || services.length === 0) return null;
  const sorted = [...services]
    .filter((s) => !s.hidden)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  if (sorted.length === 0) return null;

  return (
    <section id="services" data-section="services" className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <SectionReveal>
          <motion.h2
            variants={fadeUp}
            className="mb-8 text-[28px] font-bold tracking-tight dynamic-text sm:text-[32px]"
          >
            {heading}
          </motion.h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((s, i) => (
              <motion.div
                key={s.slug || s.id || i}
                variants={fadeUp}
                custom={i}
                whileHover={{ y: -6 }}
                className="group overflow-hidden dynamic-card-bg p-4"
                style={{ borderRadius: merged.borderRadius }}
              >
                <div className="flex items-start justify-between gap-3 px-1 pt-1">
                  <div>
                    {s.icon ? (
                      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl dynamic-chip-bg dynamic-primary-text shadow-sm">
                        <SavedMedia value={s.icon} label={s.title} size={20} />
                      </div>
                    ) : null}
                    {s.title ? (
                      <h3 className="text-[15px] font-bold leading-snug dynamic-text">
                        {s.title}
                      </h3>
                    ) : null}
                    {s.description ? (
                      <p className="mt-1.5 text-[12px] leading-relaxed dynamic-text-muted">
                        {s.description}
                      </p>
                    ) : null}
                    {(s.price || s.priceUnit || s.timeline) && (
                      <p className="mt-3 text-[18px] font-extrabold dynamic-text">
                        {s.price}
                        {s.priceUnit && !String(s.price ?? "").includes("/") ? (
                          <span className="ml-1 text-[12px] font-normal dynamic-text-muted">
                            / {s.priceUnit}
                          </span>
                        ) : null}
                        {s.timeline ? (
                          <span className="ml-2 text-[11px] font-normal dynamic-text-muted">
                            · {s.timeline}
                          </span>
                        ) : null}
                      </p>
                    )}
                  </div>
                  {s.ctaUrl ? (
                    <a
                      href={s.ctaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="care-focus mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full dynamic-chip-bg dynamic-text shadow-sm transition duration-300 group-hover:dynamic-primary-bg group-hover:text-white"
                      aria-label={`Open ${s.title || "service"}`}
                    >
                      <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
                    </a>
                  ) : null}
                </div>
              </motion.div>
            ))}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}

function ExperienceBlock({ experience, merged, heading }) {
  if (!experience || experience.length === 0) return null;
  const sorted = [...experience].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section id="experience" data-section="experience" className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <SectionReveal>
          <motion.h2
            variants={fadeUp}
            className="mb-8 text-[28px] font-bold tracking-tight dynamic-text sm:text-[32px]"
          >
            {heading}
          </motion.h2>
          <div className="space-y-4">
            {sorted.map((exp, i) => (
              <motion.div
                key={exp.slug || exp.id || i}
                variants={fadeUp}
                custom={i}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25, ease }}
                className="dynamic-card-bg p-5 sm:p-6"
                style={{ borderRadius: merged.borderRadius }}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  {exp.logo ? (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl dynamic-chip-bg">
                      <SafeImage
                        src={exp.logo}
                        alt={exp.company || ""}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        {exp.role ? (
                          <h3 className="text-[15px] font-bold dynamic-text">{exp.role}</h3>
                        ) : null}
                        {exp.company ? (
                          <p className="text-[13px] font-semibold dynamic-primary-text">
                            {exp.company}
                          </p>
                        ) : null}
                      </div>
                      <p className="text-[11px] dynamic-text-muted">
                        {yearOf(exp.startDate)}
                        {" — "}
                        {exp.currentlyWorking ? "Present" : yearOf(exp.endDate)}
                      </p>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-2 text-[11px] dynamic-text-muted">
                      {exp.location ? <span>{exp.location}</span> : null}
                      {exp.type ? <span>· {exp.type}</span> : null}
                    </div>
                    {exp.description ? (
                      <p className="mt-3 text-[12px] leading-relaxed dynamic-text-muted">
                        {exp.description}
                      </p>
                    ) : null}
                    {exp.achievements?.length > 0 ? (
                      <ul className="mt-3 space-y-2">
                        {exp.achievements.map((a, ai) =>
                          a ? (
                            <li
                              key={ai}
                              className="flex items-start gap-2 text-[12px] dynamic-text-muted"
                            >
                              <Check
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 dynamic-primary-text"
                                strokeWidth={2.6}
                              />
                              {a}
                            </li>
                          ) : null
                        )}
                      </ul>
                    ) : null}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}

function EducationBlock({ education, merged, heading }) {
  if (!education || education.length === 0) return null;
  const sorted = [...education].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section id="education" data-section="education" className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <SectionReveal>
          <motion.h2
            variants={fadeUp}
            className="mb-8 text-[28px] font-bold tracking-tight dynamic-text sm:text-[32px]"
          >
            {heading}
          </motion.h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {sorted.map((edu, i) => (
              <motion.div
                key={edu.slug || edu.id || i}
                variants={fadeUp}
                custom={i}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25, ease }}
                className="dynamic-card-bg p-5"
                style={{ borderRadius: merged.borderRadius }}
              >
                <div className="flex gap-3">
                  {edu.logo ? (
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl dynamic-chip-bg">
                      <SafeImage
                        src={edu.logo}
                        alt={edu.institution || ""}
                        fill
                        className="object-contain p-1"
                        unoptimized
                      />
                    </div>
                  ) : null}
                  <div>
                    {edu.institution ? (
                      <h3 className="text-[14px] font-bold dynamic-text">
                        {edu.institution}
                      </h3>
                    ) : null}
                    {(edu.degree || edu.field) && (
                      <p className="text-[12px] dynamic-text-muted">
                        {[edu.degree, edu.field].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] dynamic-text-muted">
                      {[yearOf(edu.startDate), yearOf(edu.endDate)]
                        .filter(Boolean)
                        .join(" — ")}
                      {edu.location ? ` · ${edu.location}` : ""}
                    </p>
                    {edu.grade ? (
                      <p className="mt-1 text-[11px] font-semibold dynamic-primary-text">
                        {edu.grade}
                      </p>
                    ) : null}
                    {edu.description ? (
                      <p className="mt-2 text-[12px] leading-relaxed dynamic-text-muted">
                        {edu.description}
                      </p>
                    ) : null}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}

function CredentialsBlock({ certifications, achievements, merged, heading }) {
  const certs = certifications?.length
    ? [...certifications].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];
  const achs = achievements?.length
    ? [...achievements].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];
  if (certs.length === 0 && achs.length === 0) return null;

  return (
    <section id="credentials" data-section="credentials" className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <SectionReveal>
          <motion.h2
            variants={fadeUp}
            className="mb-8 text-[28px] font-bold tracking-tight dynamic-text sm:text-[32px]"
          >
            {heading}
          </motion.h2>
          {certs.length > 0 ? (
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certs.map((c, i) => (
                <motion.div
                  key={c.slug || c.id || i}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25, ease }}
                  className="dynamic-card-bg p-5"
                  style={{ borderRadius: merged.borderRadius }}
                >
                  <div className="flex gap-3">
                    {c.logo ? (
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl dynamic-chip-bg">
                        <SafeImage
                          src={c.logo}
                          alt={c.issuer || ""}
                          fill
                          className="object-contain p-1"
                          unoptimized
                        />
                      </div>
                    ) : null}
                    <div>
                      {c.title ? (
                        <h3 className="text-[14px] font-bold dynamic-text">{c.title}</h3>
                      ) : null}
                      {c.issuer ? (
                        <p className="text-[12px] dynamic-text-muted">{c.issuer}</p>
                      ) : null}
                      <p className="mt-1 text-[11px] dynamic-text-muted">
                        {c.issueDate ? yearOf(c.issueDate) : ""}
                        {c.expiryDate ? ` — ${yearOf(c.expiryDate)}` : ""}
                      </p>
                      {c.credentialUrl ? (
                        <a
                          href={c.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="care-focus mt-2 inline-flex items-center gap-1 text-[11px] font-semibold dynamic-primary-text"
                        >
                          Credential <ExternalLink size={12} />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : null}
          {achs.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {achs.map((a, i) => (
                <motion.div
                  key={a.slug || a.id || i}
                  variants={fadeUp}
                  custom={i}
                  className="dynamic-card-bg p-5"
                  style={{ borderRadius: merged.borderRadius }}
                >
                  {a.title ? (
                    <h3 className="text-[14px] font-bold dynamic-text">{a.title}</h3>
                  ) : null}
                  {a.organization ? (
                    <p className="text-[12px] dynamic-primary-text">{a.organization}</p>
                  ) : null}
                  {a.date ? (
                    <p className="mt-1 text-[11px] dynamic-text-muted">{a.date}</p>
                  ) : null}
                  {a.description ? (
                    <p className="mt-2 text-[12px] leading-relaxed dynamic-text-muted">
                      {a.description}
                    </p>
                  ) : null}
                </motion.div>
              ))}
            </div>
          ) : null}
        </SectionReveal>
      </div>
    </section>
  );
}

const slide = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 64 : -64, scale: 0.97 }),
  center: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.5, ease } },
  exit: (dir) => ({
    opacity: 0,
    x: dir > 0 ? -64 : 64,
    scale: 0.97,
    transition: { duration: 0.35, ease },
  }),
};

const AUTOPLAY_MS = 7000;

function TestimonialsBlock({ testimonials, merged, heading }) {
  // [index, direction] — direction drives which way the quote slides.
  const [[page, dir], setPage] = useState([0, 0]);
  const [paused, setPaused] = useState(false);

  const sorted = testimonials?.length
    ? [...testimonials].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];
  const count = sorted.length;
  const go = (next, d) => setPage([((next % count) + count) % count, d]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const id = setInterval(
      () => setPage(([p]) => [(p + 1) % count, 1]),
      AUTOPLAY_MS
    );
    return () => clearInterval(id);
  }, [count, paused]);

  if (count === 0) return null;
  const active = sorted[Math.min(page, count - 1)];

  return (
    <section id="testimonials" data-section="testimonials" className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <SectionReveal>
          <div className="mb-8 flex items-end justify-between gap-4">
            <motion.h2
              variants={fadeUp}
              className="max-w-[420px] text-[28px] font-bold leading-tight tracking-tight dynamic-text sm:text-[32px]"
            >
              {heading}
            </motion.h2>
            {count > 1 ? (
              <motion.div variants={fadeUp} className="flex shrink-0 items-center gap-2">
                <span className="mr-1 text-[11px] font-semibold tabular-nums dynamic-text-muted">
                  {String(page + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </span>
                <motion.button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() => go(page - 1, -1)}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  className="care-focus flex h-10 w-10 items-center justify-center rounded-full border dynamic-card-border dynamic-card-bg dynamic-text-muted"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
                </motion.button>
                <motion.button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() => go(page + 1, 1)}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  className="care-focus flex h-10 w-10 items-center justify-center rounded-full dynamic-primary-bg text-white"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
                </motion.button>
              </motion.div>
            ) : null}
          </div>

          <motion.div
            variants={fadeUp}
            onHoverStart={() => setPaused(true)}
            onHoverEnd={() => setPaused(false)}
            className="relative overflow-hidden dynamic-card-bg"
            style={{ borderRadius: merged.borderRadius }}
          >
            <Quote
              className="pointer-events-none absolute -right-4 -top-6 h-32 w-32 opacity-[0.06] dynamic-primary-text"
              strokeWidth={1.2}
            />
            {/* Drag to swipe on touch; arrows and autoplay drive it otherwise. */}
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.blockquote
                key={active.slug || active.id || page}
                custom={dir}
                variants={slide}
                initial="enter"
                animate="center"
                exit="exit"
                drag={count > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) go(page + 1, 1);
                  else if (info.offset.x > 60) go(page - 1, -1);
                }}
                className="relative flex cursor-grab flex-col gap-6 p-7 active:cursor-grabbing sm:p-10"
              >
                {active.rating ? (
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <motion.span
                        key={si}
                        initial={{ opacity: 0, scale: 0.5, rotate: -25 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ delay: 0.15 + si * 0.06, duration: 0.3, ease }}
                      >
                        <Star
                          size={18}
                          className={
                            si < active.rating
                              ? "dynamic-accent-text fill-current"
                              : "opacity-20"
                          }
                        />
                      </motion.span>
                    ))}
                  </div>
                ) : null}

                {active.message ? (
                  <p className="max-w-3xl text-[17px] font-medium leading-relaxed tracking-tight dynamic-text sm:text-[21px]">
                    {active.message}
                  </p>
                ) : null}

                <footer className="mt-auto flex items-center gap-3">
                  {active.avatar ? (
                    <div
                      className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2"
                      style={{ borderColor: "var(--card-bg)" }}
                    >
                      <SafeImage
                        src={active.avatar}
                        alt={active.name || ""}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  ) : null}
                  <div>
                    {active.name ? (
                      <p className="text-[13px] font-bold leading-tight dynamic-text">
                        {active.name}
                      </p>
                    ) : null}
                    {(active.role || active.company) && (
                      <p className="mt-0.5 text-[11px] dynamic-text-muted">
                        {[active.role, active.company].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                </footer>
              </motion.blockquote>
            </AnimatePresence>

            {count > 1 ? (
              <div
                key={`${page}-${paused}`}
                className="h-[3px] w-full"
                style={{ backgroundColor: merged.cardBorderColor }}
              >
                <motion.div
                  className="h-full origin-left dynamic-primary-bg"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: paused ? 0 : AUTOPLAY_MS / 1000,
                    ease: "linear",
                  }}
                />
              </div>
            ) : null}
          </motion.div>

          {count > 1 ? (
            <motion.div variants={fadeUp} className="mt-6 flex flex-wrap items-center gap-3">
              {sorted.map((t, i) =>
                t.avatar ? (
                  <motion.button
                    key={t.slug || t.id || i}
                    type="button"
                    onClick={() => go(i, i > page ? 1 : -1)}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.94 }}
                    animate={{ opacity: i === page ? 1 : 0.45 }}
                    aria-label={`Show testimonial from ${t.name || i + 1}`}
                    aria-current={i === page}
                    className="care-focus relative h-10 w-10 shrink-0 rounded-full"
                  >
                    <span className="relative block h-full w-full overflow-hidden rounded-full">
                      <SafeImage
                        src={t.avatar}
                        alt=""
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </span>
                    {i === page ? (
                      <motion.span
                        layoutId="care-testimonial-ring"
                        className="absolute -inset-1 rounded-full border-2 dynamic-card-border"
                        style={{ borderColor: merged.primaryColor }}
                        transition={{ duration: 0.35, ease }}
                      />
                    ) : null}
                  </motion.button>
                ) : (
                  <motion.button
                    key={t.slug || t.id || i}
                    type="button"
                    onClick={() => go(i, i > page ? 1 : -1)}
                    whileTap={{ scale: 0.9 }}
                    aria-label={`Show testimonial ${i + 1}`}
                    aria-current={i === page}
                    className="care-focus h-2 rounded-full transition-all"
                    animate={{
                      width: i === page ? 28 : 8,
                      opacity: i === page ? 1 : 0.35,
                    }}
                    style={{ backgroundColor: merged.primaryColor }}
                  />
                )
              )}
            </motion.div>
          ) : null}
        </SectionReveal>
      </div>
    </section>
  );
}

function ContactBlock({
  profile,
  socialLinks,
  contactForm,
  portfolioId,
  about,
  merged,
  heading,
}) {
  const hasForm = contactForm?.isEnabled && contactForm?.fields?.length > 0;
  const hasContact =
    profile?.email || profile?.phone || profile?.location || profile?.website;
  const knownSocials = SOCIAL_META
    ? Object.keys(SOCIAL_META).filter((k) => socialLinks?.[k])
    : [];
  const customs = socialLinks?.customLinks?.filter((l) => l?.url) || [];
  const hasSocials = knownSocials.length > 0 || customs.length > 0;
  if (!hasForm && !hasContact && !hasSocials && !profile?.name) return null;

  const year = new Date().getFullYear();

  return (
    <section id="contact" data-section="contact">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <SectionReveal>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.9fr_1.1fr]">
            <motion.div
              variants={fadeUp}
              className="dynamic-card-bg p-6 sm:p-8"
              style={{ borderRadius: merged.borderRadius }}
            >
              <h2 className="text-[28px] font-bold tracking-tight dynamic-text sm:text-[32px]">
                {heading}
              </h2>
              <p className="mt-1.5 text-[12px] dynamic-text-muted">
                Questions? We&apos;re just a message away.
              </p>
              {hasForm ? (
                <div className="mt-8">
                  <ContactFormRenderer
                    portfolioId={portfolioId}
                    contactForm={contactForm}
                  />
                </div>
              ) : null}
            </motion.div>

            <motion.div variants={fadeUp} className="flex flex-col gap-5">
              {about?.aboutImage || profile?.avatar ? (
                <div
                  className="relative h-[280px] w-full overflow-hidden sm:h-[300px]"
                  style={{ borderRadius: merged.borderRadius }}
                >
                  <SafeImage
                    src={about?.aboutImage || profile?.avatar}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ) : null}

              <div
                className="grid flex-1 grid-cols-1 gap-6 dynamic-card-bg p-6 sm:grid-cols-3 sm:p-7"
                style={{ borderRadius: merged.borderRadius }}
              >
                {profile?.location ? (
                  <div>
                    <p className="text-[13px] font-bold dynamic-text">Location</p>
                    <p className="mt-2 text-[12px] leading-relaxed dynamic-text-muted">
                      {profile.location}
                    </p>
                  </div>
                ) : null}
                {(profile?.email || profile?.phone || profile?.website) && (
                  <div>
                    <p className="text-[13px] font-bold dynamic-text">Support</p>
                    {profile.email ? (
                      <a
                        href={`mailto:${profile.email}`}
                        className="care-focus mt-2 block text-[12px] dynamic-text-muted hover:dynamic-primary-text"
                      >
                        {profile.email}
                      </a>
                    ) : null}
                    {profile.phone ? (
                      <a
                        href={`tel:${profile.phone}`}
                        className="care-focus block text-[12px] dynamic-text-muted hover:dynamic-primary-text"
                      >
                        {profile.phone}
                      </a>
                    ) : null}
                    {profile.website ? (
                      <a
                        href={profile.website}
                        target="_blank"
                        rel="noreferrer"
                        className="care-focus block text-[12px] dynamic-text-muted hover:dynamic-primary-text"
                      >
                        {profile.website}
                      </a>
                    ) : null}
                  </div>
                )}
                {hasSocials ? (
                  <div>
                    <p className="text-[13px] font-bold dynamic-text">Social</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {knownSocials.map((key) => (
                        <motion.a
                          key={key}
                          href={socialLinks[key]}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={SOCIAL_META[key].label}
                          title={SOCIAL_META[key].label}
                          whileHover={{ y: -3, scale: 1.08 }}
                          whileTap={{ scale: 0.94 }}
                          transition={{ duration: 0.2, ease }}
                          className="care-focus flex h-9 w-9 items-center justify-center rounded-full dynamic-primary-bg text-white"
                        >
                          <SavedMedia
                            value={SOCIAL_META[key].icon}
                            label={SOCIAL_META[key].label}
                            size={15}
                          />
                        </motion.a>
                      ))}
                      {customs.map((link, i) => (
                        <motion.a
                          key={i}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={link.label || "Link"}
                          title={link.label || "Link"}
                          whileHover={{ y: -3, scale: 1.08 }}
                          whileTap={{ scale: 0.94 }}
                          transition={{ duration: 0.2, ease }}
                          className="care-focus flex h-9 w-9 items-center justify-center rounded-full dynamic-primary-bg text-white"
                        >
                          <SavedMedia
                            value={link.icon}
                            label={link.label}
                            size={15}
                            fallback={<ExternalLink size={13} />}
                          />
                        </motion.a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.div>
          </div>
        </SectionReveal>
      </div>

      <footer className="mt-14 px-5 pb-6 pt-14 sm:px-8 dynamic-soft-bg">
        <div className="mx-auto max-w-[1180px] flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-3">
            {profile?.avatar ? (
              <div className="relative h-11 w-11 overflow-hidden rounded-full">
                <SafeImage
                  src={profile.avatar}
                  alt={profile.name || ""}
                  fill
                  className="object-cover object-top"
                  unoptimized
                />
              </div>
            ) : null}
            <div>
              {profile?.name ? (
                <p className="text-[14px] font-bold dynamic-text">{profile.name}</p>
              ) : null}
              {profile?.headline ? (
                <p className="text-[11px] dynamic-text-muted">{profile.headline}</p>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 text-[12px] dynamic-text-muted">
            {profile?.email ? (
              <a href={`mailto:${profile.email}`} className="care-focus inline-flex items-center gap-1.5 hover:dynamic-primary-text">
                <Mail size={14} /> {profile.email}
              </a>
            ) : null}
            {profile?.phone ? (
              <a href={`tel:${profile.phone}`} className="care-focus inline-flex items-center gap-1.5 hover:dynamic-primary-text">
                <Phone size={14} /> {profile.phone}
              </a>
            ) : null}
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-[1180px] border-t dynamic-card-border pt-5 text-center text-[11px] dynamic-text-muted">
          © {year}
          {profile?.name ? ` ${profile.name}` : ""}. All Rights Reserved.
        </div>
      </footer>
    </section>
  );
}
