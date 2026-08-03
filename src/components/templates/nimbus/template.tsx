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
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Download,
  Play,
  ArrowUpRight,
  Sparkles,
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
import LiquidBackdrop from "./LiquidBackdrop";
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

const ROMAN = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];

/* ─── helpers ────────────────────────────────────────────────────── */

function galleryOf(p) {
  const list = [p?.thumbnail, ...(Array.isArray(p?.images) ? p.images : [])];
  return Array.from(new Set(list.filter(Boolean)));
}

function yearOf(d) {
  if (!d) return "";
  return String(d).split("-")[0];
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function sortedBy(list) {
  return Array.isArray(list) ? [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) : [];
}

/** Derived "signal" numbers used by the hero bubbles + stat strip. */
function buildStats(portfolio) {
  const projects = Array.isArray(portfolio?.projects) ? portfolio.projects : [];
  const skills = Array.isArray(portfolio?.skills) ? portfolio.skills : [];
  const testimonials = Array.isArray(portfolio?.testimonials) ? portfolio.testimonials : [];
  const experience = Array.isArray(portfolio?.experience) ? portfolio.experience : [];
  const services = Array.isArray(portfolio?.services) ? portfolio.services.filter((s) => !s?.hidden) : [];
  const clients = Array.from(
    new Set(projects.map((p) => p?.client).filter(Boolean))
  );
  const years = portfolio?.about?.yearsOfExperience;

  return [
    years != null && years !== ""
      ? { value: `${years}+`, label: "Years of practice", note: "Shipping work end to end." }
      : null,
    projects.length
      ? { value: String(projects.length), label: "Selected projects", note: "Case studies and launches." }
      : null,
    clients.length
      ? { value: String(clients.length), label: "Clients & partners", note: "Teams shipped alongside." }
      : null,
    skills.length
      ? { value: String(skills.length), label: "Tools & crafts", note: "Across design and build." }
      : null,
    testimonials.length
      ? { value: String(testimonials.length), label: "Kind words", note: "From people I worked with." }
      : null,
    experience.length
      ? { value: String(experience.length), label: "Roles held", note: "Teams and studios." }
      : null,
    services.length
      ? { value: String(services.length), label: "Ways to work", note: "Packaged engagements." }
      : null,
  ].filter(Boolean);
}

/* ─── primitives ─────────────────────────────────────────────────── */

function SafeImage({ src, alt = "", fallback = null, className = "", ...props }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      fallback || (
        <div
          className={`absolute inset-0 flex items-center justify-center ${className}`}
          style={{ background: "var(--soft-surface)" }}
          aria-hidden
        >
          <span className="nb-mono opacity-40">—</span>
        </div>
      )
    );
  }
  return (
    <Image src={src} alt={alt} onError={() => setFailed(true)} className={className} {...props} />
  );
}

/**
 * Scroll reveal — blur + rise, mirrors the reference `.reveal` behaviour.
 * The stagger is a timer rather than `transition-delay` so hover transitions
 * on the same element (glass lift) stay instant.
 */
function Reveal({ as: Tag = "div", delay = 0, className = "", style, children, ...rest }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer;
    if (typeof IntersectionObserver === "undefined") {
      timer = setTimeout(() => setSeen(true), 0);
      return () => clearTimeout(timer);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = setTimeout(() => setSeen(true), delay * 1000);
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [delay]);

  return (
    <Tag ref={ref} className={`nb-reveal ${seen ? "is-in" : ""} ${className}`} style={style} {...rest}>
      {children}
    </Tag>
  );
}

function Kicker({ children }) {
  if (!children) return null;
  return <div className="nb-kicker">{children}</div>;
}

function SectionHead({ kicker, title, lead, center = false, children }) {
  return (
    <Reveal className={`nb-head ${center ? "is-center" : ""}`}>
      <Kicker>{kicker}</Kicker>
      {title && <h2 className="nb-display nb-display-sm">{title}</h2>}
      {lead && <p className="nb-lead">{lead}</p>}
      {children}
    </Reveal>
  );
}

