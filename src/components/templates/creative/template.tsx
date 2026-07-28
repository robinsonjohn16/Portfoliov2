// @ts-nocheck
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { Icon } from '@iconify/react';
import Image from 'next/image';
import { 
  ArrowUpRight, 
  ArrowRight, 
  ChevronDown, 
  ChevronUp, 
  MoreHorizontal,
  Menu,
  Mail, 
  Phone, 
  MapPin, 
  Star, 
  Sparkles,
  ExternalLink,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap
} from 'lucide-react';
import { SavedMedia } from '@/components/ui/SavedMedia';

import { 
  TEMPLATE_DEFAULT_CUSTOMIZATION,
  TEMPLATE_CUSTOMIZATION_FIELDS,
  TEMPLATE_COLOR_PRESETS
} from './manifest';

import { buildAutoNavLinks, resolveNavbar } from '@/lib/navbar';
import { isSectionVisible, getOrderedLiveSections, getSectionTitle } from '@/lib/portfolio-sections';
import { getPortfolioBrandAssets } from '@/lib/portfolio-brand-assets';
import { getTemplateIcon } from '@/lib/template-icons';

// Re-export manifest constants
export { TEMPLATE_DEFAULT_CUSTOMIZATION, TEMPLATE_CUSTOMIZATION_FIELDS, TEMPLATE_COLOR_PRESETS };

export function getCreativeAssets(portfolio) {
  return getPortfolioBrandAssets(portfolio);
}

