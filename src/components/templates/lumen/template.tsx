// @ts-nocheck
"use client";
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { Icon } from '@iconify/react';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Menu, Mail, Phone, MapPin, Star, ExternalLink, ChevronDown, ChevronUp, Sparkles, X, ChevronLeft, ChevronRight, Github, Linkedin, Twitter, Instagram, Youtube, Dribbble, Download, Play, Code } from 'lucide-react';
import ContactFormRenderer from '@/components/ui/ContactFormRenderer';
import { SavedMedia } from '@/components/ui/SavedMedia';
import { TEMPLATE_DEFAULT_CUSTOMIZATION, TEMPLATE_CUSTOMIZATION_FIELDS, TEMPLATE_COLOR_PRESETS } from './manifest';
import { isSectionVisible, getOrderedLiveSections, getSectionTitle } from '@/lib/portfolio-sections';
import { buildAutoNavLinks, resolveNavbar } from '@/lib/navbar';
import { getPortfolioBrandAssets } from '@/lib/portfolio-brand-assets';

export { TEMPLATE_DEFAULT_CUSTOMIZATION, TEMPLATE_CUSTOMIZATION_FIELDS, TEMPLATE_COLOR_PRESETS };

export function getLumenAssets(portfolio: any) {
  return getPortfolioBrandAssets(portfolio);
}

// ════════════════════════════════════════════════
// HELPER: IMAGE WITH GRACEFUL FALLBACK
// ════════════════════════════════════════════════
function SafeImage({ src, alt = "", fallbackClassName = "", ...props }: any) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`absolute inset-0 flex items-center justify-center bg-white/5 ${fallbackClassName}`} aria-hidden>
        <Sparkles className="w-8 h-8 opacity-20" />
      </div>
    );
  }
  return <Image src={src} alt={alt} onError={() => setFailed(true)} {...props} />;
}