function AmbientBackground({ showBlobs, showDots, liquid }) {
  const blobs = useRef([]);

  useEffect(() => {
    if (!showBlobs) return;
    const nodes = blobs.current.filter(Boolean);
    if (!nodes.length) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        nodes.forEach((node) => {
          const speed = Number(node.dataset.parallax || 0.06);
          node.style.translate = `0 ${y * speed * -1}px`;
        });
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [showBlobs]);

  return (
    <div className="nb-bg" aria-hidden>
      {liquid?.enabled && (
        <LiquidBackdrop
          background={liquid.background}
          glow={liquid.glow}
          primary={liquid.primary}
          secondary={liquid.secondary}
          intensity={liquid.intensity}
        />
      )}
      {showBlobs && (
        <>
          <div
            ref={(el) => (blobs.current[0] = el)}
            data-parallax="0.05"
            className="nb-blob nb-blob-one"
          />
          <div
            ref={(el) => (blobs.current[1] = el)}
            data-parallax="0.09"
            className="nb-blob nb-blob-two"
          />
          <div
            ref={(el) => (blobs.current[2] = el)}
            data-parallax="0.04"
            className="nb-blob nb-blob-three"
          />
        </>
      )}
      {showDots && <div className="nb-dots" />}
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white"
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
        className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white md:left-6"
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
        className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white md:right-6"
      >
        <ChevronRight size={20} />
      </button>
      <div className="relative h-[70vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <SafeImage src={src} alt={title || `Image ${index + 1}`} fill unoptimized className="object-contain" />
      </div>
      <p className="absolute bottom-6 left-0 right-0 text-center text-xs uppercase tracking-[0.25em] text-white/45">
        {index + 1} / {images.length}
      </p>
    </motion.div>
  );
}

/* ─── shell ──────────────────────────────────────────────────────── */

export function NimbusTemplateView({
  portfolio,
  customization = {},
  isDarkMode = true,
  previewViewport = null,
}) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const logoUrl = resolvePortfolioLogo(portfolio);
  const [logoFailed, setLogoFailed] = useState(false);

  const nav = resolveNavbar(portfolio?.navbar || {}, portfolio, buildAutoNavLinks(portfolio));

  const sectionsToRender = getOrderedLiveSections(
    portfolio?.sectionVisibility,
    portfolio?.sectionOrder
  );
  const titles = portfolio?.sectionTitles || {};
  const heading = (id, fallback) => getSectionTitle(titles, id, fallback);
  const stats = useMemo(() => buildStats(portfolio), [portfolio]);

  /* header state + scroll spy */
  const sectionKey = sectionsToRender.join("|");
  useEffect(() => {
    const ids = sectionKey ? sectionKey.split("|") : [];
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 18);
      let current = ids[0] || null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop - 140 <= y) current = id;
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sectionKey]);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top, behavior: "smooth" });
    }
    setMenuOpen(false);
  }, []);

  const handleNav = (item) => {
    const href = String(item?.href || "").trim();
    if (href.startsWith("#")) return scrollToSection(href.slice(1));
    if (item?.openInNewTab || /^https?:\/\//i.test(href))
      window.open(href, "_blank", "noopener,noreferrer");
    else if (href) window.location.assign(href);
    setMenuOpen(false);
  };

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
        stats={stats}
        scrollToSection={scrollToSection}
      />
    ),
    about: (
      <AboutBlock
        key="about"
        about={portfolio?.about}
        profile={portfolio?.profile}
        stats={stats}
        scrollToSection={scrollToSection}
        heading={heading("about", "About")}
      />
    ),
    skills: (
      <SkillsBlock key="skills" skills={portfolio?.skills} heading={heading("skills", "Craft")} />
    ),
    projects: (
      <ProjectsBlock
        key="projects"
        projects={portfolio?.projects}
        heading={heading("projects", "Selected Work")}
      />
    ),
    publications: (
      <PublicationsBlock
        key="publications"
        publications={portfolio?.publications}
        heading={heading("publications", "Writing")}
      />
    ),
    services: (
      <ServicesBlock
        key="services"
        services={portfolio?.services}
        scrollToSection={scrollToSection}
        heading={heading("services", "Ways to work together")}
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
        scrollToSection={scrollToSection}
        heading={heading("contact", "Let's build something calm.")}
      />
    ),
  };

  const clamp = previewViewport === "mobile" ? "max-w-[400px] mx-auto overflow-x-hidden" : "";

  return (
    <div
      className={`nb-root min-h-screen antialiased relative overflow-x-hidden ${clamp}`}
      style={{ fontFamily, backgroundColor: merged.backgroundColor, color: merged.textColor }}
      data-dark={isDarkMode ? "true" : "false"}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&family=Outfit:wght@300;400;500&family=Plus+Jakarta+Sans:wght@300;400;500;600&family=Space+Grotesk:wght@300;400;500&display=swap');

        .nb-root{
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
          --tint:color-mix(in srgb, var(--primary) 12%, transparent);
          --tint-strong:color-mix(in srgb, var(--primary) 22%, transparent);
          --line:color-mix(in srgb, var(--text-muted) 24%, transparent);
          --mono:'JetBrains Mono', ui-monospace, monospace;
          --shadow-card:0 10px 28px -20px rgba(15,23,42,.26), inset 0 1px 0 var(--card-border);
          --shadow-soft:0 14px 34px -26px rgba(15,23,42,.34), inset 0 1px 0 var(--card-border);
          --shadow-lift:0 18px 40px -24px rgba(15,23,42,.36), inset 0 1px 0 var(--card-border);
          position:relative;
          isolation:isolate;
          line-height:1.5;
        }
        .nb-root *,.nb-root *::before,.nb-root *::after{box-sizing:border-box}

        /* legacy hooks kept for the visual editor */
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

        /* ---------- ambient background ---------- */
        .nb-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
        .nb-liquid{position:absolute;inset:0;display:block;width:100%;height:100%}
        .nb-blob{position:absolute;border-radius:9999px;filter:blur(80px);opacity:.55;will-change:transform}
        .nb-blob-one{top:-12%;left:-12%;width:52vw;height:52vw;
          background:color-mix(in srgb, var(--hero-glow) 70%, transparent);
          animation:nbDriftOne 26s ease-in-out infinite}
        .nb-blob-two{top:36%;right:-10%;width:42vw;height:42vw;opacity:.42;
          background:color-mix(in srgb, var(--primary) 32%, transparent);
          animation:nbDriftTwo 32s ease-in-out infinite}
        .nb-blob-three{bottom:-18%;left:36%;width:48vw;height:48vw;opacity:.34;
          background:color-mix(in srgb, var(--secondary) 34%, transparent);
          animation:nbDriftThree 30s ease-in-out infinite}
        .nb-dots{position:absolute;inset:0;opacity:.35;
          background-image:radial-gradient(color-mix(in srgb, var(--text-muted) 45%, transparent) 1px, transparent 1px);
          background-size:22px 22px;animation:nbDotDrift 38s linear infinite;
          -webkit-mask-image:radial-gradient(ellipse at center,#000 30%,transparent 75%);
          mask-image:radial-gradient(ellipse at center,#000 30%,transparent 75%)}

        @keyframes nbDriftOne{0%,100%{transform:translate3d(0,0,0) scale(1)}35%{transform:translate3d(4vw,3vh,0) scale(1.06)}70%{transform:translate3d(-2vw,5vh,0) scale(.98)}}
        @keyframes nbDriftTwo{0%,100%{transform:translate3d(0,0,0) scale(1)}40%{transform:translate3d(-4vw,-3vh,0) scale(1.08)}75%{transform:translate3d(3vw,-5vh,0) scale(.96)}}
        @keyframes nbDriftThree{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(2vw,-4vh,0) scale(1.05)}}
        @keyframes nbDotDrift{0%{background-position:0 0}100%{background-position:4rem 4rem}}

        /* ---------- layout ---------- */
        .nb-container{width:min(80rem,calc(100% - 3rem));margin-inline:auto}
        .nb-section{position:relative;z-index:10;padding:clamp(3.5rem,7vw,5rem) 0}
        .nb-section-hero{padding:clamp(6.5rem,12vw,8.5rem) 0 4.5rem}

        /* ---------- type ---------- */
        .nb-mono{font-family:var(--mono);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;font-weight:500}
        .nb-kicker{font-family:var(--mono);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:var(--primary);font-weight:500}
        .nb-display{margin:1rem 0 0;font-weight:300;letter-spacing:-.055em;line-height:1.02;color:var(--text);font-size:clamp(2.6rem,7vw,5rem)}
        .nb-display-sm{font-size:clamp(2.05rem,4.8vw,3.4rem)}
        .nb-display em{font-style:normal;display:block;color:var(--text-muted)}
        .nb-lead{margin:1.25rem 0 0;max-width:36rem;color:color-mix(in srgb, var(--text) 62%, var(--text-muted));font-size:1.05rem;line-height:1.65}
        .nb-head{max-width:44rem;margin-bottom:2.75rem}
        .nb-head.is-center{text-align:center;margin-inline:auto}
        .nb-head.is-center .nb-lead{margin-inline:auto}
        .nb-tiny{font-size:.72rem;color:var(--text-muted)}

        /* ---------- surfaces ---------- */
        .nb-glass{
          background:var(--card-bg);
          border:1px solid var(--card-border);
          border-radius:var(--radius);
          box-shadow:var(--shadow-card);
          backdrop-filter:blur(14px);
          -webkit-backdrop-filter:blur(14px);
          transition:transform .35s ease,background .35s ease,box-shadow .35s ease;
        }
        .nb-glass:hover{transform:translateY(-4px);box-shadow:var(--shadow-lift)}
        .nb-soft{background:var(--soft-surface);border:1px solid var(--line);border-radius:calc(var(--radius) / 2)}
        .nb-panel{
          position:relative;overflow:hidden;
          padding:clamp(1.25rem,3vw,1.75rem);
          border-radius:var(--radius);
          background:var(--card-bg);
          border:1px solid var(--card-border);
          box-shadow:var(--shadow-soft);
          backdrop-filter:blur(14px);
          -webkit-backdrop-filter:blur(14px);
        }
        .nb-panel::before{
          content:"";position:absolute;top:-1px;left:3rem;height:2px;width:13rem;border-radius:9999px;
          background:linear-gradient(90deg,transparent,color-mix(in srgb, var(--primary) 75%, transparent),transparent);
          animation:nbFlow 4.5s linear infinite;
        }
        @keyframes nbFlow{0%{transform:translateX(-14rem);opacity:0}12%{opacity:1}88%{opacity:1}100%{transform:translateX(calc(100% + 14rem));opacity:0}}

        /* ---------- reveal ---------- */
        .nb-reveal{opacity:0;transform:translateY(22px);filter:blur(6px);
          transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .8s cubic-bezier(.22,1,.36,1),filter .8s cubic-bezier(.22,1,.36,1)}
        .nb-reveal.is-in{opacity:1;transform:translateY(0);filter:blur(0)}
        /* glass cards are both reveal + hover targets: keep the lift snappy, the fade slow */
        .nb-reveal.nb-glass{transition:opacity .8s cubic-bezier(.22,1,.36,1),filter .8s cubic-bezier(.22,1,.36,1),
          transform .35s ease,background .35s ease,box-shadow .35s ease}

        /* ---------- buttons ---------- */
        .nb-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:9999px;
          font-size:.875rem;padding:.85rem 1.5rem;cursor:pointer;border:1px solid transparent;
          transition:transform .25s ease,box-shadow .25s ease,background .25s ease,color .25s ease}
        .nb-btn:hover{transform:translateY(-1px)}
        .nb-btn-primary{color:#fff;background:linear-gradient(180deg,var(--primary),var(--secondary));
          border-color:var(--accent);box-shadow:0 10px 24px color-mix(in srgb, var(--primary) 30%, transparent),inset 0 1px 0 rgba(255,255,255,.35)}
        .nb-btn-primary:hover{box-shadow:0 14px 28px color-mix(in srgb, var(--primary) 38%, transparent),inset 0 1px 0 rgba(255,255,255,.4)}
        .nb-btn-ghost{color:var(--text);background:var(--card-bg);border-color:var(--card-border);box-shadow:var(--shadow-card)}
        .nb-btn-ghost:hover{background:color-mix(in srgb, var(--card-bg) 70%, var(--soft-surface))}
        .nb-btn-sm{padding:.5rem 1rem;font-size:.75rem}
        .nb-cta-row{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:1.75rem}
        .nb-head.is-center .nb-cta-row,.nb-head.is-center .nb-filter{justify-content:center}

        /* ---------- chips ---------- */
        .nb-eyebrow{display:inline-flex;align-items:center;gap:.45rem;padding:.4rem .85rem;border-radius:9999px;
          background:var(--card-bg);border:1px solid var(--card-border);box-shadow:var(--shadow-card);
          color:var(--primary);font-family:var(--mono);font-size:.68rem;font-weight:500;letter-spacing:.08em;text-transform:uppercase}
        .nb-pill{display:inline-flex;align-items:center;gap:.35rem;padding:.28rem .65rem;border-radius:9999px;
          background:var(--tint);color:var(--primary);font-size:.72rem}
        .nb-status{display:inline-flex;align-items:center;gap:.35rem;padding:.25rem .6rem;border-radius:9999px;
          background:var(--tint);color:var(--secondary);font-size:.72rem}
        .nb-tag{display:inline-flex;align-items:center;gap:.35rem;padding:.22rem .6rem;border-radius:9999px;
          border:1px solid var(--line);color:var(--text-muted);font-size:.7rem;letter-spacing:.04em}
        .nb-check{width:1.25rem;height:1.25rem;border-radius:9999px;background:var(--tint);color:var(--primary);
          display:grid;place-items:center;flex-shrink:0}
        .nb-orb{width:2.5rem;height:2.5rem;border-radius:9999px;display:grid;place-items:center;
          background:linear-gradient(180deg,var(--tint),var(--tint-strong));color:var(--primary);
          border:1px solid var(--tint-strong);font-size:1rem}
        .nb-dot{width:.4rem;height:.4rem;border-radius:9999px;background:#34d399;box-shadow:0 0 0 3px rgba(52,211,153,.18)}
        .nb-meta{display:flex;flex-wrap:wrap;gap:.85rem 1.25rem;margin-top:1.5rem;color:var(--text-muted);font-size:.85rem}
        .nb-meta span{display:inline-flex;align-items:center;gap:.4rem}

        /* ---------- nav ---------- */
        .nb-header{position:fixed;inset:0 0 auto;z-index:50;padding:1.25rem 0 0}
        .nb-nav-shell{display:flex;align-items:center;justify-content:space-between;gap:1rem;
          padding:.65rem .75rem .65rem .85rem;border-radius:9999px;
          background:color-mix(in srgb, var(--card-bg) 88%, var(--bg));
          border:1px solid var(--card-border);box-shadow:var(--shadow-card);
          backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
          transition:box-shadow .35s ease,background .35s ease}
        .nb-header.is-scrolled .nb-nav-shell{background:color-mix(in srgb, var(--card-bg) 96%, var(--bg));box-shadow:var(--shadow-soft)}
        .nb-brand{display:flex;align-items:center;gap:.7rem;min-width:0;background:none;border:0;cursor:pointer;padding:0}
        .nb-brand-mark{width:2.25rem;height:2.25rem;border-radius:9999px;display:grid;place-items:center;overflow:hidden;
          background:var(--soft-surface);border:1px solid var(--card-border);color:var(--primary);
          font-weight:600;font-size:.75rem;letter-spacing:-.04em;flex-shrink:0}
        .nb-brand-copy{min-width:0;text-align:left}
        .nb-brand-copy strong{display:block;font-size:.9rem;letter-spacing:-.04em;line-height:1.1;color:var(--text);
          overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:11rem}
        .nb-brand-copy span{display:block;font-size:.68rem;color:var(--text-muted);letter-spacing:-.02em;
          overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:11rem}
        .nb-nav-links{display:none;align-items:center;gap:1.35rem}
        .nb-nav-link{position:relative;font-size:.875rem;color:var(--text-muted);background:none;border:0;cursor:pointer;padding:0;
          transition:color .3s ease}
        .nb-nav-link::after{content:"";position:absolute;left:0;bottom:-.35rem;height:1px;width:0;background:var(--primary);transition:width .3s ease}
        .nb-nav-link:hover,.nb-nav-link.is-active{color:var(--primary)}
        .nb-nav-link:hover::after,.nb-nav-link.is-active::after{width:100%}
        .nb-nav-actions{display:flex;align-items:center;gap:.5rem}
        .nb-menu-toggle{width:2.5rem;height:2.5rem;border-radius:9999px;border:1px solid var(--card-border);
          background:var(--soft-surface);display:grid;place-items:center;gap:5px;cursor:pointer}
        .nb-menu-toggle span{display:block;width:14px;height:1.5px;background:var(--text);transition:transform .25s ease,opacity .25s ease}
        .nb-menu-toggle.is-open span:first-child{transform:translateY(3.25px) rotate(45deg)}
        .nb-menu-toggle.is-open span:last-child{transform:translateY(-3.25px) rotate(-45deg)}
        .nb-mobile-nav{display:none;margin-top:.75rem;padding:1rem;border-radius:1.5rem;
          background:color-mix(in srgb, var(--card-bg) 96%, var(--bg));border:1px solid var(--card-border);
          box-shadow:var(--shadow-soft);backdrop-filter:blur(16px)}
        .nb-mobile-nav.is-open{display:grid;gap:.5rem}
        .nb-mobile-nav button{padding:.65rem .75rem;border-radius:.85rem;color:var(--text);text-align:left;
          background:none;border:0;cursor:pointer;font-size:.95rem}
        .nb-mobile-nav button:hover{background:var(--soft-surface);color:var(--primary)}

        /* ---------- hero ---------- */
        .nb-hero-grid{display:grid;gap:2.5rem;align-items:center}
        .nb-hero-copy{text-align:center}
        .nb-hero-copy .nb-lead{margin-inline:auto}
        .nb-hero-copy .nb-cta-row,.nb-hero-copy .nb-meta{justify-content:center}
        .nb-hero-stage{position:relative;min-height:26rem}
        .nb-bubble{position:absolute;z-index:3;display:flex;flex-direction:column;gap:.15rem;
          padding:.7rem .9rem;border-radius:1.15rem;
          background:color-mix(in srgb, var(--card-bg) 96%, var(--bg));border:1px solid var(--card-border);
          box-shadow:var(--shadow-card);font-size:.76rem;max-width:12rem;opacity:0;
          animation:nbBubbleIn 700ms cubic-bezier(.22,1,.36,1) forwards,nbFloatSoft 4.5s ease-in-out infinite}
        .nb-bubble strong{color:var(--text);font-weight:560;line-height:1.2}
        .nb-bubble span{color:var(--text-muted);line-height:1.3}
        .nb-bubble:nth-child(1){top:4%;left:-2%;animation-delay:300ms,1100ms}
        .nb-bubble:nth-child(2){top:16%;right:-3%;animation-delay:600ms,1400ms}
        .nb-bubble:nth-child(3){bottom:20%;left:-3%;animation-delay:900ms,1700ms;display:none}
        .nb-bubble:nth-child(4){bottom:6%;right:-1%;animation-delay:1200ms,2000ms;display:none}
        @keyframes nbBubbleIn{0%{opacity:0;transform:translateX(18px) translateY(8px) scale(.96);filter:blur(6px)}100%{opacity:1;transform:none;filter:blur(0)}}
        @keyframes nbFloatSoft{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        .nb-hero-card{position:relative;z-index:2;margin:1.5rem auto 0;width:min(100%,26rem);padding:1.25rem;
          border-radius:calc(var(--radius) * .9);
          background:color-mix(in srgb, var(--card-bg) 92%, var(--bg));border:1px solid var(--card-border);
          box-shadow:0 24px 50px -28px rgba(15,23,42,.42),inset 0 1px 0 var(--card-border);
          opacity:0;animation:nbCardIn 700ms cubic-bezier(.22,1,.36,1) .35s forwards}
        @keyframes nbCardIn{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
        .nb-hero-card-top{display:flex;justify-content:space-between;align-items:center;gap:.75rem;margin-bottom:.9rem}
        .nb-hero-portrait{position:relative;width:100%;aspect-ratio:4/5;overflow:hidden;
          border-radius:calc(var(--radius) * .7);border:1px solid var(--card-border)}
        .nb-hero-block{margin-top:.85rem;padding:.85rem;border-radius:calc(var(--radius) * .55);
          background:var(--soft-surface);border:1px solid var(--line)}
        .nb-hero-block p{margin:0;font-size:.88rem;color:var(--text)}
        .nb-hero-row{display:grid;grid-template-columns:1fr 1fr;gap:.75rem;margin-top:.85rem}
        .nb-mini{padding:.75rem;border-radius:calc(var(--radius) * .5);background:var(--soft-surface);border:1px solid var(--line)}
        .nb-mini strong{display:block;margin-top:.2rem;font-size:.92rem;letter-spacing:-.02em;color:var(--text)}

        /* ---------- grids ---------- */
        .nb-grid{display:grid;gap:1rem;grid-template-columns:1fr}
        .nb-grid-2{display:grid;gap:1rem;grid-template-columns:1fr}
        .nb-grid-3{display:grid;gap:1rem;grid-template-columns:1fr}
        .nb-card{padding:1.4rem}
        .nb-card h3{margin:0 0 .45rem;font-size:1.1rem;letter-spacing:-.03em;font-weight:550;color:var(--text)}
        .nb-card p{margin:0;color:var(--text-muted);font-size:.92rem;line-height:1.55}
        .nb-split{display:grid;gap:1.25rem}
        .nb-rows{display:grid;gap:.65rem}
        .nb-row{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:.8rem .95rem;
          border-radius:calc(var(--radius) * .5);background:var(--soft-surface);border:1px solid var(--line);font-size:.88rem;color:var(--text)}
        .nb-row span{color:var(--text-muted)}
        .nb-row strong{color:var(--text);font-weight:550;text-align:right}
        .nb-row strong.is-accent{color:var(--primary);font-size:1.05rem}
        .nb-col-label{margin:0 0 .85rem;font-family:var(--mono);font-size:.72rem;letter-spacing:.08em;
          text-transform:uppercase;color:var(--text-muted)}

        /* ---------- stat strip ---------- */
        .nb-strip{display:grid;grid-template-columns:repeat(2,1fr);gap:.75rem;margin-top:1.5rem}
        .nb-strip-item{padding:1rem;border-radius:calc(var(--radius) * .65);background:var(--card-bg);
          border:1px solid var(--card-border);box-shadow:var(--shadow-card)}
        .nb-strip-item strong{display:block;font-size:1.15rem;letter-spacing:-.03em;color:var(--text)}
        .nb-strip-item b{display:block;font-size:.82rem;font-weight:500;color:var(--text);margin-top:.15rem}
        .nb-strip-item span{color:var(--text-muted);font-size:.8rem}

        /* ---------- steps ---------- */
        .nb-steps{display:grid;gap:1rem;grid-template-columns:1fr}
        .nb-step-num{font-family:var(--mono);font-size:.78rem;color:var(--primary);letter-spacing:.06em;margin-bottom:.65rem}

        /* ---------- skills ---------- */
        .nb-bar{height:2px;width:100%;background:var(--line);border-radius:9999px;overflow:hidden}
        .nb-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--primary),var(--secondary));border-radius:9999px}

        /* ---------- projects ---------- */
        .nb-filter{display:flex;flex-wrap:wrap;gap:.5rem}
        .nb-filter button{padding:.4rem .85rem;border-radius:9999px;font-size:.75rem;letter-spacing:.04em;cursor:pointer;
          border:1px solid var(--card-border);background:var(--card-bg);color:var(--text-muted);transition:all .25s ease}
        .nb-filter button.is-on{background:linear-gradient(180deg,var(--primary),var(--secondary));color:#fff;border-color:var(--accent)}
        .nb-shot{position:relative;display:block;width:100%;overflow:hidden;border:0;padding:0;cursor:pointer;background:var(--soft-surface)}
        .nb-badge{position:absolute;left:1rem;top:1rem;padding:.25rem .65rem;border-radius:9999px;
          background:color-mix(in srgb, var(--card-bg) 92%, var(--bg));border:1px solid var(--card-border);
          color:var(--primary);font-size:.68rem;letter-spacing:.06em;text-transform:uppercase;backdrop-filter:blur(8px)}
        .nb-count{position:absolute;right:.85rem;bottom:.85rem;padding:.2rem .55rem;border-radius:9999px;
          background:color-mix(in srgb, var(--card-bg) 92%, var(--bg));border:1px solid var(--card-border);
          color:var(--text-muted);font-size:.68rem;backdrop-filter:blur(8px)}
        .nb-thumbs{display:flex;gap:.5rem;overflow-x:auto;padding-top:.25rem}
        .nb-thumbs button{position:relative;height:3rem;width:4rem;flex-shrink:0;overflow:hidden;cursor:pointer;padding:0;
          border:1px solid var(--line);border-radius:calc(var(--radius) * .35);background:var(--soft-surface)}
        .nb-links{display:flex;flex-wrap:wrap;gap:1rem;padding-top:.25rem;font-size:.75rem;letter-spacing:.06em;text-transform:uppercase}
        .nb-links a{display:inline-flex;align-items:center;gap:.35rem;color:var(--text-muted);transition:color .25s ease}
        .nb-links a:hover{color:var(--primary)}
        .nb-links a.is-primary{color:var(--primary)}

        /* ---------- services / pricing ---------- */
        .nb-price-line{display:flex;align-items:baseline;gap:.2rem;margin:.75rem 0}
        .nb-price-line .nb-val{font-size:clamp(2rem,4vw,2.75rem);font-weight:300;letter-spacing:-.05em;line-height:1;color:var(--text)}
        .nb-price-line .nb-per{color:var(--text-muted);font-size:.9rem}
        .nb-feature-list{list-style:none;margin:0 0 1.25rem;padding:0;display:grid;gap:.55rem}
        .nb-feature-list li{display:flex;gap:.55rem;align-items:flex-start;font-size:.88rem;color:var(--text)}
        .nb-featured{background:color-mix(in srgb, var(--tint) 55%, var(--card-bg));border-color:var(--tint-strong)}
        .nb-rec{position:absolute;top:1rem;right:1rem;padding:.25rem .65rem;border-radius:9999px;
          background:var(--primary);color:#fff;font-size:.68rem}

        /* ---------- testimonials ---------- */
        .nb-quote{margin:0;font-size:1rem;line-height:1.65;color:var(--text);font-weight:300}
        .nb-avatar{position:relative;height:2.75rem;width:2.75rem;border-radius:9999px;overflow:hidden;flex-shrink:0;
          border:1px solid var(--card-border);background:var(--soft-surface)}

        /* ---------- final cta ---------- */
        .nb-final{position:relative;padding:clamp(2rem,5vw,3rem) clamp(1.25rem,4vw,2.5rem);border-radius:var(--radius);
          background:var(--card-bg);border:1px solid var(--card-border);box-shadow:var(--shadow-soft);
          text-align:center;overflow:hidden;backdrop-filter:blur(14px)}
        .nb-final .nb-lead{margin-inline:auto}
        .nb-final .nb-cta-row{justify-content:center}
        .nb-final-float{position:absolute;z-index:2;padding:.7rem .9rem;border-radius:1.1rem;
          background:color-mix(in srgb, var(--card-bg) 94%, var(--bg));border:1px solid var(--card-border);
          box-shadow:var(--shadow-card);font-size:.78rem;display:none;text-align:left;max-width:11rem}
        .nb-final-float strong{display:block;margin-bottom:.15rem;color:var(--text)}
        .nb-final-float span{color:var(--text-muted)}
        .nb-final-float.is-one{left:2.5rem;top:3rem;animation:nbFinalOne 5.5s ease-in-out infinite}
        .nb-final-float.is-two{right:2.5rem;bottom:3rem;animation:nbFinalTwo 6.25s ease-in-out infinite}
        @keyframes nbFinalOne{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-10px) rotate(-3deg)}}
        @keyframes nbFinalTwo{0%,100%{transform:translateY(0) rotate(5deg)}50%{transform:translateY(10px) rotate(3deg)}}
        .nb-contact-row{display:flex;flex-wrap:wrap;justify-content:center;gap:1rem 2rem;margin-top:2rem}
        .nb-contact-row a,.nb-contact-row span{display:inline-flex;align-items:center;gap:.5rem;font-size:.9rem;color:var(--text-muted);transition:color .25s ease}
        .nb-contact-row a:hover{color:var(--primary)}
        .nb-socials{display:flex;flex-wrap:wrap;justify-content:center;gap:.6rem;margin-top:1.75rem}
        .nb-social{display:inline-flex;align-items:center;gap:.45rem;height:2.4rem;min-width:2.4rem;padding:0 .7rem;
          border-radius:9999px;border:1px solid var(--card-border);background:var(--card-bg);color:var(--text-muted);
          font-size:.78rem;transition:transform .25s ease,color .25s ease}
        .nb-social:hover{transform:translateY(-2px);color:var(--primary)}

        /* ---------- footer ---------- */
        .nb-footer{position:relative;z-index:10;margin-top:1rem;
          background:var(--card-bg);border-top:1px solid var(--card-border);
          box-shadow:0 -18px 55px -40px rgba(15,23,42,.45),inset 0 1px 0 var(--card-border);backdrop-filter:blur(18px)}
        .nb-footer-inner{display:grid;gap:2rem;padding:2.5rem 0 1.5rem}
        .nb-footer-brand p{margin:.85rem 0 0;max-width:22rem;color:var(--text-muted);font-size:.9rem}
        .nb-footer-cols{display:grid;gap:1.25rem;grid-template-columns:repeat(2,minmax(0,1fr))}
        .nb-footer-col h4{margin:0 0 .75rem;font-family:var(--mono);font-size:.7rem;letter-spacing:.08em;
          text-transform:uppercase;color:var(--text-muted)}
        .nb-footer-col button,.nb-footer-col a{display:block;padding:.28rem 0;color:var(--text);font-size:.9rem;
          background:none;border:0;cursor:pointer;text-align:left;transition:color .2s ease}
        .nb-footer-col button:hover,.nb-footer-col a:hover{color:var(--primary)}
        .nb-footer-bottom{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.75rem;padding:1rem 0 1.5rem;
          border-top:1px solid var(--line);color:var(--text-muted);font-size:.82rem}
        .nb-footer .nb-brand-copy strong,.nb-footer .nb-brand-copy span{max-width:none}

        /* ---------- contact form skin ---------- */
        #contact form input,#contact form textarea,#contact form select{
          background-color:var(--soft-surface)!important;border-color:var(--line)!important;color:var(--text)!important;
          border-radius:calc(var(--radius) / 2.5);
        }
        #contact form input::placeholder,#contact form textarea::placeholder{color:var(--text-muted)!important;opacity:.8}
        #contact form input:focus,#contact form textarea:focus,#contact form select:focus{
          border-color:var(--primary)!important;
          box-shadow:0 0 0 3px color-mix(in srgb, var(--primary) 18%, transparent)!important;
        }
        #contact form label{color:var(--text)!important}
        #contact form button[type="submit"]{
          background:linear-gradient(180deg,var(--primary),var(--secondary))!important;color:#fff!important;border-radius:9999px!important}
        #contact form label[class*="border-dashed"]{border-color:var(--line)!important;background-color:var(--soft-surface)!important}
        #contact form input[type="radio"],#contact form input[type="checkbox"]{accent-color:var(--primary)}

        /* ---------- responsive ---------- */
        @media (min-width:640px){
          .nb-grid-2{grid-template-columns:repeat(2,1fr)}
          .nb-grid-3{grid-template-columns:repeat(2,1fr)}
          .nb-grid{grid-template-columns:repeat(2,1fr)}
          .nb-steps{grid-template-columns:repeat(2,1fr)}
          .nb-strip{grid-template-columns:repeat(4,1fr)}
          .nb-footer-cols{grid-template-columns:repeat(3,1fr)}
          .nb-span-2{grid-column:span 2}
        }
        @media (min-width:900px){
          .nb-nav-links{display:flex}
          .nb-menu-toggle{display:none}
          .nb-hero-grid{grid-template-columns:1.05fr .95fr;gap:1.5rem}
          .nb-hero-copy{text-align:left}
          .nb-hero-copy .nb-lead{margin-inline:0}
          .nb-hero-copy .nb-cta-row,.nb-hero-copy .nb-meta{justify-content:flex-start}
          .nb-bubble:nth-child(3),.nb-bubble:nth-child(4){display:flex}
          .nb-grid{grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))}
          .nb-grid-3{grid-template-columns:repeat(3,1fr)}
          .nb-steps{grid-template-columns:repeat(3,1fr)}
          .nb-split{grid-template-columns:1fr 1fr}
          .nb-split-wide{grid-template-columns:1.05fr .95fr;align-items:start}
          .nb-final-float{display:block}
          .nb-footer-inner{grid-template-columns:1.3fr 1fr}
          .nb-span-3{grid-column:span 3}
        }

        @media (prefers-reduced-motion: reduce){
          .nb-root *,.nb-root *::before,.nb-root *::after{animation:none!important;transition:none!important}
          .nb-reveal{opacity:1;transform:none;filter:none}
          .nb-bubble,.nb-hero-card{opacity:1}
        }
      `}</style>

      <AmbientBackground
        showBlobs={merged.showAmbientBlobs}
        showDots={merged.showDotGrid}
        liquid={{
          enabled: merged.showLiquidBackdrop !== false,
          background: merged.backgroundColor,
          glow: merged.heroGlowColor,
          primary: merged.primaryColor,
          secondary: merged.secondaryColor,
          intensity: Number(merged.liquidIntensity ?? 0.85),
        }}
      />

      <header className={`nb-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="nb-container">
          <div className="nb-nav-shell">
            <button
              type="button"
              className="nb-brand"
              onClick={() => handleNav({ href: nav.logoHref, openInNewTab: nav.logoOpenInNewTab })}
              aria-label={nav.logoText || "Home"}
            >
              <span className="nb-brand-mark">
                {!logoFailed && logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt=""
                    className="h-full w-full object-contain p-1"
                    onError={() => setLogoFailed(true)}
                  />
                ) : (
                  (nav.logoText || portfolio?.profile?.name || "P").slice(0, 2).toUpperCase()
                )}
              </span>
              <span className="nb-brand-copy">
                <strong>{nav.logoText || portfolio?.profile?.name || "Portfolio"}</strong>
                {portfolio?.profile?.headline && <span>{portfolio.profile.headline}</span>}
              </span>
            </button>

            <nav className="nb-nav-links" aria-label="Primary">
              {nav.navLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link)}
                  className={`nb-nav-link ${link.activeId && link.activeId === activeId ? "is-active" : ""}`}
                >
                  {link.label}
                </button>
              ))}
            </nav>

            <div className="nb-nav-actions">
              {nav.showCta && nav.ctaLabel && (
                <button
                  type="button"
                  onClick={() => handleNav({ href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab })}
                  data-analytics-event="contact_click"
                  data-analytics-label="Nav — CTA"
                  className="nb-btn nb-btn-primary nb-btn-sm"
                >
                  {nav.ctaLabel}
                </button>
              )}
              <button
                type="button"
                className={`nb-menu-toggle ${menuOpen ? "is-open" : ""}`}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span />
                <span />
              </button>
            </div>
          </div>

          <div className={`nb-mobile-nav ${menuOpen ? "is-open" : ""}`}>
            {nav.navLinks.map((link) => (
              <button key={link.id} type="button" onClick={() => handleNav(link)}>
                {link.label}
              </button>
            ))}
            {nav.showCta && nav.ctaLabel && (
              <button
                type="button"
                onClick={() => handleNav({ href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab })}
                data-analytics-event="contact_click"
                data-analytics-label="Mobile Nav — CTA"
                className="nb-btn nb-btn-primary"
                style={{ marginTop: ".25rem" }}
              >
                {nav.ctaLabel}
              </button>
            )}
          </div>
        </div>
      </header>

      <main>
        {sectionsToRender.map((id) =>
          isSectionVisible(portfolio?.sectionVisibility, id) ? sectionMap[id] : null
        )}
      </main>

      <FooterBlock
        portfolio={portfolio}
        nav={nav}
        logoUrl={logoFailed ? null : logoUrl}
        onNav={handleNav}
      />
    </div>
  );
}