export function CreativeTemplateView({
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
  const [isCompact, setIsCompact] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };

  // Listen to scroll to shrink navigation bar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) {
        setIsCompact(true);
      } else {
        setIsCompact(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll parallax reference for 3D Flying Cards in Hero
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  // Perspective transforms for the flying cards
  const cardX1 = useTransform(scrollYProgress, [0.0, 0.5], [0, 80]);
  const cardY1 = useTransform(scrollYProgress, [0.0, 0.5], [0, 320]);
  const cardR1 = useTransform(scrollYProgress, [0.0, 0.5], [10, 25]);
  const cardS1 = useTransform(scrollYProgress, [0.0, 0.5], [1, 0.92]);
  const cardO1 = useTransform(scrollYProgress, [0.35, 0.5], [1, 0]);

  const cardX2 = useTransform(scrollYProgress, [0.1, 0.6], [0, 140]);
  const cardY2 = useTransform(scrollYProgress, [0.1, 0.6], [0, 340]);
  const cardR2 = useTransform(scrollYProgress, [0.1, 0.6], [15, 28]);
  const cardS2 = useTransform(scrollYProgress, [0.1, 0.6], [1, 0.92]);
  const cardO2 = useTransform(scrollYProgress, [0.45, 0.6], [1, 0]);

  const cardX3 = useTransform(scrollYProgress, [0.2, 0.7], [0, -80]);
  const cardY3 = useTransform(scrollYProgress, [0.2, 0.7], [0, 360]);
  const cardR3 = useTransform(scrollYProgress, [0.2, 0.7], [3.5, -15]);
  const cardS3 = useTransform(scrollYProgress, [0.2, 0.7], [1, 0.92]);
  const cardO3 = useTransform(scrollYProgress, [0.55, 0.7], [1, 0]);

  const cardX4 = useTransform(scrollYProgress, [0.3, 0.8], [0, -140]);
  const cardY4 = useTransform(scrollYProgress, [0.3, 0.8], [0, 380]);
  const cardR4 = useTransform(scrollYProgress, [0.3, 0.8], [-3.5, -20]);
  const cardS4 = useTransform(scrollYProgress, [0.3, 0.8], [1, 0.92]);
  const cardO4 = useTransform(scrollYProgress, [0.65, 0.8], [1, 0]);

  const cardTransforms = {
    cardX1, cardY1, cardR1, cardS1, cardO1,
    cardX2, cardY2, cardR2, cardS2, cardO2,
    cardX3, cardY3, cardR3, cardS3, cardO3,
    cardX4, cardY4, cardR4, cardS4, cardO4
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  // Resolve dynamic section visibility + ordering
  const showSection = (id) => isSectionVisible(portfolio?.sectionVisibility, id);
  const sectionsToRender = getOrderedLiveSections(portfolio?.sectionVisibility, portfolio?.sectionOrder);
  const heading = (id, fallback) => getSectionTitle(portfolio?.sectionTitles, id, fallback);

  // Resolve navbar data
  const resolvedNavbar = resolveNavbar(
    portfolio?.navbar || {}, 
    portfolio, 
    buildAutoNavLinks(portfolio)
  );

  const INLINE_NAV_MAX = 4;
  const navLinks = resolvedNavbar.navLinks;
  const useNavMenu = navLinks.length > INLINE_NAV_MAX;
  const navMenuRef = useRef(null);

  const handleNavClick = (item) => {
    const href = String(item?.href || "").trim();
    if (href.startsWith("#")) {
      scrollToSection(href.slice(1));
      return;
    }
    if (item?.openInNewTab || /^https?:\/\//i.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer");
    } else if (href) {
      window.location.href = href;
    }
    setMobileMenuOpen(false);
  };

  const handleCtaClick = () => {
    const href = String(resolvedNavbar.ctaHref || "").trim();
    if (href.startsWith("#")) {
      scrollToSection(href.slice(1));
      return;
    }
    if (resolvedNavbar.ctaOpenInNewTab || /^https?:\/\//i.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer");
    } else if (href) {
      window.location.href = href;
    }
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    const onPointerDown = (event) => {
      if (navMenuRef.current && !navMenuRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [isCompact]);

  // Dynamic Fonts Mapping
  const fontStyle = merged.fontFamily === 'Space Grotesk' ? "'Space Grotesk', sans-serif" :
                    merged.fontFamily === 'Outfit' ? "'Outfit', sans-serif" :
                    merged.fontFamily === 'Playfair Display' ? "'Playfair Display', serif" :
                    merged.fontFamily === 'JetBrains Mono' ? "'JetBrains Mono', monospace" :
                    "'Inter', sans-serif";

  // Section mapping for all 11 required section ids
  const sectionMap = {
    hero: (
      <HeroBlock 
        key="hero"
        profile={portfolio?.profile}
        projects={portfolio?.projects}
        cardTransforms={cardTransforms}
        scrollToSection={scrollToSection}
        merged={merged}
      />
    ),
    about: (
      <AboutBlock 
        key="about"
        about={portfolio?.about}
        merged={merged}
        heading={heading('about', 'About Me')}
      />
    ),
    skills: (
      <SkillsBlock 
        key="skills"
        skills={portfolio?.skills}
        merged={merged}
        heading={heading('skills', 'A high-performance stack curated for speed & precision.')}
      />
    ),
    projects: (
      <ProjectsBlock 
        key="projects"
        projects={portfolio?.projects}
        merged={merged}
        heading={heading('projects', 'Featured Work')}
      />
    ),
    publications: (
      <PublicationsBlock 
        key="publications"
        publications={portfolio?.publications}
        merged={merged}
        heading={heading('publications', 'Publications')}
      />
    ),
    services: (
      <ServicesBlock 
        key="services"
        services={portfolio?.services}
        merged={merged}
        heading={heading('services', 'Comprehensive creative packages.')}
      />
    ),
    experience: (
      <ExperienceBlock 
        key="experience"
        experience={portfolio?.experience}
        merged={merged}
        heading={heading('experience', 'Experience')}
      />
    ),
    education: (
      <EducationBlock 
        key="education"
        education={portfolio?.education}
        merged={merged}
        heading={heading('education', 'Education')}
      />
    ),
    credentials: (
      <CredentialsBlock 
        key="credentials"
        certifications={portfolio?.certifications}
        achievements={portfolio?.achievements}
        merged={merged}
        heading={heading('credentials', 'Credentials')}
      />
    ),
    testimonials: (
      <TestimonialsBlock 
        key="testimonials"
        testimonials={portfolio?.testimonials}
        merged={merged}
        heading={heading('testimonials', 'Trusted by Creators & Brands')}
      />
    ),
    contact: (
      <ContactBlock 
        key="contact"
        profile={portfolio?.profile}
        socialLinks={portfolio?.socialLinks}
        merged={merged}
        heading={heading('contact', "Let's launch something exceptional.")}
      />
    )
  };

  return (
    <div 
      ref={containerRef}
      style={{ fontFamily: fontStyle, backgroundColor: merged.backgroundColor }}
      className={`min-h-screen text-black antialiased relative overflow-x-hidden pb-16 ${merged.showGridPattern ? 'bg-grid-pattern' : ''}`}
    >
      {/* 1. Dynamic style tag containing color token bindings */}
      <style>{`
        :root {
          --primary: ${merged.primaryColor};
          --secondary: ${merged.secondaryColor};
          --accent: ${merged.accentColor};
          --bg: ${merged.backgroundColor};
          --text: ${merged.textColor};
          --text-muted: ${merged.textSecondaryColor};
          --card-bg: ${merged.cardBackgroundColor};
          --card-border: ${merged.cardBorderColor};
          --radius: ${merged.borderRadius};
        }
        .dynamic-primary-bg { background-color: var(--primary) !important; }
        .dynamic-primary-text { color: var(--primary) !important; }
        .dynamic-secondary-bg { background-color: var(--secondary) !important; }
        .dynamic-secondary-text { color: var(--secondary) !important; }
        .dynamic-bg { background-color: var(--bg) !important; }
        .dynamic-text { color: var(--text) !important; }
        .dynamic-text-muted { color: var(--text-muted) !important; }
        .dynamic-card-bg { background-color: var(--card-bg) !important; }
        .dynamic-card-border { border-color: var(--card-border) !important; }
        .dynamic-radius { border-radius: var(--radius) !important; }
        .bg-grid-pattern {
          background-image: radial-gradient(rgba(0,0,0,0.03) 1px, transparent 1px);
          background-size: 24px 24px;
        }
        ${merged.glassmorphism ? `
          .glass-card {
            background-color: rgba(255, 255, 255, 0.4) !important;
            backdrop-filter: blur(12px) !important;
            border-color: rgba(255, 255, 255, 0.2) !important;
          }
        ` : ''}
      `}</style>

      {/* FIXED MORPHING NAVIGATION (FLYING PILL) */}
      <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4">
        <AnimatePresence mode="wait">
          {!isCompact ? (
            /* FULL EXTENDED NAVBAR */
            <motion.nav 
              key="full-nav"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
              className="w-full h-[56px] bg-white/90 backdrop-blur-xl rounded-full border border-gray-100 shadow-[0_12px_40px_rgba(0,0,0,0.06)] px-3 sm:px-4 flex items-center gap-2 sm:gap-3 max-w-[min(100%,920px)]"
            >
              {/* Logo / Name */}
              <div 
                className="flex items-center gap-2 cursor-pointer shrink-0 min-w-0 max-w-[42%] sm:max-w-none" 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                {portfolio?.profile?.avatar && (
                  <Image 
                    src={portfolio.profile.avatar} 
                    alt={portfolio.profile.name || "Profile"} 
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-full object-cover border border-gray-100 shadow-sm shrink-0"
                    unoptimized
                  />
                )}
                <span className="text-[13px] md:text-[14px] font-bold text-gray-950 tracking-tight truncate">
                  {resolvedNavbar.logoText}
                </span>
              </div>

              {/* Inline links on md+ when they fit; otherwise menu covers them */}
              {!useNavMenu && (
                <div className="hidden md:flex flex-1 min-w-0 items-center justify-center gap-3 lg:gap-4 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {navLinks.map((item) => (
                    <button 
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item)} 
                      className="shrink-0 text-[12px] lg:text-[13px] font-semibold text-gray-800 hover:text-[var(--primary)] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}

              {useNavMenu && (
                <div className="hidden md:flex flex-1 min-w-0" aria-hidden />
              )}

              {/* Menu button — many links or small screens */}
              {(useNavMenu || navLinks.length > 0) && (
                <div ref={navMenuRef} className={`relative shrink-0 ${useNavMenu ? "" : "md:hidden"}`}>
                  <button 
                    type="button"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="w-9 h-9 flex items-center justify-center bg-gray-50 rounded-full text-gray-700 hover:text-[var(--primary)] hover:bg-gray-100 transition-all cursor-pointer"
                    aria-label="Open navigation menu"
                    aria-expanded={mobileMenuOpen}
                  >
                    {useNavMenu ? <Menu size={18} /> : <MoreHorizontal size={18} />}
                  </button>

                  <AnimatePresence>
                    {mobileMenuOpen && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 12 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-3 w-52 sm:w-56 max-h-[min(70vh,420px)] overflow-y-auto bg-white rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.15)] border border-gray-100 py-1.5 z-50"
                      >
                        {navLinks.map((item) => (
                          <button 
                            key={item.id}
                            type="button"
                            onClick={() => handleNavClick(item)} 
                            className="w-full text-left px-4 py-2.5 text-[13.5px] font-medium text-gray-700 hover:bg-gray-50 hover:text-[var(--primary)] transition-all flex items-center justify-between gap-3 cursor-pointer"
                          >
                            <span className="truncate">{item.label}</span>
                            <ArrowUpRight size={14} className="opacity-40 shrink-0" />
                          </button>
                        ))}
                        {resolvedNavbar.showCta && (
                          <>
                            <div className="h-px bg-gray-100 my-1" />
                            <button 
                              type="button"
                              onClick={handleCtaClick} 
                              className="w-full text-left px-4 py-2.5 text-[13.5px] font-bold text-[var(--primary)] hover:bg-orange-50 transition-all flex items-center justify-between gap-3 cursor-pointer"
                            >
                              <span className="truncate">{resolvedNavbar.ctaLabel}</span>
                              <ArrowRight size={14} className="shrink-0" />
                            </button>
                          </>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Contact Button */}
              {resolvedNavbar.showCta && (
                <button 
                  type="button"
                  onClick={handleCtaClick}
                  className="shrink-0 bg-gray-950 text-white text-[11.5px] sm:text-[12.5px] font-semibold px-3 sm:px-4 py-2 rounded-full hover:bg-[var(--primary)] active:scale-95 transition-all duration-300 cursor-pointer whitespace-nowrap max-w-[120px] sm:max-w-none truncate"
                >
                  {resolvedNavbar.ctaLabel}
                </button>
              )}
            </motion.nav>
          ) : (
            /* COMPACT MINIMALIST PILL NAVBAR ON SCROLL */
            <motion.nav 
              key="compact-nav"
              initial={{ scale: 0.8, opacity: 0, y: -10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
              className="h-[56px] bg-white/95 backdrop-blur-xl rounded-full border border-gray-100 shadow-[0_16px_48px_rgba(0,0,0,0.1)] px-4 flex items-center justify-between gap-3 w-auto max-w-[min(100%,420px)] md:max-w-[min(100%,520px)]"
            >
              <div 
                className="flex items-center gap-2 cursor-pointer min-w-0" 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                {portfolio?.profile?.avatar && (
                  <Image 
                    src={portfolio.profile.avatar} 
                    alt="avatar" 
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-full object-cover border border-gray-200 shrink-0"
                    unoptimized
                  />
                )}
                <span className="text-[12.5px] font-bold text-gray-950 tracking-tight truncate max-w-[120px]">
                  {resolvedNavbar.logoText}
                </span>
              </div>

              <div className="h-4 w-px bg-gray-200 shrink-0" />

              {/* Options menu — always used when compact */}
              <div ref={navMenuRef} className="relative shrink-0">
                <button 
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="w-8 h-8 flex items-center justify-center bg-gray-50 rounded-full text-gray-700 hover:text-[var(--primary)] hover:bg-gray-100 transition-all cursor-pointer"
                  aria-label="Open navigation menu"
                  aria-expanded={mobileMenuOpen}
                >
                  <Menu size={18} />
                </button>

                <AnimatePresence>
                  {mobileMenuOpen && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 15 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-3 w-52 sm:w-56 max-h-[min(70vh,420px)] overflow-y-auto bg-white rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.15)] border border-gray-100 py-1.5 z-50"
                    >
                      {navLinks.map((item) => (
                        <button 
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item)} 
                          className="w-full text-left px-4 py-2.5 text-[13.5px] font-medium text-gray-700 hover:bg-gray-50 hover:text-[var(--primary)] transition-all flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <span className="truncate">{item.label}</span>
                          <ArrowUpRight size={14} className="opacity-40 shrink-0" />
                        </button>
                      ))}
                      {resolvedNavbar.showCta && (
                        <>
                          <div className="h-px bg-gray-100 my-1" />
                          <button 
                            type="button"
                            onClick={handleCtaClick} 
                            className="w-full text-left px-4 py-2.5 text-[13.5px] font-bold text-[var(--primary)] hover:bg-orange-50 transition-all flex items-center justify-between gap-3 cursor-pointer"
                          >
                            <span className="truncate">{resolvedNavbar.ctaLabel}</span>
                            <ArrowRight size={14} className="shrink-0" />
                          </button>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      {/* CORE WRAPPED MAIN PANEL */}
      <main className="w-full flex flex-col pt-16">
        {sectionsToRender.map((secId) => {
          return showSection(secId) ? sectionMap[secId] : null;
        })}
      </main>
    </div>
  );
}

// ==========================================
// INDIVIDUAL BLOCKS DEFINITIONS (WITH CHECK)
// ==========================================

// 1. HERO BLOCK
function HeroBlock({ profile, projects = [], cardTransforms, scrollToSection, merged }) {
  if (!profile) return null;

  const { cardX1, cardY1, cardR1, cardS1, cardO1, cardX2, cardY2, cardR2, cardS2, cardO2, cardX3, cardY3, cardR3, cardS3, cardO3, cardX4, cardY4, cardR4, cardS4, cardO4 } = cardTransforms;
  const stackProjects = projects.slice(0, 4);

  return (
    <section 
      id="hero" 
      data-section="hero"
      className="w-full min-h-[720px] lg:min-h-[810px] flex flex-col justify-between relative py-12 md:py-16 lg:py-20 z-10"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 flex flex-col justify-between h-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center h-full my-auto z-10">
          
          <div className="lg:col-span-7 flex flex-col items-start gap-8">
            {profile.availability && (
              <div className="inline-flex items-center gap-2.5 bg-white border border-gray-100 rounded-full px-4 py-2 shadow-sm">
                <span className="relative flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
                </span>
                <span className="text-[12px] font-semibold text-gray-600 tracking-wider uppercase font-mono">
                  {profile.availability}
                </span>
              </div>
            )}

            <h1 className="text-[44px] sm:text-[54px] lg:text-[64px] font-medium leading-[1.05] tracking-tight max-w-2xl text-black">
              {(profile.headline || "Design that sells. Edits that hook.").split(" ").map((word, i) => (
                <span key={i} className={`inline-block mr-3 select-none ${i < 2 ? 'dynamic-primary-text' : 'dynamic-text-muted'}`}>
                  {word}
                </span>
              ))}
            </h1>

            <p className="text-[18px] md:text-[20px] text-gray-600 leading-[1.45] max-w-lg font-sans">
              {profile.tagline || "One creative, full pipeline, zero handoff chaos."}
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <button 
                onClick={() => scrollToSection('projects')}
                className="dynamic-primary-bg hover:opacity-90 text-white text-[15px] font-semibold px-8 py-4 rounded-full flex items-center gap-2 transition-all active:scale-95 cursor-pointer shadow-md"
              >
                View Work
                <ArrowRight size={18} />
              </button>
              <button 
                onClick={() => scrollToSection('contact')}
                className="bg-gray-900 hover:bg-gray-800 text-white text-[15px] font-semibold px-8 py-4 rounded-full flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                Discuss Project
              </button>
            </div>
          </div>

          {/* Hero Right: 3D stacked flying cards representation */}
          <div className="lg:col-span-5 h-[420px] lg:h-[500px] w-full relative flex items-center justify-center mt-12 lg:mt-0">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ perspective: "1200px" }}>
              {stackProjects[3] && (
                <motion.div 
                  style={{ x: cardX4, y: cardY4, rotate: cardR4, scale: cardS4, opacity: cardO4, transformStyle: "preserve-3d" }}
                  className="absolute w-[240px] h-[190px] sm:w-[320px] sm:h-[250px] bg-white rounded-2xl shadow-sm border border-gray-100 p-3 overflow-hidden pointer-events-auto flex flex-col justify-between left-[5%] bottom-[12%]"
                >
                  <div className="w-full h-[78%] rounded-xl overflow-hidden relative">
                    <Image src={stackProjects[3].thumbnail} alt={stackProjects[3].title} width={320} height={180} className="w-full h-full object-cover" unoptimized />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[13px] font-bold text-gray-800 truncate">{stackProjects[3].title}</span>
                    <ArrowUpRight size={14} className="text-gray-400" />
                  </div>
                </motion.div>
              )}

              {stackProjects[2] && (
                <motion.div 
                  style={{ x: cardX3, y: cardY3, rotate: cardR3, scale: cardS3, opacity: cardO3, transformStyle: "preserve-3d" }}
                  className="absolute w-[240px] h-[190px] sm:w-[320px] sm:h-[250px] bg-white rounded-2xl shadow-md border border-gray-100 p-3 overflow-hidden pointer-events-auto flex flex-col justify-between left-[15%] top-[10%]"
                >
                  <div className="w-full h-[78%] rounded-xl overflow-hidden relative">
                    <Image src={stackProjects[2].thumbnail} alt={stackProjects[2].title} width={320} height={180} className="w-full h-full object-cover" unoptimized />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[13px] font-bold text-gray-800 truncate">{stackProjects[2].title}</span>
                    <ArrowUpRight size={14} className="text-gray-400" />
                  </div>
                </motion.div>
              )}

              {stackProjects[1] && (
                <motion.div 
                  style={{ x: cardX2, y: cardY2, rotate: cardR2, scale: cardS2, opacity: cardO2, transformStyle: "preserve-3d" }}
                  className="absolute w-[260px] h-[210px] sm:w-[340px] sm:h-[280px] bg-white rounded-2xl shadow-lg border border-gray-100 p-3 overflow-hidden pointer-events-auto flex flex-col justify-between right-[5%] top-[8%]"
                >
                  <div className="w-full h-[80%] rounded-xl overflow-hidden relative">
                    <Image src={stackProjects[1].thumbnail} alt={stackProjects[1].title} width={340} height={210} className="w-full h-full object-cover" unoptimized />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[14px] font-bold text-gray-800 truncate">{stackProjects[1].title}</span>
                    <ArrowUpRight size={14} className="text-gray-400" />
                  </div>
                </motion.div>
              )}

              {stackProjects[0] && (
                <motion.div 
                  style={{ x: cardX1, y: cardY1, rotate: cardR1, scale: cardS1, opacity: cardO1, transformStyle: "preserve-3d" }}
                  className="absolute w-[260px] h-[210px] sm:w-[350px] sm:h-[280px] bg-white rounded-2xl shadow-2xl border border-gray-150 p-3.5 overflow-hidden pointer-events-auto flex flex-col justify-between right-[10%] bottom-[5%] z-20"
                >
                  <div className="w-full h-[80%] rounded-xl overflow-hidden relative">
                    <Image src={stackProjects[0].thumbnail} alt={stackProjects[0].title} width={350} height={224} className="w-full h-full object-cover" unoptimized />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[14px] font-bold text-[var(--primary)] truncate">{stackProjects[0].title}</span>
                    <span className="text-[12px] font-medium text-gray-400 flex items-center gap-1 shrink-0">View <ArrowUpRight size={12} /></span>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// 2. ABOUT BLOCK
function AboutBlock({ about, merged, heading = 'About Me' }) {
  if (!about) return null;
  const hasContent =
    about.summary || about.description || about.aboutImage ||
    (about.highlights && about.highlights.length > 0) || about.yearsOfExperience;
  if (!hasContent) return null;

  return (
    <section 
      id="about" 
      data-section="about"
      className="w-full relative py-16 md:py-24 z-20 border-b dynamic-card-border"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div>
              <span className="text-[12px] font-bold text-[var(--primary)] uppercase tracking-widest block mb-2 font-mono">
                My Story & Philosophy
              </span>
              <h2 className="text-[36px] md:text-[46px] font-medium tracking-tight text-black leading-tight">
                {heading}
              </h2>
            </div>

            {about.summary && (
              <div className="bg-orange-50/40 rounded-2xl p-6 border border-orange-100/30">
                <span className="text-[12px] font-bold text-gray-800 uppercase tracking-widest block mb-2 font-mono">
                  The Mission
                </span>
                <p className="text-[18px] md:text-[20px] text-gray-800 leading-relaxed font-sans">
                  {about.summary}
                </p>
              </div>
            )}

            {about.highlights && about.highlights.length > 0 && (
              <div className="flex flex-col gap-4 mt-2">
                <h4 className="text-[14px] font-bold text-gray-950 uppercase tracking-wider font-mono">Highlights</h4>
                <div className="grid grid-cols-1 gap-3">
                  {about.highlights.map((hl, idx) => (
                    <div key={idx} className="flex items-center gap-3.5 bg-gray-50/80 border border-gray-100 rounded-xl p-3">
                      <div className="w-9 h-9 rounded-lg bg-orange-100/50 flex items-center justify-center text-[var(--primary)] shrink-0">
                        {hl.icon ? <SavedMedia value={hl.icon} label={hl.text} size={18} /> : <Sparkles size={16} />}
                      </div>
                      <span className="text-[14px] font-medium text-gray-700 font-sans">{hl.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 flex flex-col gap-8">
            {about.aboutImage && (
              <div className="w-full aspect-[16/9] rounded-3xl overflow-hidden border border-gray-100 relative shadow-sm max-h-[340px]">
                <Image src={about.aboutImage} alt="Profile" width={640} height={360} className="w-full h-full object-cover" unoptimized />
              </div>
            )}

            <div className="flex flex-col gap-6 text-gray-700 text-[16px] md:text-[18px] leading-relaxed font-sans">
              {(about.description || "").split('\n\n').map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {about.yearsOfExperience && (
              <div className="grid grid-cols-3 gap-4 border-t border-gray-150 pt-8 mt-4">
                <div>
                  <p className="text-[32px] md:text-[40px] font-bold text-[var(--primary)] font-mono leading-none">{about.yearsOfExperience}+</p>
                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mt-1 font-mono">Years Experience</p>
                </div>
                <div>
                  <p className="text-[32px] md:text-[40px] font-bold text-gray-900 font-mono leading-none">20+</p>
                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mt-1 font-mono">Clients</p>
                </div>
                <div>
                  <p className="text-[32px] md:text-[40px] font-bold text-gray-950 font-mono leading-none">100%</p>
                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mt-1 font-mono">Delivery Rate</p>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}

// 3. SKILLS BLOCK
function SkillsBlock({ skills = [], merged, heading = 'A high-performance stack curated for speed & precision.' }) {
  if (skills.length === 0) return null;

  const sortedSkills = [...skills].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section 
      id="skills" 
      data-section="skills"
      className="w-full bg-[#1A1A1E] text-white relative py-16 md:py-24 z-20"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start mb-12">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <span className="text-[12px] font-bold text-[var(--primary)] uppercase tracking-widest block font-mono">
              Toolkit
            </span>
            <h2 className="text-[36px] md:text-[46px] font-medium tracking-tight text-white leading-tight">
              {heading}
            </h2>
            <p className="text-[14px] text-gray-400 leading-relaxed font-sans max-w-sm">
              Blending custom geometric graphics with professional workflow pipelines.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sortedSkills.map((skill, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-4 bg-white/5 border border-white/10 hover:border-white/20 rounded-[20px] p-4 transition-all duration-300"
              >
                <span className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center font-bold text-[15px] font-mono text-[var(--primary)] shrink-0 border border-white/5">
                  {skill.icon ? <SavedMedia value={skill.icon} label={skill.name} size={20} /> : skill.name.slice(0, 2)}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="text-[14px] font-bold text-white block leading-tight">
                    {skill.name}
                  </span>
                  <span className="text-[11px] font-medium text-gray-400 block mt-0.5 truncate font-sans">
                    {skill.category || "Creative Software"}
                  </span>
                  {skill.level && (
                    <div className="w-full bg-white/10 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div className="bg-[var(--primary)] h-full" style={{ width: `${skill.level}%` }} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// 4. PROJECTS BLOCK
function ProjectsBlock({ projects = [], merged, heading = 'Featured Work' }) {
  if (projects.length === 0) return null;

  const [activeTab, setActiveTab] = useState('all');
  const sortedProjects = [...projects].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const categories = ['all', ...Array.from(new Set(sortedProjects.map(p => p.category).filter(Boolean)))];

  const filteredProjects = activeTab === 'all' 
    ? sortedProjects 
    : sortedProjects.filter(p => p.category === activeTab);

  return (
    <section 
      id="projects" 
      data-section="projects"
      className="w-full bg-white relative py-16 md:py-24 z-20 border-b border-gray-100"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div>
            <span className="text-[12px] font-bold text-[var(--primary)] uppercase tracking-widest block mb-2 font-mono">
              Portfolio
            </span>
            <h2 className="text-[40px] md:text-[54px] font-medium leading-[1.05] tracking-tight text-black">
              {heading}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 bg-gray-50 p-1.5 rounded-full border border-gray-150">
            {categories.map((cat) => (
              <button 
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`px-5 py-2 rounded-full text-[13px] font-semibold transition-all cursor-pointer capitalize ${activeTab === cat ? 'bg-gray-950 text-white shadow-sm' : 'text-gray-600 hover:text-black'}`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => (
              <motion.div 
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                key={project.slug || idx}
                className="group flex flex-col gap-4 cursor-pointer"
              >
                <div className="w-full aspect-[4/3] rounded-3xl overflow-hidden bg-gray-50 border border-gray-100 relative shadow-sm">
                  {project.thumbnail && (
                    <Image 
                      src={project.thumbnail} 
                      alt={project.title} 
                      width={500}
                      height={375}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      unoptimized
                    />
                  )}
                  {project.caseStudy && (
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm border border-gray-100">
                      <span className="text-[10px] font-bold text-gray-800 flex items-center gap-1 font-mono uppercase">
                        <Sparkles size={10} className="text-[var(--primary)]" />
                        Case Study
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1.5 pt-2">
                  <div className="flex justify-between items-center">
                    <h3 className="text-[18px] font-bold text-gray-900 group-hover:text-[var(--primary)] transition-colors">
                      {project.title}
                    </h3>
                    {(project.liveUrl || project.externalUrl) && (
                      <span className="text-[12px] font-semibold text-gray-500 flex items-center gap-1">
                        Visit <ExternalLink size={12} />
                      </span>
                    )}
                  </div>
                  <p className="text-[14px] text-gray-600 font-sans leading-relaxed line-clamp-2">
                    {project.description}
                  </p>
                  {project.tags && project.tags.length > 0 && (
                    <p className="text-[12px] font-semibold text-gray-400 font-sans tracking-tight mt-1">
                      {project.tags.join(', ')}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

// 5. PUBLICATIONS BLOCK
function PublicationsBlock({ publications = [], merged, heading = 'Publications' }) {
  if (publications.length === 0) return null;

  const sortedPubs = [...publications].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section 
      id="publications" 
      data-section="publications"
      className="w-full bg-gray-50 relative py-16 md:py-24 z-20 border-b border-gray-100"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="mb-12">
          <span className="text-[12px] font-bold text-[var(--primary)] uppercase tracking-widest block mb-2 font-mono">
            Writing
          </span>
          <h2 className="text-[36px] md:text-[46px] font-medium tracking-tight text-black">
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedPubs.map((pub, idx) => (
            <div 
              key={idx}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {pub.thumbnail && (
                  <div className="w-full aspect-[16/10] overflow-hidden border-b border-gray-100 relative">
                    <Image src={pub.thumbnail} alt={pub.title} width={400} height={250} className="w-full h-full object-cover" unoptimized />
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-center gap-2 text-[11px] text-gray-400 font-mono mb-2">
                    <span>{pub.publisher}</span>
                    <span>•</span>
                    <span>{pub.date}</span>
                  </div>
                  <h3 className="text-[16px] font-bold text-gray-950 leading-snug mb-2">
                    {pub.title}
                  </h3>
                  <p className="text-[13px] text-gray-500 leading-relaxed font-sans line-clamp-3">
                    {pub.description}
                  </p>
                </div>
              </div>
              
              {pub.url && (
                <div className="px-6 pb-6 pt-2">
                  <a 
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
                  >
                    Read More <ArrowUpRight size={13} />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// 6. SERVICES BLOCK
function ServicesBlock({ services = [], merged, heading = 'Comprehensive creative packages.' }) {
  if (services.length === 0) return null;

  const sortedServices = [...services].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section 
      id="services" 
      data-section="services"
      className="w-full bg-white relative py-16 md:py-24 z-20 border-b border-gray-100"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="mb-12">
          <span className="text-[12px] font-bold text-[var(--primary)] uppercase tracking-widest block mb-2 font-mono">
            Offers
          </span>
          <h2 className="text-[36px] md:text-[46px] font-medium tracking-tight text-black leading-tight">
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedServices.map((service, idx) => (
            <div 
              key={idx}
              className="bg-gray-50/50 border border-gray-100 rounded-[24px] p-6 hover:bg-white hover:border-orange-100/50 transition-all duration-300 flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-orange-100/10 border border-orange-100/20 flex items-center justify-center text-[var(--primary)] mb-5">
                  {service.icon ? <SavedMedia value={service.icon} label={service.title} size={20} /> : <Sparkles size={20} />}
                </div>
                <h3 className="text-[18px] font-bold text-gray-950 font-sans mb-2">
                  {service.title}
                </h3>
                <p className="text-[13.5px] text-gray-500 leading-relaxed font-sans mb-6">
                  {service.description}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-4 flex items-center justify-between mt-auto">
                {service.price && (
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono block">From</span>
                    <span className="text-[17px] font-bold text-gray-900 font-mono">
                      ${service.price.toLocaleString()}
                      <span className="text-xs font-medium text-gray-400">/{service.priceUnit || "project"}</span>
                    </span>
                  </div>
                )}
                {service.ctaUrl && (
                  <a 
                    href={service.ctaUrl}
                    className="bg-gray-900 text-white px-4 py-2 rounded-full text-[12px] font-semibold hover:bg-[var(--primary)] transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    Select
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

// 7. EXPERIENCE BLOCK
function ExperienceBlock({ experience = [], merged, heading = 'Experience' }) {
  if (experience.length === 0) return null;

  const [openIndex, setOpenIndex] = useState(0);
  const sortedExp = [...experience].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section 
      id="experience" 
      data-section="experience"
      className="w-full bg-white relative py-16 md:py-24 z-20 border-b border-gray-100"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="mb-12">
          <span className="text-[12px] font-bold text-[var(--primary)] uppercase tracking-widest block mb-2 font-mono">
            Journey
          </span>
          <h2 className="text-[36px] md:text-[46px] font-medium tracking-tight text-black">
            {heading}
          </h2>
        </div>

        <div className="max-w-3xl mx-auto flex flex-col gap-4">
          {sortedExp.map((exp, idx) => {
            const isOpen = openIndex === idx;
            const dates = `${exp.startDate ? exp.startDate.split('-')[0] : ''}–${exp.currentlyWorking ? 'Present' : (exp.endDate ? exp.endDate.split('-')[0] : '')}`;

            return (
              <div key={idx} className="border-b border-gray-100 pb-5">
                <button 
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full flex items-start justify-between text-left py-3 cursor-pointer gap-4 group"
                >
                  <div className="flex gap-4 items-start">
                    {exp.logo && (
                      <Image 
                        src={exp.logo} 
                        alt={exp.company} 
                        width={40}
                        height={40}
                        className="w-10 h-10 rounded-xl object-cover border border-gray-200 shrink-0"
                        unoptimized
                      />
                    )}
                    <div>
                      <h3 className="text-[17px] font-bold text-gray-950 group-hover:text-[var(--primary)] transition-colors leading-snug">
                        {exp.company}
                      </h3>
                      <p className="text-[13px] text-gray-500 font-medium">
                        {exp.role} • <span className="text-gray-400 font-normal">{exp.location}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[11px] font-mono font-bold text-gray-400 bg-gray-50 border border-gray-100 px-2 py-1 rounded">
                      {dates}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-500">
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="pl-14 pr-4 pt-1 flex flex-col gap-4">
                        <p className="text-[14px] text-gray-600 leading-relaxed font-sans">
                          {exp.description}
                        </p>
                        {exp.achievements && exp.achievements.length > 0 && (
                          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100/50 flex flex-col gap-2">
                            <span className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-wider font-mono">Key Achieved</span>
                            <ul className="list-disc pl-5 text-[13px] text-gray-600 flex flex-col gap-1.5 font-sans">
                              {exp.achievements.map((ach, aIdx) => (
                                <li key={aIdx}>{ach}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// 8. EDUCATION BLOCK
function EducationBlock({ education = [], merged, heading = 'Education' }) {
  if (education.length === 0) return null;

  const sortedEdu = [...education].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section 
      id="education" 
      data-section="education"
      className="w-full bg-gray-50 relative py-16 md:py-24 z-20 border-b border-gray-100"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="mb-12">
          <span className="text-[12px] font-bold text-[var(--primary)] uppercase tracking-widest block mb-2 font-mono">
            Studies
          </span>
          <h2 className="text-[36px] md:text-[46px] font-medium tracking-tight text-black">
            {heading}
          </h2>
        </div>

        <div className="max-w-3xl mx-auto flex flex-col gap-6">
          {sortedEdu.map((edu, idx) => {
            const dates = `${edu.startDate ? edu.startDate.split('-')[0] : ''}–${edu.endDate ? edu.endDate.split('-')[0] : ''}`;
            return (
              <div 
                key={idx}
                className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between shadow-sm"
              >
                <div className="flex gap-4 items-start sm:items-center">
                  {edu.logo && (
                    <Image 
                      src={edu.logo} 
                      alt={edu.institution} 
                      width={48}
                      height={48}
                      className="w-12 h-12 rounded-xl object-cover border border-gray-250 shrink-0"
                      unoptimized
                    />
                  )}
                  <div>
                    <h3 className="text-[17px] font-bold text-gray-950 leading-snug">
                      {edu.institution}
                    </h3>
                    <p className="text-[13.5px] text-gray-600 font-medium">
                      {edu.degree} in {edu.field}
                    </p>
                    {edu.location && (
                      <span className="text-[11px] text-gray-400 block mt-0.5">
                        {edu.location}
                      </span>
                    )}
                  </div>
                </div>

                <div className="sm:text-right shrink-0 flex flex-col sm:items-end gap-1">
                  <span className="text-[11px] font-mono font-bold text-[var(--primary)] bg-orange-50 px-2.5 py-1 rounded-full">
                    {dates}
                  </span>
                  {edu.grade && (
                    <span className="text-xs text-gray-500 font-mono mt-1">Grade: {edu.grade}</span>
                  )}
                </div>

                {edu.details && (
                  <div className="w-full mt-4 pt-4 border-t border-gray-100 text-[13px] text-gray-500 font-sans sm:col-span-2">
                    <p className="italic">Note: {edu.details}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// 9. CREDENTIALS BLOCK
function CredentialsBlock({ certifications = [], achievements = [], merged, heading = 'Credentials' }) {
  if (certifications.length === 0 && achievements.length === 0) return null;

  return (
    <section 
      id="credentials" 
      data-section="credentials"
      className="w-full bg-white relative py-16 md:py-24 z-20 border-b border-gray-100"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="mb-12">
          <span className="text-[12px] font-bold text-[var(--primary)] uppercase tracking-widest block mb-2 font-mono">
            Recognition
          </span>
          <h2 className="text-[36px] md:text-[46px] font-medium tracking-tight text-black">
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {certifications.length > 0 && (
            <div className="flex flex-col gap-5">
              <h3 className="text-[15px] font-bold text-gray-950 uppercase tracking-wider font-mono border-b border-gray-100 pb-2">
                Certifications
              </h3>
              <div className="flex flex-col gap-4">
                {certifications.map((cert, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between p-4 bg-gray-50/50 border border-gray-100 rounded-xl"
                  >
                    <div className="flex gap-3.5 items-center">
                      {cert.logo && (
                        <Image src={cert.logo} alt={cert.issuer} width={36} height={36} className="w-9 h-9 rounded-lg object-cover border border-gray-200" unoptimized />
                      )}
                      <div>
                        <h4 className="text-[14px] font-bold text-gray-950 leading-tight">
                          {cert.title}
                        </h4>
                        <span className="text-[11px] text-gray-500 font-sans block mt-0.5">
                          {cert.issuer} • {cert.issueDate}
                        </span>
                      </div>
                    </div>
                    {cert.credentialUrl && (
                      <a 
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-[var(--primary)] transition-colors"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {achievements.length > 0 && (
            <div className="flex flex-col gap-5">
              <h3 className="text-[15px] font-bold text-gray-950 uppercase tracking-wider font-mono border-b border-gray-100 pb-2">
                Honors
              </h3>
              <div className="flex flex-col gap-4">
                {achievements.map((ach, idx) => (
                  <div 
                    key={idx}
                    className="p-5 bg-orange-50/10 border border-orange-100/30 rounded-2xl flex flex-col gap-2 relative overflow-hidden"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <h4 className="text-[14.5px] font-bold text-gray-900 leading-snug">
                        {ach.title}
                      </h4>
                      <span className="text-[11px] font-mono text-[var(--primary)] bg-orange-50 px-2 py-0.5 rounded font-bold whitespace-nowrap">
                        {ach.date}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono block">
                      {ach.organization}
                    </span>
                    <p className="text-[12.5px] text-gray-500 leading-relaxed font-sans mt-1">
                      {ach.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// 10. TESTIMONIALS BLOCK
function TestimonialsBlock({ testimonials = [], merged, heading = 'Trusted by Creators & Brands' }) {
  if (testimonials.length === 0) return null;

  const [activeIdx, setActiveIdx] = useState(0);
  const sortedTestimonials = [...testimonials].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % sortedTestimonials.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [sortedTestimonials.length]);

  return (
    <section 
      id="testimonials" 
      data-section="testimonials"
      className="w-full bg-white relative py-16 md:py-24 z-20 border-b border-gray-100"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="text-center mb-10">
          <span className="text-[12px] font-bold text-[var(--primary)] uppercase tracking-widest block mb-2 font-mono">
            Testimonials
          </span>
          <h2 className="text-[32px] md:text-[40px] font-medium text-black">
            {heading}
          </h2>
        </div>

        <div className="max-w-3xl mx-auto border-t border-b border-gray-100 py-12 my-6 relative">
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeIdx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center text-center gap-6"
            >
              <span className="text-[64px] font-serif leading-none text-orange-200 h-8 select-none">“</span>
              
              <blockquote className="text-[18px] md:text-[22px] font-medium leading-relaxed text-gray-900 font-sans max-w-2xl">
                {sortedTestimonials[activeIdx].message}
              </blockquote>

              <div className="mt-4 flex flex-col items-center gap-2">
                {sortedTestimonials[activeIdx].avatar && (
                  <Image 
                    src={sortedTestimonials[activeIdx].avatar} 
                    alt={sortedTestimonials[activeIdx].name} 
                    width={44}
                    height={44}
                    className="w-11 h-11 rounded-full object-cover border border-gray-200"
                    unoptimized
                  />
                )}
                <div>
                  <cite className="not-italic text-[15px] font-bold text-gray-900 block font-sans">
                    {sortedTestimonials[activeIdx].name}
                  </cite>
                  <span className="text-[11px] font-medium text-gray-400 font-mono uppercase tracking-widest block mt-0.5">
                    {sortedTestimonials[activeIdx].role} at {sortedTestimonials[activeIdx].company}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-8">
            {sortedTestimonials.map((_, i) => (
              <button 
                key={i}
                onClick={() => setActiveIdx(i)}
                className={`w-2 h-2 rounded-full transition-all cursor-pointer ${activeIdx === i ? 'w-6 bg-[var(--primary)]' : 'bg-gray-200'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// 11. CONTACT BLOCK
function ContactBlock({ profile, socialLinks = {}, merged, heading = "Let's launch something exceptional." }) {
  if (!profile) return null;

  const socialKeys = Object.keys(socialLinks).filter(k => k !== 'customLinks' && socialLinks[k]);
  const hasSocials = socialKeys.length > 0 || (socialLinks.customLinks && socialLinks.customLinks.length > 0);

  return (
    <section 
      id="contact" 
      data-section="contact"
      className="w-full relative py-16 md:py-24 z-20"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div>
              <span className="text-[12px] font-bold text-[var(--primary)] uppercase tracking-widest block mb-2 font-mono">
                Get In Touch
              </span>
              <h2 className="text-[36px] md:text-[46px] font-medium tracking-tight text-black leading-tight">
                {heading}
              </h2>
            </div>

            <p className="text-[15.5px] text-gray-600 leading-relaxed font-sans max-w-sm">
              I handle design strategy, unboxing pakages, or retention editing. Drop your details here or email directly.
            </p>

            <div className="flex flex-col gap-4">
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="flex items-center gap-3 text-[14.5px] font-semibold text-gray-900 hover:text-[var(--primary)] transition-colors">
                  <Mail size={16} className="text-gray-400" />
                  {profile.email}
                </a>
              )}
              {profile.phone && (
                <a href={`tel:${profile.phone}`} className="flex items-center gap-3 text-[14.5px] font-semibold text-gray-900 hover:text-[var(--primary)] transition-colors">
                  <Phone size={16} className="text-gray-400" />
                  {profile.phone}
                </a>
              )}
              {profile.location && (
                <span className="flex items-center gap-3 text-[14.5px] font-semibold text-gray-600">
                  <MapPin size={16} className="text-gray-400" />
                  {profile.location}
                </span>
              )}
            </div>

            {hasSocials && (
              <div className="flex flex-col gap-3">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider font-mono">Follow Me</span>
                <div className="flex flex-wrap gap-2">
                  {socialKeys.map((key) => (
                      <a 
                        key={key}
                        href={socialLinks[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-[var(--primary)] hover:border-[var(--primary)] transition-all bg-white shadow-sm"
                      >
                        {getTemplateIcon(key, { size: 16 })}
                      </a>
                    ))}
                  {socialLinks.customLinks && socialLinks.customLinks.map((cl, idx) => (
                    <a 
                      key={idx}
                      href={cl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 h-10 rounded-full border border-gray-200 flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[var(--primary)] hover:border-[var(--primary)] transition-all bg-white shadow-sm"
                    >
                      {cl.icon && <SavedMedia value={cl.icon} label={cl.label} size={15} />}
                      <span>{cl.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-white border border-gray-150 rounded-[32px] p-6 md:p-10 shadow-sm relative overflow-hidden">
            <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider font-mono">Name</label>
                  <input type="text" placeholder="John Doe" className="w-full bg-gray-50 border border-gray-150 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-[var(--primary)] transition-all" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider font-mono">Email</label>
                  <input type="email" placeholder="john@example.com" className="w-full bg-gray-50 border border-gray-150 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-[var(--primary)] transition-all" />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider font-mono">Subject</label>
                <input type="text" placeholder="Visual project discussion" className="w-full bg-gray-50 border border-gray-150 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-[var(--primary)] transition-all" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider font-mono">Message</label>
                <textarea rows={4} placeholder="Let's build something exceptional..." className="w-full bg-gray-50 border border-gray-150 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-[var(--primary)] transition-all resize-none"></textarea>
              </div>
              <button type="submit" className="dynamic-primary-bg text-white font-bold text-[14.5px] py-4 rounded-xl cursor-pointer hover:opacity-90 active:scale-95 transition-all mt-2">
                Send Message
              </button>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
}

export default CreativeTemplateView;