export function LumenTemplateView({ portfolio, customization = {}, isDarkMode = true, previewViewport = null }) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const [isCompact, setIsCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const currentScrollY = window.scrollY;
      setIsCompact(currentScrollY > 80);
      
      if (currentScrollY > lastScrollY && currentScrollY > 200) {
        setNavVisible(false);
      } else {
        setNavVisible(true);
      }
      setLastScrollY(currentScrollY);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [lastScrollY]);

  const scrollToSection = (id) => { document.getElementById(id)?.scrollIntoView({ behavior:'smooth' }); setMenuOpen(false); };
  
  const nav = resolveNavbar(portfolio?.navbar || {}, portfolio, buildAutoNavLinks(portfolio));
  const handleNav = (item) => {
    const href = String(item?.href || '').trim();
    if (href.startsWith('#')) return scrollToSection(href.slice(1));
    if (item?.openInNewTab || /^https?:\/\//i.test(href)) window.open(href,'_blank','noopener,noreferrer');
    else if (href) window.location.href = href;
    setMenuOpen(false);
  };

  const sectionsToRender = getOrderedLiveSections(portfolio?.sectionVisibility, portfolio?.sectionOrder);
  const titles = portfolio?.sectionTitles || {};
  const heading = (id, fallback) => getSectionTitle(titles, id, fallback);
  
  const fontStyle = merged.fontFamily === 'Space Grotesk' ? "'Space Grotesk',sans-serif"
    : merged.fontFamily === 'Outfit' ? "'Outfit',sans-serif"
    : merged.fontFamily === 'Playfair Display' ? "'Playfair Display',serif"
    : merged.fontFamily === 'JetBrains Mono' ? "'JetBrains Mono',monospace"
    : "'Inter',sans-serif";

  const sectionMap = {
    hero:        <HeroBlock key="hero" profile={portfolio?.profile} projects={portfolio?.projects} scrollToSection={scrollToSection} merged={merged} containerRef={containerRef} />,
    about:       <AboutBlock key="about" about={portfolio?.about} merged={merged} heading={heading('about', 'About Me')} />,
    skills:      <SkillsBlock key="skills" skills={portfolio?.skills} merged={merged} heading={heading('skills', 'Skills & Expertise')} />,
    projects:    <ProjectsBlock key="projects" projects={portfolio?.projects} merged={merged} heading={heading('projects', 'Selected Works')} />,
    publications:<PublicationsBlock key="publications" publications={portfolio?.publications} merged={merged} heading={heading('publications', 'Publications')} />,
    services:    <ServicesBlock key="services" services={portfolio?.services} merged={merged} heading={heading('services', 'Services & Packages')} />,
    experience:  <ExperienceBlock key="experience" experience={portfolio?.experience} merged={merged} heading={heading('experience', 'Experience')} />,
    education:   <EducationBlock key="education" education={portfolio?.education} merged={merged} heading={heading('education', 'Education')} />,
    credentials: <CredentialsBlock key="credentials" certifications={portfolio?.certifications} achievements={portfolio?.achievements} merged={merged} heading={heading('credentials', 'Certifications')} />,
    testimonials:<TestimonialsBlock key="testimonials" testimonials={portfolio?.testimonials} merged={merged} heading={heading('testimonials', 'Testimonials')} />,
    contact:     <ContactBlock key="contact" profile={portfolio?.profile} socialLinks={portfolio?.socialLinks} contactForm={portfolio?.contactForm} portfolioId={portfolio?.id} merged={merged} heading={heading('contact', "Let's Work Together")} />,
  };

  return (
    <div ref={containerRef} style={{ fontFamily: fontStyle, backgroundColor: merged.backgroundColor, color: merged.textColor }}
         className={`min-h-screen antialiased relative overflow-x-hidden ${merged.showGridPattern ? 'bg-grid-pattern' : ''}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500&family=Space+Grotesk:wght@300;400;500&family=Outfit:wght@300;400;500&family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=JetBrains+Mono:wght@400;500&display=swap');
        :root{--primary:${merged.primaryColor};--secondary:${merged.secondaryColor};--accent:${merged.accentColor};
        --bg:${merged.backgroundColor};--text:${merged.textColor};--text-muted:${merged.textSecondaryColor};
        --card-bg:${merged.cardBackgroundColor};--card-border:${merged.cardBorderColor};--radius:${merged.borderRadius};}
        .dynamic-primary-bg{background-color:var(--primary)!important}.dynamic-primary-text{color:var(--primary)!important}
        .dynamic-secondary-bg{background-color:var(--secondary)!important}.dynamic-secondary-text{color:var(--secondary)!important}
        .dynamic-accent-text{color:var(--accent)!important}
        .dynamic-bg{background-color:var(--bg)!important}.dynamic-text{color:var(--text)!important}.dynamic-text-muted{color:var(--text-muted)!important}
        .dynamic-card-bg{background-color:var(--card-bg)!important}.dynamic-card-border{border-color:var(--card-border)!important}.dynamic-radius{border-radius:var(--radius)!important}
        .bg-grid-pattern{background-image:radial-gradient(rgba(255,255,255,.03) 1px,transparent 1px);background-size:32px 32px}
        ${merged.glassmorphism ? `.glass-card{background-color:rgba(20,20,20,.6)!important;backdrop-filter:blur(16px)!important;border-color:rgba(255,255,255,.05)!important}` : ''}
        @media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}
      `}</style>
      
      {/* Navigation */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: navVisible ? 0 : -100 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={`fixed top-0 left-0 right-0 z-50 flex justify-center w-full px-4 pt-6 pb-4 transition-all duration-300 pointer-events-none`}
      >
        <div className={`pointer-events-auto flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${isCompact ? 'px-6 py-3 dynamic-card-bg shadow-2xl shadow-black/50 border dynamic-card-border rounded-full' : 'w-full max-w-7xl px-4 py-2 bg-transparent'}`}>
          <div className="flex items-center gap-8">
            <button onClick={() => scrollToSection('hero')} className="text-xl font-medium tracking-tight dynamic-text hover:opacity-70 transition-opacity">
              {nav.logoText}
            </button>
            <div className="hidden md:flex items-center gap-6">
              {nav.navLinks.map(link => (
                <button key={link.id} onClick={() => handleNav(link)} className="text-sm uppercase tracking-widest dynamic-text-muted hover:dynamic-text transition-colors">
                  {link.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {nav.showCta && nav.ctaLabel && (
              <button onClick={() => handleNav({ href: nav.ctaHref })} className="hidden md:block px-5 py-2 dynamic-primary-bg dynamic-text text-sm uppercase tracking-widest font-medium dynamic-radius hover:brightness-110 transition-all">
                {nav.ctaLabel}
              </button>
            )}
            <button onClick={() => setMenuOpen(true)} className="md:hidden p-2 dynamic-text">
              <Menu size={24} />
            </button>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-lg flex flex-col justify-center items-center p-8">
            <button onClick={() => setMenuOpen(false)} className="absolute top-8 right-8 p-2 text-white">
              <X size={32} strokeWidth={1} />
            </button>
            <div className="flex flex-col items-center gap-8 text-center">
              {nav.navLinks.map(link => (
                <button key={link.id} onClick={() => handleNav(link)} className="text-3xl font-light tracking-widest text-white/70 hover:text-white transition-colors">
                  {link.label}
                </button>
              ))}
              {nav.showCta && nav.ctaLabel && (
                <button onClick={() => handleNav({ href: nav.ctaHref })} className="mt-8 px-8 py-3 dynamic-primary-bg text-white text-lg uppercase tracking-widest">
                  {nav.ctaLabel}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="w-full flex flex-col">
        {sectionsToRender.map((id) => isSectionVisible(portfolio?.sectionVisibility, id) ? sectionMap[id] : null)}
      </main>
    </div>
  );
}

function HeroBlock({ profile, projects, scrollToSection, merged }) {
  if (!profile) return null;
  const bgImage = profile.avatar || projects?.[0]?.thumbnail;
  
  return (
    <section id="hero" data-section="hero" className="relative w-full h-screen min-h-[600px] overflow-hidden bg-black flex items-end">
      {bgImage && (
        <motion.div 
          initial={{ scale: 1 }}
          animate={{ scale: 1.1 }}
          transition={{ duration: 10, ease: "easeOut" }}
          className="absolute inset-0 z-0"
        >
          <SafeImage src={bgImage} alt={profile.name || "Hero"} fill className="object-cover opacity-60" unoptimized />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        </motion.div>
      )}
      
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pb-24 md:pb-32 flex flex-col items-start">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.5 }}>
          {profile.availability && (
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 border border-white/20 text-white/80 text-xs uppercase tracking-widest bg-black/30 backdrop-blur-md rounded-full">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              {profile.availability}
            </div>
          )}
          <h1 className="text-5xl md:text-8xl font-medium tracking-tight text-white mb-4 leading-tight">
            {profile.name}
          </h1>
          {profile.tagline && (
            <p className="text-xl md:text-2xl text-white/80 max-w-2xl font-light tracking-wide mb-8">
              {profile.tagline}
            </p>
          )}
          
          <div className="flex flex-wrap gap-4 items-center mb-10">
            {profile.headline && (
              <div className="inline-flex items-center gap-2 px-4 py-2 border border-white/20 text-white/90 text-sm uppercase tracking-widest bg-black/30 backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full dynamic-primary-bg" />
                {profile.headline}
              </div>
            )}
            
            {profile.location && (
              <div className="flex items-center gap-2 text-white/70 text-sm tracking-widest uppercase">
                <MapPin size={16} />
                {profile.location}
              </div>
            )}
          </div>
          
          <div className="flex flex-wrap gap-4 items-center">
            {profile.resumeUrl && profile.resumeUrl !== "#" && (
              <a href={profile.resumeUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-6 py-3 dynamic-primary-bg text-white text-sm uppercase tracking-widest font-medium dynamic-radius hover:brightness-110 transition-all">
                <Download size={16} />
                Download Resume/CV
              </a>
            )}
            
            {profile.languages && profile.languages.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
                {profile.languages.map((lang, idx) => (
                  <span key={idx} className="px-3 py-1 bg-white/5 border border-white/10 text-white/60 text-xs tracking-widest uppercase dynamic-radius">
                    {lang.name} &middot; {lang.level}
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-12 right-12 hidden md:flex items-center gap-4 text-white/50 hover:text-white transition-colors cursor-pointer"
        onClick={() => scrollToSection('projects')}
      >
        <span className="text-xs uppercase tracking-widest rotate-90 origin-left translate-y-8">Scroll</span>
        <div className="w-[1px] h-16 bg-white/20 relative overflow-hidden">
          <motion.div animate={{ y: [0, 64] }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} className="absolute top-0 w-full h-8 bg-white" />
        </div>
      </motion.div>
    </section>
  );
}

function ProjectsBlock({ projects, merged, heading = "Selected Works" }) {
  const [filter, setFilter] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  if (!projects || projects.length === 0) return null;
  const sorted = [...projects].sort((a,b) => (a.order??0)-(b.order??0));
  const categories = ["All", ...Array.from(new Set(sorted.map(p => p.category).filter(Boolean)))];
  const filtered = filter === "All" ? sorted : sorted.filter(p => p.category === filter);

  return (
    <section id="projects" data-section="projects" className="w-full py-24 md:py-32 dynamic-bg border-b dynamic-card-border">
      <div className="w-full max-w-screen-2xl mx-auto px-6 mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h2 className="text-4xl md:text-5xl font-medium dynamic-text mb-4">{heading}</h2>
          <p className="text-lg dynamic-text-muted font-light max-w-xl">A selection of recent projects and work.</p>
        </div>
        
        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button 
                key={cat} onClick={() => setFilter(cat)}
                className={`px-4 py-2 text-xs uppercase tracking-widest transition-all ${filter === cat ? 'dynamic-primary-bg text-white' : 'transparent dynamic-text hover:bg-white/5'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="w-full max-w-screen-2xl mx-auto px-6">
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 auto-rows-[400px]">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => {
              const displayImg = project.thumbnail || project.images?.[0];
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, filter: "blur(10px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  key={project.title}
                  className={`relative group cursor-pointer overflow-hidden dynamic-card-bg ${merged.cardHoverEffect ? 'hover:z-10' : ''} ${(project.featured || idx % 5 === 0) ? 'md:col-span-2 lg:col-span-2 auto-rows-[600px]' : ''}`}
                  onClick={() => setLightboxIndex(sorted.findIndex(p => p === project))}
                >
                  {displayImg && (
                    <SafeImage src={displayImg} alt={project.title} fill className="object-cover transition-transform duration-1000 group-hover:scale-105" unoptimized />
                  )}
                  {project.featured && (
                    <div className="absolute top-6 left-6 z-20 px-3 py-1 bg-black/60 backdrop-blur-md border border-white/20 text-white text-xs uppercase tracking-widest flex items-center gap-2">
                      <Star size={12} className="dynamic-accent-text fill-current" /> Featured
                    </div>
                  )}
                  {project.mediaType === 'video' && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-16 h-16 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Play size={24} className="ml-1" fill="currentColor" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-colors duration-500" />
                  <div className="absolute inset-0 p-8 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-y-4 group-hover:translate-y-0">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      {project.category && <span className="dynamic-accent-text text-xs uppercase tracking-widest">{project.category}</span>}
                      {(project.startDate || project.endDate) && (
                        <span className="text-white/60 text-xs tracking-widest">
                          {project.startDate?.split('-')[0]} {project.endDate ? `— ${project.endDate.split('-')[0]}` : ''}
                        </span>
                      )}
                    </div>
                    <h3 className="text-3xl text-white font-medium mb-2">{project.title}</h3>
                    {(project.client || project.role) && (
                      <p className="text-white/70 text-sm tracking-widest mb-4">
                        {project.client && `Client: ${project.client}`} {project.client && project.role && ' · '} {project.role}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {lightboxIndex !== -1 && (
          <Lightbox 
            projects={sorted} 
            index={lightboxIndex} 
            onClose={() => setLightboxIndex(-1)} 
            onNext={() => setLightboxIndex((lightboxIndex + 1) % sorted.length)}
            onPrev={() => setLightboxIndex((lightboxIndex - 1 + sorted.length) % sorted.length)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

function Lightbox({ projects, index, onClose, onNext, onPrev }) {
  const project = projects[index];
  const displayImg = project.thumbnail || project.images?.[0];
  
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex flex-col md:flex-row">
      <button onClick={onClose} className="absolute top-6 right-6 z-50 text-white/70 hover:text-white p-2"><X size={32} strokeWidth={1} /></button>
      
      <div className="relative w-full md:w-3/4 h-1/2 md:h-full flex items-center justify-center p-8 md:p-16">
        <button onClick={onPrev} className="absolute left-4 z-50 text-white/50 hover:text-white p-4"><ChevronLeft size={48} strokeWidth={1} /></button>
        <button onClick={onNext} className="absolute right-4 z-50 text-white/50 hover:text-white p-4"><ChevronRight size={48} strokeWidth={1} /></button>
        
        {displayImg && (
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ type: "spring", damping: 25 }} className="relative w-full h-full">
            <SafeImage src={displayImg} alt={project.title} fill className="object-contain" unoptimized />
          </motion.div>
        )}
      </div>
      
      <div className="w-full md:w-1/4 h-1/2 md:h-full border-t md:border-t-0 md:border-l border-white/10 bg-black p-8 overflow-y-auto flex flex-col">
        <div className="flex-grow">
          {project.category && <span className="text-xs uppercase tracking-widest dynamic-primary-text mb-2 block">{project.category}</span>}
          <h3 className="text-3xl text-white font-medium mb-6">{project.title}</h3>
          
          {project.description && <p className="text-white/70 font-light text-base leading-relaxed mb-8">{project.description}</p>}
          
          <div className="space-y-4 mb-8 border-t border-white/10 pt-8">
            {project.client && (
              <div className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-widest text-white/40">Client</span>
                <span className="text-white text-sm">{project.client}</span>
              </div>
            )}
            {project.role && (
              <div className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-widest text-white/40">Role</span>
                <span className="text-white text-sm">{project.role}</span>
              </div>
            )}
            {(project.startDate || project.endDate) && (
              <div className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-widest text-white/40">Date</span>
                <span className="text-white text-sm">
                  {project.startDate?.split('-')[0]} {project.endDate ? `— ${project.endDate.split('-')[0]}` : ''}
                </span>
              </div>
            )}
            {project.caseStudy && (
              <div className="flex flex-col gap-1 mt-4">
                <span className="text-xs uppercase tracking-widest text-white/40">Case Study</span>
                <span className="text-white text-sm">{project.caseStudy}</span>
              </div>
            )}
          </div>
          
          {project.tags && project.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {project.tags.map(tag => (
                <span key={tag} className="px-3 py-1 bg-white/5 border border-white/10 text-white/60 text-xs tracking-widest uppercase">{tag}</span>
              ))}
            </div>
          )}
          
          {project.technologies && project.technologies.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-8">
              {project.technologies.map((tech, i) => (
                <div key={i} className="flex items-center gap-2 text-white/80 text-sm">
                  {tech.icon && <SavedMedia value={tech.icon} label={tech.name} size={16} className="dynamic-accent-text" />}
                  {tech.name}
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap gap-4 mt-8 pt-8 border-t border-white/10">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs uppercase tracking-widest text-white hover:dynamic-primary-text transition-colors">
              Visit Live <ArrowUpRight size={14} />
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs uppercase tracking-widest text-white hover:dynamic-primary-text transition-colors">
              Source Code <Code size={14} />
            </a>
          )}
          {project.videoUrl && (
            <a href={project.videoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs uppercase tracking-widest text-white hover:dynamic-primary-text transition-colors">
              Watch Video <Play size={14} />
            </a>
          )}
          {project.externalUrl && !project.liveUrl && (
            <a href={project.externalUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs uppercase tracking-widest text-white hover:dynamic-primary-text transition-colors">
              External Link <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function PublicationsBlock({ publications, merged, heading = "Publications" }) {
  if (!publications || publications.length === 0) return null;
  return (
    <section id="publications" data-section="publications" className="py-24 px-6 md:px-12 dynamic-bg dynamic-text" style={{ backgroundColor: merged.backgroundColor }}>
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-16">
          <h2 className="text-4xl md:text-5xl font-light mb-4">{heading}</h2>
          <div className="w-24 h-1 dynamic-primary-bg" style={{ backgroundColor: merged.primaryColor }}></div>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {publications.map((pub, idx) => (
            <motion.a 
              key={pub.id || idx} 
              href={pub.url || '#'} 
              target={pub.url ? "_blank" : undefined}
              rel={pub.url ? "noopener noreferrer" : undefined}
              initial={{ opacity: 0, y: 20 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              viewport={{ once: true }} 
              transition={{ delay: idx * 0.1 }}
              className={`block group ${merged.cardHoverEffect ? 'hover:-translate-y-2' : ''} transition-all duration-300`}
            >
              <div className="h-full border border-opacity-20 flex flex-col overflow-hidden glass-card dynamic-card-bg dynamic-card-border" style={{ backgroundColor: merged.cardBackgroundColor, borderColor: merged.cardBorderColor, borderRadius: merged.borderRadius }}>
                {pub.thumbnail && (
                  <div className="w-full h-48 relative overflow-hidden">
                    <SafeImage src={pub.thumbnail} alt={pub.title} fill className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300" />
                  </div>
                )}
                <div className="p-6 flex flex-col flex-grow">
                  <div className="text-sm font-mono tracking-widest dynamic-primary-text mb-2 flex justify-between items-center" style={{ color: merged.primaryColor }}>
                    <span>{pub.publisher}</span>
                    <span className="dynamic-text-muted text-xs" style={{ color: merged.textSecondaryColor }}>{pub.date}</span>
                  </div>
                  <h3 className="text-xl font-medium mb-3 group-hover:dynamic-primary-text transition-colors" style={{ color: merged.textColor }}>{pub.title}</h3>
                  <p className="dynamic-text-muted text-sm flex-grow mb-4" style={{ color: merged.textSecondaryColor }}>{pub.description}</p>
                  <div className="flex items-center text-sm font-medium dynamic-primary-text mt-auto" style={{ color: merged.primaryColor }}>
                    Read Article <ExternalLink className="w-4 h-4 ml-2" />
                  </div>
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServicesBlock({ services, merged, heading = "Services & Packages" }) {
  if (!services || services.length === 0) return null;
  const sorted = [...services].sort((a,b) => (a.order??0)-(b.order??0));

  return (
    <section id="services" data-section="services" className="w-full py-24 md:py-32 dynamic-bg border-b dynamic-card-border">
      <div className="w-full max-w-7xl mx-auto px-6">
        <h2 className="text-4xl md:text-5xl font-medium dynamic-text mb-16 text-center">{heading}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {sorted.map((service, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className={`p-10 dynamic-card-bg border dynamic-card-border dynamic-radius flex flex-col ${merged.cardHoverEffect ? 'hover:-translate-y-2 transition-transform duration-300' : ''}`}
            >
              {service.icon && (
                <div className="w-12 h-12 mb-6 rounded-full bg-white/5 flex items-center justify-center dynamic-accent-text text-2xl">
                  <SavedMedia value={service.icon} label={service.title} size={24} />
                </div>
              )}
              <h3 className="text-2xl font-medium dynamic-text mb-4">{service.title}</h3>
              <p className="dynamic-text-muted font-light mb-8 flex-grow leading-relaxed">{service.description}</p>
              
              <div className="flex flex-col gap-6 mt-auto">
                <div className="flex items-baseline gap-2 border-t dynamic-card-border pt-6">
                  {service.price && <span className="text-3xl font-medium dynamic-text">{service.price}</span>}
                  {service.priceUnit && !String(service.price ?? '').includes('/') && <span className="text-xs dynamic-text-muted uppercase tracking-widest">/ {service.priceUnit}</span>}
                </div>
                
                {service.ctaUrl && (
                  <a href={service.ctaUrl} className="w-full py-3 text-center border border-white/20 text-xs uppercase tracking-widest dynamic-text hover:dynamic-primary-bg hover:border-transparent transition-all">
                    Select Package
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

function AboutBlock({ about, merged, heading = "About Me" }) {
  if (!about) return null;
  // yearsOfExperience only renders as a badge nested inside the aboutImage
  // branch below — alone it produces no visible body, so it can't gate this.
  const hasContent =
    about.summary || about.description || about.aboutImage ||
    (about.highlights && about.highlights.length > 0);
  if (!hasContent) return null;

  return (
    <section id="about" data-section="about" className="w-full py-24 md:py-32 dynamic-bg border-b dynamic-card-border">
      <div className="w-full max-w-7xl mx-auto px-6 flex flex-col md:flex-row gap-16 items-center">
        {about.aboutImage && (
          <div className="w-full md:w-1/2 relative aspect-[3/4] md:aspect-square overflow-hidden dynamic-radius group">
            <SafeImage src={about.aboutImage} alt="About" fill className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" unoptimized />
            {about.yearsOfExperience && (
              <div className="absolute bottom-6 right-6 bg-black/80 backdrop-blur-md p-6 border border-white/10 flex flex-col items-center">
                <span className="text-4xl font-medium dynamic-primary-text mb-1">{about.yearsOfExperience}+</span>
                <span className="text-xs uppercase tracking-widest text-white/60">Years Experience</span>
              </div>
            )}
          </div>
        )}
        <div className={`w-full ${about.aboutImage ? 'md:w-1/2' : 'max-w-3xl mx-auto'}`}>
          <h2 className="text-4xl md:text-5xl font-medium dynamic-text mb-4">{heading}</h2>
          {about.summary && (
            <div className="text-xl md:text-2xl font-light dynamic-primary-text mb-8 leading-relaxed">
              "{about.summary}"
            </div>
          )}
          <div className="text-lg dynamic-text-muted font-light space-y-6 mb-12">
            {about.description?.split('\n\n').map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          
          {about.highlights && about.highlights.length > 0 && (
            <div className="space-y-4 border-t dynamic-card-border pt-8 mt-8">
              {about.highlights.map((highlight, idx) => (
                <div key={idx} className="flex items-center gap-4 text-sm uppercase tracking-widest dynamic-text-muted">
                  {highlight.icon && <SavedMedia value={highlight.icon} label={highlight.text} size={20} className="dynamic-accent-text" />}
                  <span>{highlight.text}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function TestimonialsBlock({ testimonials, merged, heading = "Testimonials" }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  if (!testimonials || testimonials.length === 0) return null;
  const sorted = [...testimonials].sort((a,b) => (a.order??0)-(b.order??0));
  const count = sorted.length;

  const go = (dir) => {
    setDirection(dir);
    setIndex((i) => (i + dir + count) % count);
  };

  const t = sorted[index % count];

  return (
    <section id="testimonials" data-section="testimonials" className="w-full py-32 dynamic-bg border-b dynamic-card-border bg-black relative overflow-hidden">
      <div className="w-full max-w-4xl mx-auto px-6 text-center relative z-10">
        <h2 className="text-sm font-medium uppercase tracking-[0.3em] dynamic-text-muted mb-8">{heading}</h2>
        <Icon icon="mdi:format-quote-open" className="text-6xl dynamic-accent-text mx-auto mb-12 opacity-50" />

        <div className="relative min-h-[320px] flex items-center">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={index}
              custom={direction}
              initial={{ opacity: 0, x: direction >= 0 ? 60 : -60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction >= 0 ? -60 : 60 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="w-full"
            >
              {t.rating && (
                <div className="flex justify-center gap-1 mb-8">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} className={i < t.rating ? "dynamic-accent-text fill-current" : "text-white/20"} />
                  ))}
                </div>
              )}
              <p className="text-2xl md:text-4xl font-light dynamic-text leading-relaxed mb-12 italic">"{t.message}"</p>

              <div className="flex flex-col items-center justify-center gap-4">
                {t.avatar && (
                  <div className="w-16 h-16 rounded-full overflow-hidden relative">
                    <SafeImage src={t.avatar} alt={t.name} fill className="object-cover" unoptimized />
                  </div>
                )}
                <div className="text-sm uppercase tracking-widest dynamic-text-muted">
                  <span className="text-white font-medium block mb-1">{t.name}</span>
                  {t.role && <span className="opacity-70">{t.role}</span>}
                  {t.role && t.company && <span className="opacity-50 mx-2">/</span>}
                  {t.company && <span className="opacity-70">{t.company}</span>}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {count > 1 && (
          <div className="flex items-center justify-center gap-6 mt-12">
            <button onClick={() => go(-1)} aria-label="Previous testimonial" className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center dynamic-text hover:dynamic-primary-bg hover:border-transparent hover:text-white transition-all">
              <ChevronLeft size={20} />
            </button>
            <div className="flex items-center gap-2">
              {sorted.map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setDirection(i > index ? 1 : -1); setIndex(i); }}
                  aria-label={`Go to testimonial ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${i === index ? 'w-6 dynamic-primary-bg' : 'w-2 bg-white/20 hover:bg-white/40'}`}
                />
              ))}
            </div>
            <button onClick={() => go(1)} aria-label="Next testimonial" className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center dynamic-text hover:dynamic-primary-bg hover:border-transparent hover:text-white transition-all">
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function ContactBlock({ profile, socialLinks, contactForm, portfolioId, merged, heading = "Let's Work Together" }) {
  if (!profile) return null;
  
  const socialIcons = [
    { key: 'instagram', icon: <Instagram size={20} /> },
    { key: 'twitter', icon: <Twitter size={20} /> },
    { key: 'linkedin', icon: <Linkedin size={20} /> },
    { key: 'github', icon: <Github size={20} /> },
    { key: 'youtube', icon: <Youtube size={20} /> },
    { key: 'dribbble', icon: <Dribbble size={20} /> },
    { key: 'behance', icon: <Icon icon="mdi:behance" className="text-xl" /> },
    { key: 'medium', icon: <Icon icon="mdi:medium" className="text-xl" /> }
  ];
  
  return (
    <section id="contact" data-section="contact" className="w-full py-32 dynamic-bg">
      <div className="w-full max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-7xl font-medium dynamic-text mb-8">{heading}</h2>
          <p className="text-xl dynamic-text-muted font-light">Available for new projects and collaborations.</p>
        </div>
        
        <div className="flex flex-col md:flex-row justify-center gap-8 md:gap-16 mb-16">
          {profile.email && (
            <a href={`mailto:${profile.email}`} className="group flex flex-col items-center gap-4 dynamic-text hover:dynamic-primary-text transition-colors">
              <div className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center group-hover:border-primary transition-colors">
                <Mail size={24} />
              </div>
              <span className="text-sm tracking-widest">{profile.email}</span>
            </a>
          )}
          {profile.phone && (
            <a href={`tel:${profile.phone}`} className="group flex flex-col items-center gap-4 dynamic-text hover:dynamic-primary-text transition-colors">
              <div className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center group-hover:border-primary transition-colors">
                <Phone size={24} />
              </div>
              <span className="text-sm tracking-widest">{profile.phone}</span>
            </a>
          )}
          {profile.location && (
            <div className="group flex flex-col items-center gap-4 dynamic-text">
              <div className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center">
                <MapPin size={24} />
              </div>
              <span className="text-sm tracking-widest">{profile.location}</span>
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap justify-center gap-4 mb-16">
          {socialIcons.map(({ key, icon }) => {
            if (socialLinks?.[key]) {
              return (
                <a key={key} href={socialLinks[key]} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center dynamic-text hover:dynamic-primary-bg hover:border-transparent hover:text-white transition-all">
                  {icon}
                </a>
              );
            }
            return null;
          })}
          {socialLinks?.customLinks?.map((link, idx) => (
            <a key={idx} href={link.url} target="_blank" rel="noreferrer" className="px-6 h-12 rounded-full border border-white/10 flex items-center justify-center gap-2 dynamic-text hover:dynamic-primary-bg hover:border-transparent hover:text-white transition-all text-xs uppercase tracking-widest">
              {link.icon && <SavedMedia value={link.icon} label={link.label} size={18} />}
              {link.label}
            </a>
          ))}
        </div>
        
        {contactForm?.isEnabled && contactForm?.fields?.length > 0 && (
          <ContactFormRenderer portfolioId={portfolioId} contactForm={contactForm} />
        )}
        
        <div className="text-center text-xs uppercase tracking-widest dynamic-text-muted opacity-50 mt-24">
          © {new Date().getFullYear()} {profile.name}. All rights reserved.
        </div>
      </div>
    </section>
  );
}

// Stubs for remaining unused sections to fulfill contract
function ExperienceBlock({ experience, merged, heading = "Experience" }) {
  if (!experience || experience.length === 0) return null;
  const sorted = [...experience].sort((a,b) => (a.order??0)-(b.order??0));

  return (
    <section id="experience" data-section="experience" className="w-full py-24 md:py-32 dynamic-bg border-b dynamic-card-border">
      <div className="w-full max-w-5xl mx-auto px-6">
        <h2 className="text-4xl md:text-5xl font-medium dynamic-text mb-16">{heading}</h2>
        <div className="space-y-16">
          {sorted.map((exp, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-4 gap-8"
            >
              <div className="md:col-span-1">
                <div className="text-sm uppercase tracking-widest dynamic-text-muted mb-2">
                  {exp.startDate?.split('-')[0]} — {exp.currentlyWorking ? 'Present' : exp.endDate?.split('-')[0]}
                </div>
                {exp.type && (
                  <span className="inline-block px-2 py-1 mt-2 text-[10px] uppercase tracking-widest border border-white/10 text-white/50">
                    {exp.type}
                  </span>
                )}
              </div>
              <div className="md:col-span-3">
                <div className="flex items-center gap-4 mb-2">
                  {exp.logo && (
                    <div className="w-10 h-10 relative overflow-hidden rounded-full bg-white/5">
                      <SafeImage src={exp.logo} alt={exp.company} fill className="object-cover" unoptimized />
                    </div>
                  )}
                  <div>
                    <h3 className="text-2xl font-medium dynamic-text leading-none mb-1">{exp.role}</h3>
                    <div className="flex items-center gap-2 text-lg dynamic-primary-text font-light">
                      {exp.company} 
                      {exp.location && <span className="text-sm dynamic-text-muted">· {exp.location}</span>}
                    </div>
                  </div>
                </div>
                <p className="dynamic-text-muted font-light leading-relaxed mb-6 mt-4">{exp.description}</p>
                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="space-y-2">
                    {exp.achievements.map((ach, i) => (
                      <li key={i} className="flex gap-3 text-sm dynamic-text-muted font-light">
                        <span className="dynamic-primary-text opacity-50 mt-1">✦</span>
                        <span>{ach}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EducationBlock({ education, merged, heading = "Education" }) {
  if (!education || education.length === 0) return null;
  const sorted = [...education].sort((a,b) => (a.order??0)-(b.order??0));

  return (
    <section id="education" data-section="education" className="w-full py-24 md:py-32 dynamic-bg border-b dynamic-card-border">
      <div className="w-full max-w-5xl mx-auto px-6">
        <h2 className="text-4xl md:text-5xl font-medium dynamic-text mb-16">{heading}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {sorted.map((edu, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="p-8 dynamic-card-bg border dynamic-card-border dynamic-radius"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="text-xs uppercase tracking-widest dynamic-primary-text">
                  {edu.startDate?.split('-')[0]} — {edu.endDate?.split('-')[0] || 'Present'}
                </div>
                {edu.logo && (
                  <div className="w-12 h-12 relative rounded bg-white/5 p-1 overflow-hidden">
                    <SafeImage src={edu.logo} alt={edu.institution} fill className="object-contain" unoptimized />
                  </div>
                )}
              </div>
              <h3 className="text-2xl font-medium dynamic-text mb-2">
                {edu.degree} {edu.field && `in ${edu.field}`}
              </h3>
              <div className="flex items-center gap-2 text-lg dynamic-text-muted font-light mb-4">
                {edu.institution}
                {edu.location && <span className="text-sm opacity-60">· {edu.location}</span>}
              </div>
              {edu.grade && (
                <div className="inline-block px-3 py-1 bg-white/5 text-white/80 text-xs mb-4">
                  {edu.grade}
                </div>
              )}
              {edu.description && (
                <p className="dynamic-text-muted font-light text-sm mb-4">{edu.description}</p>
              )}
              {edu.details && (
                <p className="dynamic-text-muted/60 font-light text-xs italic border-t border-white/5 pt-4 mt-auto">{edu.details}</p>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SkillsBlock({ skills, merged, heading = "Skills & Expertise" }) {
  if (!skills || skills.length === 0) return null;
  const sorted = [...skills].sort((a,b) => (a.order??0)-(b.order??0));
  
  // Group by category
  const grouped = sorted.reduce((acc, skill) => {
    const cat = skill.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  return (
    <section id="skills" data-section="skills" className="w-full py-24 md:py-32 dynamic-bg border-b dynamic-card-border">
      <div className="w-full max-w-7xl mx-auto px-6">
        <h2 className="text-4xl md:text-5xl font-medium dynamic-text mb-16">{heading}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category} className="space-y-6">
              <h3 className="text-xs uppercase tracking-widest dynamic-primary-text border-b border-white/10 pb-4 mb-8">{category}</h3>
              <div className="space-y-6">
                {items.map((skill, idx) => (
                  <div key={idx} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 dynamic-text">
                        {skill.icon ? (
                          <SavedMedia value={skill.icon} label={skill.name} size={20} className="opacity-70" />
                        ) : (
                          <span className="w-6 h-6 flex items-center justify-center bg-white/5 text-xs font-mono dynamic-radius">
                            {skill.name.substring(0,2).toUpperCase()}
                          </span>
                        )}
                        <span className="text-sm tracking-widest">{skill.name}</span>
                      </div>
                      {typeof skill.level === 'string' && (
                        <span className="text-xs dynamic-text-muted uppercase tracking-widest">{skill.level}</span>
                      )}
                    </div>
                    {typeof skill.level === 'number' && (
                      <div className="w-full h-1 bg-white/5 dynamic-radius overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }} 
                          whileInView={{ width: `${Math.min(100, Math.max(0, skill.level))}%` }} 
                          viewport={{ once: true }} 
                          className="h-full dynamic-primary-bg" 
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function CredentialsBlock({ certifications, achievements, merged, heading = "Certifications" }) {
  if ((!certifications || certifications.length === 0) && (!achievements || achievements.length === 0)) return null;
  
  const sortedCerts = certifications ? [...certifications].sort((a,b) => (a.order??0)-(b.order??0)) : [];
  const sortedAchieves = achievements ? [...achievements].sort((a,b) => (a.order??0)-(b.order??0)) : [];

  return (
    <section id="credentials" data-section="credentials" className="w-full py-24 md:py-32 dynamic-bg border-b dynamic-card-border">
      <div className="w-full max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16">
        
        {sortedCerts.length > 0 && (
          <div>
            <h2 className="text-3xl font-medium dynamic-text mb-12 flex items-center gap-3">
              <Star size={24} className="dynamic-primary-text" /> {heading}
            </h2>
            <div className="space-y-6">
              {sortedCerts.map((cert, idx) => (
                <motion.div key={idx} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="p-6 dynamic-card-bg border dynamic-card-border dynamic-radius flex items-start gap-4">
                  {cert.logo && (
                    <div className="w-12 h-12 relative flex-shrink-0 bg-white/5 rounded p-2">
                      <SafeImage src={cert.logo} alt={cert.issuer} fill className="object-contain" unoptimized />
                    </div>
                  )}
                  <div className="flex-grow">
                    <h3 className="text-xl font-medium dynamic-text mb-1">{cert.title}</h3>
                    <div className="text-sm dynamic-text-muted mb-2">{cert.issuer}</div>
                    <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-widest text-white/50">
                      <span>{cert.issueDate?.split('-')[0]}</span>
                      {cert.expiryDate ? <span>— {cert.expiryDate.split('-')[0]}</span> : <span>— No Expiry</span>}
                    </div>
                  </div>
                  {cert.credentialUrl && (
                    <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-widest dynamic-primary-text hover:text-white transition-colors">
                      Verify
                    </a>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {sortedAchieves.length > 0 && (
          <div>
            <h2 className="text-3xl font-medium dynamic-text mb-12 flex items-center gap-3">
              <Sparkles size={24} className="dynamic-primary-text" /> Achievements
            </h2>
            <div className="space-y-6">
              {sortedAchieves.map((ach, idx) => (
                <motion.div key={idx} initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="p-6 dynamic-card-bg border dynamic-card-border dynamic-radius">
                  <div className="text-xs uppercase tracking-widest dynamic-primary-text mb-3">{ach.date?.split('-')[0]}</div>
                  <h3 className="text-xl font-medium dynamic-text mb-1">{ach.title}</h3>
                  <div className="text-sm dynamic-text-muted mb-4">{ach.organization}</div>
                  {ach.description && <p className="text-sm dynamic-text-muted font-light leading-relaxed">{ach.description}</p>}
                </motion.div>
              ))}
            </div>
          </div>
        )}
        
      </div>
    </section>
  );
}
export default LumenTemplateView;