export default NimbusTemplateView;

/* ─── hero ───────────────────────────────────────────────────────── */

function HeroBlock({ profile, projects, stats, scrollToSection }) {
  if (!profile) return null;
  const hasSignal =
    profile.name || profile.headline || profile.tagline || profile.avatar || projects?.[0]?.thumbnail;
  if (!hasSignal) return null;

  const heroImg = profile.avatar || projects?.[0]?.thumbnail;
  const bubbles = stats.slice(0, 4);
  const miniStats = stats.slice(0, 2);

  return (
    <section id="hero" data-section="hero" className="nb-section nb-section-hero">
      <div className="nb-container nb-hero-grid">
        <Reveal className="nb-hero-copy">
          {profile.availability && (
            <div className="nb-eyebrow">
              <Sparkles size={13} />
              {profile.availability}
            </div>
          )}
          {profile.name && (
            <h1 className="nb-display">
              {profile.name}
              {profile.headline && <em>{profile.headline}</em>}
            </h1>
          )}
          {profile.tagline && <p className="nb-lead">{profile.tagline}</p>}

          <div className="nb-cta-row">
            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              data-analytics-event="contact_click"
              data-analytics-label="Hero — Get in touch"
              className="nb-btn nb-btn-primary"
            >
              Get in touch
            </button>
            {projects?.length > 0 && (
              <button
                type="button"
                onClick={() => scrollToSection("projects")}
                className="nb-btn nb-btn-ghost"
              >
                See the work
              </button>
            )}
            {profile.resumeUrl && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="resume_download"
                data-analytics-label="Hero — Download CV"
                className="nb-btn nb-btn-ghost"
              >
                <Download size={14} />
                Download CV
              </a>
            )}
          </div>

          <div className="nb-meta">
            {profile.availability && (
              <span>
                <i className="nb-dot" />
                {profile.availability}
              </span>
            )}
            {profile.location && (
              <span>
                <MapPin size={13} />
                {profile.location}
              </span>
            )}
            {profile.languages?.length > 0 && (
              <span>
                {profile.languages
                  .map((l) => (l.level ? `${l.name} · ${l.level}` : l.name))
                  .join("  ·  ")}
              </span>
            )}
          </div>
        </Reveal>

        <div className="nb-hero-stage">
          {bubbles.map((b, i) => (
            <div className="nb-bubble" key={`${b.label}-${i}`}>
              <strong>
                {b.value} {b.label}
              </strong>
              <span>{b.note}</span>
            </div>
          ))}

          <article className="nb-hero-card">
            <div className="nb-hero-card-top">
              <span className="nb-mono" style={{ color: "var(--text-muted)" }}>
                Profile
              </span>
              {profile.location && <span className="nb-pill">{profile.location}</span>}
            </div>

            {heroImg && (
              <div className="nb-hero-portrait">
                <SafeImage
                  src={heroImg}
                  alt={profile.name || "Portrait"}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            )}

            {(profile.tagline || profile.headline) && (
              <div className="nb-hero-block">
                <div className="nb-tiny" style={{ marginBottom: ".35rem" }}>
                  Currently
                </div>
                <p>{profile.headline || profile.tagline}</p>
              </div>
            )}

            {miniStats.length > 0 && (
              <div className="nb-hero-row">
                {miniStats.map((s, i) => (
                  <div className="nb-mini" key={i}>
                    <div className="nb-tiny">{s.label}</div>
                    <strong>{s.value}</strong>
                  </div>
                ))}
              </div>
            )}

            {profile.email && (
              <div className="nb-hero-block">
                <div className="nb-tiny" style={{ marginBottom: ".35rem" }}>
                  Reach me
                </div>
                <p>{profile.email}</p>
              </div>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}

/* ─── about ──────────────────────────────────────────────────────── */

function AboutBlock({ about, profile, stats, scrollToSection, heading }) {
  if (!about) return null;
  const img = about.aboutImage || profile?.avatar;
  const highlights = Array.isArray(about.highlights) ? about.highlights.filter((h) => h?.text) : [];
  const has =
    about.summary || about.description || img || highlights.length > 0 || about.yearsOfExperience;
  if (!has) return null;

  const paragraphs = String(about.description || "")
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section id="about" data-section="about" className="nb-section">
      <div className="nb-container">
        <SectionHead kicker="Why it matters" title={heading} lead={about.summary} />

        {highlights.length > 0 && (
          <div className="nb-grid">
            {highlights.map((h, i) => (
              <Reveal key={i} delay={i * 0.08} className="nb-glass nb-card">
                <div className="nb-orb">
                  {h.icon ? <SavedMedia value={h.icon} label={h.text} size={18} /> : ROMAN[i] || "•"}
                </div>
                <h3>{h.text}</h3>
                {h.description && <p>{h.description}</p>}
              </Reveal>
            ))}
          </div>
        )}

        {(paragraphs.length > 0 || img || stats.length > 0) && (
          <Reveal className="nb-panel" style={{ marginTop: highlights.length ? "2rem" : 0 }}>
            <div className="nb-head" style={{ marginBottom: "1.5rem" }}>
              <Kicker>The story</Kicker>
              <h3
                style={{
                  margin: ".4rem 0 0",
                  fontSize: "clamp(1.4rem,3vw,2rem)",
                  fontWeight: 300,
                  letterSpacing: "-.04em",
                  color: "var(--text)",
                }}
              >
                {about.summary || heading}
              </h3>
            </div>

            <div className="nb-split">
              <div>
                {img && (
                  <div
                    className="nb-hero-portrait"
                    style={{ marginBottom: paragraphs.length ? "1rem" : 0 }}
                  >
                    <SafeImage src={img} alt={heading} fill unoptimized className="object-cover" />
                    {about.yearsOfExperience != null && about.yearsOfExperience !== "" && (
                      <div
                        className="nb-glass"
                        style={{
                          position: "absolute",
                          right: ".85rem",
                          bottom: ".85rem",
                          padding: ".7rem 1rem",
                          borderRadius: "1rem",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: "1.6rem",
                            fontWeight: 300,
                            letterSpacing: "-.04em",
                            color: "var(--primary)",
                          }}
                        >
                          {about.yearsOfExperience}+
                        </p>
                        <p className="nb-mono" style={{ margin: 0, color: "var(--text-muted)" }}>
                          Years
                        </p>
                      </div>
                    )}
                  </div>
                )}
                {paragraphs.length > 0 && (
                  <div style={{ display: "grid", gap: ".85rem" }}>
                    {paragraphs.map((p, i) => (
                      <p
                        key={i}
                        style={{
                          margin: 0,
                          color: "var(--text-muted)",
                          fontSize: ".95rem",
                          lineHeight: 1.7,
                        }}
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {stats.length > 0 && (
                <div>
                  <h4 className="nb-col-label">By the numbers</h4>
                  <div className="nb-rows">
                    {stats.slice(0, 5).map((s, i) => (
                      <div className="nb-row" key={i}>
                        <span>{s.label}</span>
                        <strong className="is-accent">{s.value}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="nb-cta-row">
                    <button
                      type="button"
                      className="nb-btn nb-btn-ghost"
                      onClick={() => scrollToSection("projects")}
                    >
                      Explore the work
                    </button>
                    <button
                      type="button"
                      className="nb-btn nb-btn-primary"
                      data-analytics-event="contact_click"
                      data-analytics-label="About — Start a project"
                      onClick={() => scrollToSection("contact")}
                    >
                      Start a project
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        )}

        {stats.length > 0 && (
          <Reveal className="nb-strip">
            {stats.slice(0, 4).map((s, i) => (
              <div className="nb-strip-item" key={i}>
                <strong>{s.value}</strong>
                <b>{s.label}</b>
                <span>{s.note}</span>
              </div>
            ))}
          </Reveal>
        )}
      </div>
    </section>
  );
}

/* ─── skills ─────────────────────────────────────────────────────── */

function SkillsBlock({ skills, heading }) {
  if (!skills || skills.length === 0) return null;
  const sorted = sortedBy(skills);
  const groups = sorted.reduce((acc, s) => {
    const cat = s.category || "General";
    (acc[cat] ||= []).push(s);
    return acc;
  }, {});
  const entries = Object.entries(groups);

  return (
    <section id="skills" data-section="skills" className="nb-section">
      <div className="nb-container">
        <SectionHead
          kicker="Core capabilities"
          title={heading}
          lead={`${sorted.length} tools and crafts across ${entries.length} ${
            entries.length === 1 ? "area" : "areas"
          } — the toolkit behind the work.`}
        />

        <div className="nb-grid-3">
          {entries.map(([cat, items], gi) => (
            <Reveal key={cat} delay={(gi % 3) * 0.08} className="nb-glass nb-card">
              <div className="nb-status">
                {items.length} {items.length === 1 ? "skill" : "skills"}
              </div>
              <h3 style={{ marginTop: ".85rem" }}>{cat}</h3>
              <ul style={{ listStyle: "none", margin: "1rem 0 0", padding: 0, display: "grid", gap: ".85rem" }}>
                {items.map((s, i) => (
                  <li key={s.name || i} style={{ display: "grid", gap: ".4rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: ".75rem" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: ".5rem", color: "var(--text)", fontSize: ".92rem" }}>
                        {s.icon && <SavedMedia value={s.icon} label={s.name} size={16} />}
                        {s.name}
                      </span>
                      {s.level != null && s.level !== "" && (
                        <span className="nb-tiny">
                          {typeof s.level === "number" ? `${s.level}%` : s.level}
                        </span>
                      )}
                    </div>
                    {typeof s.level === "number" && (
                      <div className="nb-bar">
                        <i style={{ width: `${Math.max(0, Math.min(100, s.level))}%` }} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── projects ───────────────────────────────────────────────────── */

function ProjectsBlock({ projects, heading }) {
  const [filter, setFilter] = useState("All");
  const [lb, setLb] = useState(null);

  if (!projects || projects.length === 0) return null;
  const sorted = sortedBy(projects);
  const cats = ["All", ...Array.from(new Set(sorted.map((p) => p.category).filter(Boolean)))];
  const filtered = filter === "All" ? sorted : sorted.filter((p) => p.category === filter);

  const openGallery = (project, start = 0) => {
    const imgs = galleryOf(project);
    if (!imgs.length) return;
    setLb({ images: imgs, index: start, title: project.title });
  };

  return (
    <section id="projects" data-section="projects" className="nb-section">
      <div className="nb-container">
        <SectionHead
          kicker="Selected work"
          title={heading}
          lead="Projects, launches, and case studies — the problems, the craft, and what shipped."
        >
          {cats.length > 2 && (
            <div className="nb-filter" style={{ marginTop: "1.5rem" }}>
              {cats.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  className={filter === c ? "is-on" : ""}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </SectionHead>

        <div className="nb-grid-3">
          {filtered.map((p, i) => {
            const imgs = galleryOf(p);
            const cover = imgs[0];
            const rest = imgs.slice(1);
            return (
              <Reveal
                as="article"
                key={`${p.slug || p.title}-${i}`}
                delay={(i % 3) * 0.08}
                className={`nb-glass ${p.featured ? "nb-span-2 nb-span-3" : ""}`}
                style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
              >
                {cover && (
                  <button
                    type="button"
                    className="nb-shot"
                    style={{ aspectRatio: p.featured ? "16 / 9" : "16 / 10" }}
                    onClick={() => openGallery(p, 0)}
                    data-analytics-event="project_click"
                    data-analytics-label={`Project — ${p.title}`}
                    aria-label={`Open ${p.title}`}
                  >
                    <SafeImage
                      src={cover}
                      alt={p.title}
                      fill
                      unoptimized
                      className="object-cover transition duration-700 hover:scale-105"
                    />
                    {p.featured && <span className="nb-badge">Featured</span>}
                    {p.mediaType === "video" && (
                      <span
                        className="nb-badge"
                        style={{ left: "50%", top: "50%", transform: "translate(-50%,-50%)", padding: ".55rem" }}
                      >
                        <Play size={16} />
                      </span>
                    )}
                    {imgs.length > 1 && <span className="nb-count">{imgs.length} frames</span>}
                  </button>
                )}

                <div style={{ padding: "1.25rem", display: "grid", gap: ".7rem", flexGrow: 1 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem", alignItems: "center" }}>
                    {p.category && <span className="nb-status">{p.category}</span>}
                    {(p.startDate || p.endDate) && (
                      <span className="nb-tiny">
                        {yearOf(p.startDate)}
                        {p.endDate ? ` — ${yearOf(p.endDate)}` : ""}
                      </span>
                    )}
                  </div>

                  <h3 style={{ margin: 0, fontSize: "1.2rem", letterSpacing: "-.03em", fontWeight: 550, color: "var(--text)" }}>
                    {p.title}
                  </h3>

                  {p.description && (
                    <p style={{ margin: 0, color: "var(--text-muted)", fontSize: ".92rem", lineHeight: 1.6 }}>
                      {p.description}
                    </p>
                  )}

                  {(p.client || p.role) && (
                    <div className="nb-rows">
                      {p.client && (
                        <div className="nb-row">
                          <span>Client</span>
                          <strong>{p.client}</strong>
                        </div>
                      )}
                      {p.role && (
                        <div className="nb-row">
                          <span>Role</span>
                          <strong>{p.role}</strong>
                        </div>
                      )}
                    </div>
                  )}

                  {p.tags?.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: ".4rem" }}>
                      {p.tags.map((t) => (
                        <span key={t} className="nb-tag">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  {p.technologies?.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: ".75rem" }}>
                      {p.technologies.map((tech, ti) => (
                        <span
                          key={ti}
                          style={{ display: "inline-flex", alignItems: "center", gap: ".4rem", fontSize: ".8rem", color: "var(--text-muted)" }}
                        >
                          {tech.icon && <SavedMedia value={tech.icon} label={tech.name} size={14} />}
                          {tech.name}
                        </span>
                      ))}
                    </div>
                  )}

                  {rest.length > 0 && (
                    <div className="nb-thumbs">
                      {rest.map((src, ri) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => openGallery(p, ri + 1)}
                          data-analytics-event="project_click"
                          data-analytics-label={`Gallery — ${p.title}`}
                          aria-label={`Open image ${ri + 2}`}
                        >
                          <SafeImage src={src} alt="" fill unoptimized className="object-cover" />
                        </button>
                      ))}
                    </div>
                  )}

                  {p.caseStudy && <p className="nb-tiny" style={{ margin: 0 }}>{p.caseStudy}</p>}

                  <div className="nb-links" style={{ marginTop: "auto" }}>
                    {p.liveUrl && (
                      <a href={p.liveUrl} target="_blank" rel="noreferrer" className="is-primary">
                        Live <ArrowUpRight size={12} />
                      </a>
                    )}
                    {p.githubUrl && (
                      <a href={p.githubUrl} target="_blank" rel="noreferrer">
                        Code <ExternalLink size={12} />
                      </a>
                    )}
                    {p.videoUrl && (
                      <a href={p.videoUrl} target="_blank" rel="noreferrer">
                        Video <Play size={12} />
                      </a>
                    )}
                    {p.externalUrl && !p.liveUrl && (
                      <a href={p.externalUrl} target="_blank" rel="noreferrer">
                        Link <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </Reveal>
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
              setLb((c) => ({ ...c, index: (c.index - 1 + c.images.length) % c.images.length }))
            }
            onNext={() => setLb((c) => ({ ...c, index: (c.index + 1) % c.images.length }))}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

/* ─── publications ───────────────────────────────────────────────── */

function PublicationsBlock({ publications, heading }) {
  if (!publications || publications.length === 0) return null;
  const sorted = sortedBy(publications);

  return (
    <section id="publications" data-section="publications" className="nb-section">
      <div className="nb-container">
        <SectionHead
          kicker="Published"
          title={heading}
          lead="Articles, papers, and talks — thinking made public."
        />

        <div className="nb-grid-3">
          {sorted.map((pub, i) => {
            const inner = (
              <>
                {pub.thumbnail && (
                  <div style={{ position: "relative", aspectRatio: "16 / 10", overflow: "hidden" }}>
                    <SafeImage src={pub.thumbnail} alt={pub.title} fill unoptimized className="object-cover" />
                  </div>
                )}
                <div style={{ padding: "1.25rem", display: "grid", gap: ".5rem" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem", alignItems: "center" }}>
                    {pub.publisher && <span className="nb-status">{pub.publisher}</span>}
                    {pub.date && <span className="nb-tiny">{yearOf(pub.date)}</span>}
                  </div>
                  <h3 style={{ margin: 0, fontSize: "1.1rem", letterSpacing: "-.03em", fontWeight: 550, color: "var(--text)" }}>
                    {pub.title}
                  </h3>
                  {pub.author && <p className="nb-tiny" style={{ margin: 0 }}>{pub.author}</p>}
                  {pub.description && (
                    <p style={{ margin: 0, color: "var(--text-muted)", fontSize: ".9rem", lineHeight: 1.6 }}>
                      {pub.description}
                    </p>
                  )}
                  {pub.url && (
                    <div className="nb-links">
                      <span className="is-primary" style={{ display: "inline-flex", alignItems: "center", gap: ".35rem", color: "var(--primary)" }}>
                        Read <ArrowUpRight size={12} />
                      </span>
                    </div>
                  )}
                </div>
              </>
            );

            return pub.url ? (
              <Reveal
                as="a"
                key={pub.title || i}
                delay={(i % 3) * 0.08}
                href={pub.url}
                target="_blank"
                rel="noreferrer"
                className="nb-glass"
                style={{ overflow: "hidden", display: "block" }}
              >
                {inner}
              </Reveal>
            ) : (
              <Reveal key={pub.title || i} delay={(i % 3) * 0.08} className="nb-glass" style={{ overflow: "hidden" }}>
                {inner}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── services ───────────────────────────────────────────────────── */

function ServicesBlock({ services, scrollToSection, heading }) {
  if (!services || services.length === 0) return null;
  const sorted = sortedBy(services).filter((s) => !s.hidden);
  if (!sorted.length) return null;

  const featuredIndex = sorted.findIndex((s) => s.featured);
  const highlight = featuredIndex >= 0 ? featuredIndex : sorted.length >= 3 ? 1 : -1;

  return (
    <section id="services" data-section="services" className="nb-section">
      <div className="nb-container">
        <SectionHead
          center
          kicker="Ways to work"
          title={heading}
          lead="Pick the engagement that matches where you are — scope, timeline, and price up front."
        />

        <div className="nb-grid-3">
          {sorted.map((s, i) => {
            const perks = Array.isArray(s.features)
              ? s.features.filter(Boolean)
              : Array.isArray(s.deliverables)
                ? s.deliverables.filter(Boolean)
                : [];
            return (
              <Reveal
                key={s.title || i}
                delay={(i % 3) * 0.08}
                className={`nb-glass nb-card ${i === highlight ? "nb-featured" : ""}`}
                style={{ position: "relative", display: "flex", flexDirection: "column" }}
              >
                {i === highlight && <span className="nb-rec">Most picked</span>}

                {s.icon ? (
                  <div className="nb-orb" style={{ marginBottom: "1rem" }}>
                    <SavedMedia value={s.icon} label={s.title} size={18} />
                  </div>
                ) : (
                  <div className="nb-mono" style={{ color: "var(--text-muted)" }}>
                    {pad2(i + 1)}
                  </div>
                )}

                <h3 style={{ fontSize: "1.2rem" }}>{s.title}</h3>

                {(s.price || s.priceUnit) && (
                  <div className="nb-price-line">
                    <span className="nb-val">{s.price}</span>
                    {s.priceUnit && <span className="nb-per">/ {s.priceUnit}</span>}
                  </div>
                )}

                {s.description && <p style={{ marginBottom: "1rem" }}>{s.description}</p>}

                {perks.length > 0 && (
                  <ul className="nb-feature-list">
                    {perks.map((f, fi) => (
                      <li key={fi}>
                        <span className="nb-check">
                          <Check size={11} />
                        </span>
                        {typeof f === "string" ? f : f?.text || f?.name}
                      </li>
                    ))}
                  </ul>
                )}

                <div style={{ marginTop: "auto", paddingTop: "1rem", borderTop: "1px solid var(--line)" }}>
                  {s.timeline && (
                    <p className="nb-tiny" style={{ margin: "0 0 .85rem" }}>
                      Timeline · {s.timeline}
                    </p>
                  )}
                  {s.ctaUrl ? (
                    <a
                      href={s.ctaUrl}
                      data-analytics-event="service_click"
                      data-analytics-label={`Service — ${s.title}`}
                      className={`nb-btn ${i === highlight ? "nb-btn-primary" : "nb-btn-ghost"}`}
                      style={{ width: "100%" }}
                    >
                      {s.ctaLabel || "Inquire"}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => scrollToSection("contact")}
                      data-analytics-event="service_click"
                      data-analytics-label={`Service — ${s.title}`}
                      className={`nb-btn ${i === highlight ? "nb-btn-primary" : "nb-btn-ghost"}`}
                      style={{ width: "100%" }}
                    >
                      Inquire
                    </button>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── experience ─────────────────────────────────────────────────── */

function ExperienceBlock({ experience, heading }) {
  if (!experience || experience.length === 0) return null;
  const sorted = sortedBy(experience);

  return (
    <section id="experience" data-section="experience" className="nb-section">
      <div className="nb-container">
        <SectionHead
          center
          kicker="The path"
          title={heading}
          lead="Roles, teams, and what changed while I was there."
        />

        <div className="nb-steps">
          {sorted.map((exp, i) => (
            <Reveal key={`${exp.company}-${exp.role}-${i}`} delay={(i % 3) * 0.08} className="nb-glass nb-card">
              <div className="nb-step-num">{pad2(i + 1)}</div>

              <div style={{ display: "flex", alignItems: "flex-start", gap: ".75rem" }}>
                {exp.logo ? (
                  <span
                    style={{
                      position: "relative",
                      height: "2.5rem",
                      width: "2.5rem",
                      flexShrink: 0,
                      overflow: "hidden",
                      borderRadius: "9999px",
                      border: "1px solid var(--card-border)",
                      background: "var(--soft-surface)",
                    }}
                  >
                    <SafeImage src={exp.logo} alt={exp.company || ""} fill unoptimized className="object-contain" />
                  </span>
                ) : (
                  <span className="nb-orb" style={{ marginBottom: 0 }}>
                    {(exp.company || "?")[0]}
                  </span>
                )}
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ margin: 0 }}>{exp.role}</h3>
                  <p style={{ margin: ".15rem 0 0", color: "var(--primary)", fontSize: ".9rem" }}>{exp.company}</p>
                </div>
              </div>

              {exp.description && <p style={{ marginTop: ".9rem" }}>{exp.description}</p>}

              {exp.achievements?.length > 0 && (
                <ul className="nb-feature-list" style={{ marginTop: ".9rem", marginBottom: 0 }}>
                  {exp.achievements.map((a, j) => (
                    <li key={j}>
                      <span className="nb-check">
                        <Check size={11} />
                      </span>
                      {a}
                    </li>
                  ))}
                </ul>
              )}

              <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem", marginTop: "1rem" }}>
                <span className="nb-pill">
                  {yearOf(exp.startDate)} — {exp.currentlyWorking ? "Present" : yearOf(exp.endDate)}
                </span>
                {exp.type && <span className="nb-tag">{exp.type}</span>}
                {exp.location && <span className="nb-tag">{exp.location}</span>}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── education ──────────────────────────────────────────────────── */

function EducationBlock({ education, heading }) {
  if (!education || education.length === 0) return null;
  const sorted = sortedBy(education);

  return (
    <section id="education" data-section="education" className="nb-section">
      <div className="nb-container">
        <SectionHead kicker="Foundations" title={heading} />

        <div className="nb-grid-2">
          {sorted.map((ed, i) => (
            <Reveal key={`${ed.institution}-${i}`} delay={(i % 2) * 0.08} className="nb-glass nb-card">
              <div style={{ display: "flex", gap: ".85rem" }}>
                {ed.logo ? (
                  <span
                    style={{
                      position: "relative",
                      height: "2.5rem",
                      width: "2.5rem",
                      flexShrink: 0,
                      overflow: "hidden",
                      borderRadius: "9999px",
                      border: "1px solid var(--card-border)",
                      background: "var(--soft-surface)",
                    }}
                  >
                    <SafeImage src={ed.logo} alt="" fill unoptimized className="object-contain" />
                  </span>
                ) : (
                  <span className="nb-orb">{(ed.institution || "?")[0]}</span>
                )}
                <div style={{ minWidth: 0 }}>
                  <h3>{[ed.degree, ed.field].filter(Boolean).join(" · ")}</h3>
                  <p style={{ color: "var(--primary)", fontSize: ".9rem" }}>{ed.institution}</p>
                  <p className="nb-tiny" style={{ marginTop: ".25rem" }}>
                    {[yearOf(ed.startDate), yearOf(ed.endDate)].filter(Boolean).join(" — ")}
                    {ed.location ? ` · ${ed.location}` : ""}
                  </p>
                  {ed.grade && (
                    <span className="nb-tag" style={{ marginTop: ".5rem" }}>
                      {ed.grade}
                    </span>
                  )}
                  {ed.description && <p style={{ marginTop: ".7rem" }}>{ed.description}</p>}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── credentials ────────────────────────────────────────────────── */

function CredentialsBlock({ certifications, achievements, heading }) {
  const certs = sortedBy(certifications);
  const achs = sortedBy(achievements);
  if (!certs.length && !achs.length) return null;

  return (
    <section id="credentials" data-section="credentials" className="nb-section">
      <div className="nb-container nb-split nb-split-wide">
        <Reveal>
          <Kicker>Proof of work</Kicker>
          <h2 className="nb-display nb-display-sm">{heading}</h2>
          <p className="nb-lead">
            Certifications, awards, and the recognition that came out of the work.
          </p>

          {certs.length > 0 && (
            <article className="nb-glass nb-card" style={{ marginTop: "1.5rem" }}>
              <Kicker>Certifications</Kicker>
              <div className="nb-rows" style={{ marginTop: "1rem" }}>
                {certs.map((c, i) => (
                  <div className="nb-row" key={c.title || i} style={{ alignItems: "flex-start" }}>
                    <span style={{ display: "flex", gap: ".65rem", alignItems: "flex-start" }}>
                      <span className="nb-check">
                        <Check size={11} />
                      </span>
                      <span>
                        <strong style={{ display: "block", color: "var(--text)", textAlign: "left" }}>{c.title}</strong>
                        {c.issuer && <span style={{ fontSize: ".8rem" }}>{c.issuer}</span>}
                        {c.credentialUrl && (
                          <a
                            href={c.credentialUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: ".3rem",
                              marginTop: ".25rem",
                              fontSize: ".75rem",
                              color: "var(--primary)",
                            }}
                          >
                            Credential <ExternalLink size={11} />
                          </a>
                        )}
                      </span>
                    </span>
                    <strong className="nb-tiny">
                      {[yearOf(c.issueDate), c.expiryDate && `exp ${yearOf(c.expiryDate)}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </strong>
                  </div>
                ))}
              </div>
            </article>
          )}
        </Reveal>

        {achs.length > 0 && (
          <div className="nb-grid-2" style={{ gap: ".85rem" }}>
            {achs.map((a, i) => (
              <Reveal key={a.title || i} delay={0.08 + (i % 2) * 0.08} className="nb-glass nb-card">
                <div className="nb-orb" style={{ marginBottom: ".85rem" }}>
                  <Star size={16} />
                </div>
                <h3>{a.title}</h3>
                {a.organization && (
                  <p style={{ color: "var(--primary)", fontSize: ".88rem" }}>{a.organization}</p>
                )}
                {a.date && (
                  <p className="nb-tiny" style={{ marginTop: ".25rem" }}>
                    {yearOf(a.date)}
                  </p>
                )}
                {a.description && <p style={{ marginTop: ".6rem" }}>{a.description}</p>}
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── testimonials ───────────────────────────────────────────────── */

function TestimonialsBlock({ testimonials, heading }) {
  const [index, setIndex] = useState(0);
  if (!testimonials || testimonials.length === 0) return null;
  const sorted = sortedBy(testimonials);
  const featured = sorted[index % sorted.length];
  const rest = sorted.filter((_, i) => i !== index % sorted.length).slice(0, 3);

  return (
    <section id="testimonials" data-section="testimonials" className="nb-section">
      <div className="nb-container">
        <SectionHead
          center
          kicker="Kind words"
          title={heading}
          lead="What the people on the other side of the work say about it."
        />

        <Reveal className="nb-panel">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35 }}
            >
              {featured.rating ? (
                <div style={{ display: "flex", gap: ".2rem", marginBottom: "1rem" }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={15}
                      style={{ color: i < featured.rating ? "var(--primary)" : "var(--line)" }}
                      fill={i < featured.rating ? "currentColor" : "none"}
                    />
                  ))}
                </div>
              ) : null}

              {featured.message && (
                <p
                  className="nb-display nb-display-sm"
                  style={{ margin: 0, fontSize: "clamp(1.35rem,3vw,2rem)", lineHeight: 1.35 }}
                >
                  “{featured.message}”
                </p>
              )}

              <div style={{ display: "flex", alignItems: "center", gap: ".85rem", marginTop: "1.5rem" }}>
                {featured.avatar && (
                  <span className="nb-avatar">
                    <SafeImage src={featured.avatar} alt={featured.name || ""} fill unoptimized className="object-cover" />
                  </span>
                )}
                <div>
                  {featured.name && (
                    <strong style={{ display: "block", fontWeight: 550, color: "var(--text)", fontSize: ".95rem" }}>
                      {featured.name}
                    </strong>
                  )}
                  {(featured.role || featured.company) && (
                    <span className="nb-tiny">{[featured.role, featured.company].filter(Boolean).join(" · ")}</span>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {sorted.length > 1 && (
            <div style={{ display: "flex", gap: ".5rem", marginTop: "1.75rem" }}>
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() => setIndex((i) => (i - 1 + sorted.length) % sorted.length)}
                className="nb-btn nb-btn-ghost nb-btn-sm"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => setIndex((i) => (i + 1) % sorted.length)}
                className="nb-btn nb-btn-ghost nb-btn-sm"
              >
                <ChevronRight size={16} />
              </button>
              <span className="nb-tiny" style={{ alignSelf: "center", marginLeft: ".5rem" }}>
                {(index % sorted.length) + 1} / {sorted.length}
              </span>
            </div>
          )}
        </Reveal>

        {rest.length > 0 && (
          <div className="nb-grid-3" style={{ marginTop: "1rem" }}>
            {rest.map((t, i) => (
              <Reveal key={t.name || i} delay={(i % 3) * 0.08} className="nb-glass nb-card">
                <div className="nb-mono" style={{ color: "var(--text-muted)" }}>
                  {t.company || t.role || "Client"}
                </div>
                {t.message && (
                  <p className="nb-quote" style={{ marginTop: ".85rem" }}>
                    “{t.message}”
                  </p>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: ".7rem", marginTop: "1.1rem" }}>
                  {t.avatar && (
                    <span className="nb-avatar">
                      <SafeImage src={t.avatar} alt={t.name || ""} fill unoptimized className="object-cover" />
                    </span>
                  )}
                  <div>
                    {t.name && (
                      <strong style={{ display: "block", fontWeight: 550, color: "var(--text)", fontSize: ".9rem" }}>
                        {t.name}
                      </strong>
                    )}
                    {(t.role || t.company) && (
                      <span className="nb-tiny">{[t.role, t.company].filter(Boolean).join(" · ")}</span>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── contact ────────────────────────────────────────────────────── */

function ContactBlock({ profile, socialLinks, contactForm, portfolioId, scrollToSection, heading }) {
  if (!profile && !contactForm?.isEnabled) return null;
  const socialKeys = Object.keys(SOCIAL_META);
  const hasSocial = socialKeys.some((k) => socialLinks?.[k]) || socialLinks?.customLinks?.length > 0;

  return (
    <section id="contact" data-section="contact" className="nb-section">
      <div className="nb-container">
        <Reveal className="nb-final">
          {profile?.availability && (
            <div className="nb-final-float is-one">
              <strong>Available</strong>
              <span>{profile.availability}</span>
            </div>
          )}
          {profile?.location && (
            <div className="nb-final-float is-two">
              <strong>Based in</strong>
              <span>{profile.location}</span>
            </div>
          )}

          <Kicker>Final step</Kicker>
          <h2 className="nb-display nb-display-sm" style={{ marginInline: "auto", maxWidth: "22ch" }}>
            {heading}
          </h2>
          {profile?.tagline && <p className="nb-lead">{profile.tagline}</p>}

          <div className="nb-cta-row">
            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                data-analytics-event="contact_click"
                data-analytics-label="Contact — Email CTA"
                className="nb-btn nb-btn-primary"
              >
                <Mail size={15} />
                Send an email
              </a>
            )}
            {profile?.resumeUrl && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                data-analytics-event="resume_download"
                data-analytics-label="Contact — Download CV"
                className="nb-btn nb-btn-ghost"
              >
                <Download size={14} />
                Download CV
              </a>
            )}
          </div>

          <div className="nb-contact-row">
            {profile?.email && (
              <a href={`mailto:${profile.email}`}>
                <Mail size={15} />
                {profile.email}
              </a>
            )}
            {profile?.phone && (
              <a href={`tel:${String(profile.phone).replace(/\s/g, "")}`}>
                <Phone size={15} />
                {profile.phone}
              </a>
            )}
            {profile?.location && (
              <span>
                <MapPin size={15} />
                {profile.location}
              </span>
            )}
            {profile?.website && (
              <a href={profile.website} target="_blank" rel="noreferrer">
                <ExternalLink size={15} />
                {profile.website.replace(/^https?:\/\//, "")}
              </a>
            )}
          </div>

          {hasSocial && (
            <div className="nb-socials">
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
                    className="nb-social"
                    style={{ justifyContent: "center", padding: 0, width: "2.4rem" }}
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
                  className="nb-social"
                >
                  <SavedMedia value={link.icon} label={link.label} size={15} fallback={<ExternalLink size={14} />} />
                  {link.label}
                </a>
              ))}
            </div>
          )}

          {contactForm?.isEnabled && contactForm?.fields?.length > 0 && (
            <div
              className="nb-glass"
              style={{ margin: "2.5rem auto 0", maxWidth: "36rem", padding: "1.5rem", textAlign: "left" }}
            >
              <ContactFormRenderer portfolioId={portfolioId} contactForm={contactForm} />
            </div>
          )}

          <div className="nb-meta" style={{ justifyContent: "center" }}>
            {profile?.availability && <span>{profile.availability}</span>}
            <span>Replies within a couple of days</span>
            {profile?.languages?.length > 0 && (
              <span>{profile.languages.map((l) => l.name).join(" · ")}</span>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── footer ─────────────────────────────────────────────────────── */

function FooterBlock({ portfolio, nav, logoUrl, onNav }) {
  const profile = portfolio?.profile || {};
  const year = new Date().getFullYear();
  const links = nav.navLinks || [];
  const half = Math.ceil(links.length / 2);
  const colA = links.slice(0, half);
  const colB = links.slice(half);

  return (
    <footer className="nb-footer">
      <div className="nb-container">
        <div className="nb-footer-inner">
          <div className="nb-footer-brand">
            <div className="nb-brand" style={{ cursor: "default" }}>
              <span className="nb-brand-mark">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoUrl} alt="" className="h-full w-full object-contain p-1" />
                ) : (
                  (nav.logoText || profile.name || "P").slice(0, 2).toUpperCase()
                )}
              </span>
              <span className="nb-brand-copy">
                <strong>{nav.logoText || profile.name || "Portfolio"}</strong>
                {profile.headline && <span>{profile.headline}</span>}
              </span>
            </div>
            {(profile.tagline || portfolio?.about?.summary) && (
              <p>{profile.tagline || portfolio.about.summary}</p>
            )}
            {profile.location && (
              <p style={{ marginTop: ".5rem", fontSize: ".82rem" }}>{profile.location}</p>
            )}
          </div>

          <div className="nb-footer-cols">
            {colA.length > 0 && (
              <div className="nb-footer-col">
                <h4>Explore</h4>
                {colA.map((l) => (
                  <button key={l.id} type="button" onClick={() => onNav(l)}>
                    {l.label}
                  </button>
                ))}
              </div>
            )}
            {colB.length > 0 && (
              <div className="nb-footer-col">
                <h4>More</h4>
                {colB.map((l) => (
                  <button key={l.id} type="button" onClick={() => onNav(l)}>
                    {l.label}
                  </button>
                ))}
              </div>
            )}
            <div className="nb-footer-col">
              <h4>Connect</h4>
              {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
              {profile.phone && (
                <a href={`tel:${String(profile.phone).replace(/\s/g, "")}`}>{profile.phone}</a>
              )}
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noreferrer">
                  {profile.website.replace(/^https?:\/\//, "")}
                </a>
              )}
              {Object.keys(SOCIAL_META).map((key) => {
                const url = portfolio?.socialLinks?.[key];
                if (!url) return null;
                return (
                  <a key={key} href={url} target="_blank" rel="noreferrer">
                    {SOCIAL_META[key].label}
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="nb-footer-bottom">
          <span>
            © {year} {profile.name || nav.logoText || "Portfolio"}. All rights reserved.
          </span>
          {profile.availability && <span>{profile.availability}</span>}
        </div>
      </div>
    </footer>
  );
}
