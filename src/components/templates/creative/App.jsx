import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { MoreHorizontal, ArrowUpRight, ArrowRight } from 'lucide-react';
import { defaultPortfolio } from './defaultPortfolio';
import {
  HeroSection,
  AboutSection,
  SkillsSection,
  ProjectsSection,
  PublicationsSection,
  ServicesSection,
  ExperienceSection,
  EducationSection,
  CredentialsSection,
  TestimonialsSection,
  ContactSection
} from './components/SectionComponents';

const requiredIds = [
  "hero",
  "about",
  "skills",
  "projects",
  "publications",
  "services",
  "experience",
  "education",
  "credentials",
  "testimonials",
  "contact"
];

export default function PortfolioTemplate({ portfolio }) {
  const [isCompact, setIsCompact] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Use prop or fall back to defaultPortfolio
  const currentPortfolio = portfolio || defaultPortfolio;

  const {
    profile,
    about,
    skills = [],
    projects = [],
    publications = [],
    services = [],
    experience = [],
    education = [],
    certifications = [],
    achievements = [],
    testimonials = [],
    socialLinks = {},
    navbar = {},
    sectionVisibility = {},
    sectionOrder = []
  } = currentPortfolio;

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

  // Scroll parallax reference for 3D Flying Cards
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

  // Visibility + Ordering resolution function
  const isSectionVisible = (id) => {
    if (sectionVisibility && sectionVisibility[id] === false) {
      return false;
    }
    return true;
  };

  const getOrderedLiveSections = () => {
    const baseOrder = Array.isArray(sectionOrder) && sectionOrder.length > 0 ? sectionOrder : requiredIds;
    // Guarantee that all requiredIds are present and duplicates are removed
    const uniqueOrder = Array.from(new Set([...baseOrder, ...requiredIds]));
    return uniqueOrder.filter(id => requiredIds.includes(id) && isSectionVisible(id));
  };

  const orderedLiveSections = getOrderedLiveSections();

  // Navigation Items
  const navItems = navbar.items || [
    { label: "Work", href: "#projects" },
    { label: "Services", href: "#services" },
    { label: "Experience", href: "#experience" },
    { label: "About", href: "#about" }
  ];

  return (
    <div 
      ref={containerRef}
      id="app-wrapper" 
      className="min-h-screen bg-[#2B2B2B] text-[#000000] font-sans antialiased relative overflow-x-hidden selection:bg-[#EA5231] selection:text-white pb-12"
    >
      
      {/* 2. FIXED MORPHING NAVIGATION (FLYING PILL) */}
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
              id="flying-pill-full"
              className="w-full max-w-[560px] h-[56px] bg-white/90 backdrop-blur-xl rounded-full border border-gray-100 shadow-[0_12px_40px_rgba(0,0,0,0.06)] px-4 flex items-center justify-between"
            >
              {/* Avatar & Name */}
              <div 
                className="flex items-center gap-2 cursor-pointer" 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                {profile && profile.avatar && (
                  <img 
                    id="nav-avatar"
                    src={profile.avatar} 
                    alt={profile.name || "Aaradhya"} 
                    className="w-8 h-8 rounded-full object-cover border border-gray-100 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                )}
                <span className="text-[13px] md:text-[14px] font-bold text-[#2A2850] tracking-tight whitespace-nowrap">
                  {navbar.logoText || (profile && profile.name) || "Aaradhya Chaudhry"}
                </span>
              </div>

              {/* Links */}
              <div className="hidden sm:flex items-center gap-5">
                {navItems.map((item, idx) => (
                  <button 
                    key={idx}
                    onClick={() => scrollToSection(item.href.replace('#', ''))} 
                    className="text-[13px] font-semibold text-gray-800 hover:text-[#EA5231] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Contact Button */}
              {navbar.showCta !== false && (
                <button 
                  onClick={() => scrollToSection(navbar.ctaHref ? navbar.ctaHref.replace('#', '') : 'contact')}
                  id="contact-button-nav"
                  className="bg-[#2A2850] text-white text-[12.5px] font-semibold px-4 py-2 rounded-full hover:bg-[#EA5231] active:scale-95 transition-all duration-300 shadow-[0_4px_12px_rgba(42,40,80,0.2)] cursor-pointer"
                >
                  {navbar.ctaLabel || "Contact"}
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
              id="flying-pill-compact"
              className="h-[56px] bg-white/95 backdrop-blur-xl rounded-full border border-gray-100 shadow-[0_16px_48px_rgba(0,0,0,0.1)] px-4 flex items-center justify-between gap-4 w-auto min-w-[280px]"
            >
              <div 
                className="flex items-center gap-2 cursor-pointer" 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                {profile && profile.avatar && (
                  <img 
                    src={profile.avatar} 
                    alt="avatar" 
                    className="w-8 h-8 rounded-full object-cover border border-gray-200"
                    referrerPolicy="no-referrer"
                  />
                )}
                <span className="text-[12.5px] font-bold text-[#2A2850] tracking-tight whitespace-nowrap">
                  {navbar.logoText || (profile && profile.name) || "Aaradhya Chaudhry"}
                </span>
              </div>

              <div className="h-4 w-[1px] bg-gray-200" />

              {/* Dropdown Toggle Option Button */}
              <div className="relative">
                <button 
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="w-8 h-8 flex items-center justify-center bg-gray-50 rounded-full text-gray-700 hover:text-[#EA5231] hover:bg-gray-100 transition-all cursor-pointer"
                  title="Open Navigation"
                >
                  <MoreHorizontal size={18} />
                </button>

                {/* Micro Dropdown List */}
                <AnimatePresence>
                  {mobileMenuOpen && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 15 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-3 w-44 bg-white rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.15)] border border-gray-100 overflow-hidden py-1.5 z-50"
                    >
                      {navItems.map((item, idx) => (
                        <button 
                          key={idx}
                          onClick={() => scrollToSection(item.href.replace('#', ''))} 
                          className="w-full text-left px-4 py-2.5 text-[13.5px] font-medium text-gray-700 hover:bg-gray-50 hover:text-[#EA5231] transition-all flex items-center justify-between"
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight size={14} className="opacity-40" />
                        </button>
                      ))}
                      <div className="h-[1px] bg-gray-100 my-1" />
                      <button 
                        onClick={() => scrollToSection('contact')} 
                        className="w-full text-left px-4 py-2.5 text-[13.5px] font-bold text-[#EA5231] hover:bg-orange-50 transition-all flex items-center justify-between"
                      >
                        <span>Contact Me</span>
                        <ArrowRight size={14} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      {/* BODY PANEL CONTAINER - FULL SCREEN WIDTH */}
      <div className="w-full flex flex-col pt-16">
        
        {/* Render 11 contract sections dynamically based on ordering and visibility */}
        {orderedLiveSections.map((sectionId) => {
          switch (sectionId) {
            case "hero":
              return (
                <HeroSection 
                  key="hero"
                  profile={profile}
                  projects={projects}
                  scrollYProgress={scrollYProgress}
                  cardTransforms={cardTransforms}
                  scrollToSection={scrollToSection}
                />
              );
            case "about":
              return <AboutSection key="about" about={about} />;
            case "skills":
              return <SkillsSection key="skills" skills={skills} />;
            case "projects":
              return <ProjectsSection key="projects" projects={projects} />;
            case "publications":
              return <PublicationsSection key="publications" publications={publications} />;
            case "services":
              return <ServicesSection key="services" services={services} />;
            case "experience":
              return <ExperienceSection key="experience" experience={experience} />;
            case "education":
              return <EducationSection key="education" education={education} />;
            case "credentials":
              return (
                <CredentialsSection 
                  key="credentials" 
                  certifications={certifications}
                  achievements={achievements}
                />
              );
            case "testimonials":
              return <TestimonialsSection key="testimonials" testimonials={testimonials} />;
            case "contact":
              return (
                <ContactSection 
                  key="contact"
                  profile={profile}
                  socialLinks={socialLinks}
                />
              );
            default:
              return null;
          }
        })}

      </div>
    </div>
  );
}
