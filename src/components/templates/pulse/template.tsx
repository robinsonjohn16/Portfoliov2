"use client";
// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { Icon } from '@iconify/react';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Menu, Mail, Phone, MapPin, Star, ExternalLink, ChevronDown, ChevronUp, Sparkles, Play, Music, Calendar, Disc, Activity } from 'lucide-react';
import ContactFormRenderer from '../../ui/ContactFormRenderer';
import { SavedMedia } from '@/components/ui/SavedMedia';
import { TEMPLATE_DEFAULT_CUSTOMIZATION, TEMPLATE_CUSTOMIZATION_FIELDS, TEMPLATE_COLOR_PRESETS } from './manifest';
import { buildAutoNavLinks, resolveNavbar } from '../../../lib/navbar';
import { isSectionVisible, getOrderedLiveSections, getSectionTitle } from '../../../lib/portfolio-sections';
import { getPortfolioBrandAssets } from '../../../lib/portfolio-brand-assets';
export { TEMPLATE_DEFAULT_CUSTOMIZATION, TEMPLATE_CUSTOMIZATION_FIELDS, TEMPLATE_COLOR_PRESETS };

export function getPulseAssets(portfolio: any) {
  return getPortfolioBrandAssets(portfolio);
}

const BackgroundBlobs = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40 mix-blend-screen z-0">
    <motion.div 
      animate={{ scale: [1, 1.2, 1], x: [0, 100, 0], y: [0, -50, 0] }}
      transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      className="absolute top-[10%] left-[20%] w-[500px] h-[500px] rounded-full blur-[120px] bg-[var(--primary)] opacity-50"
    />
    <motion.div 
      animate={{ scale: [1, 1.5, 1], x: [0, -100, 0], y: [0, 100, 0] }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      className="absolute bottom-[20%] right-[10%] w-[600px] h-[600px] rounded-full blur-[150px] bg-[var(--secondary)] opacity-40"
    />
  </div>
);

const Equalizer = ({ active = true }) => {
  const bars = Array.from({ length: 8 });
  return (
    <div className="flex items-end gap-1 h-8 w-24">
      {bars.map((_, i) => (
        <motion.div
          key={i}
          className="w-full bg-gradient-to-t from-[var(--secondary)] to-[var(--primary)] rounded-t-sm"
          animate={{ height: active ? ['20%', '100%', '30%', '80%', '40%'] : '10%' }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse", ease: "easeInOut", delay: i * 0.1 }}
          style={{ height: '20%' }}
        />
      ))}
    </div>
  );
};

export function PulseTemplateView({ portfolio, customization = {}, isDarkMode = true, previewViewport = null }) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const [isCompact, setIsCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef(null);
  
  useEffect(() => {
    const onScroll = () => setIsCompact(window.scrollY > 80);
    window.addEventListener('scroll', onScroll); return () => window.removeEventListener('scroll', onScroll);
  }, []);
  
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
  const heading = (id, fallback) => getSectionTitle(portfolio?.sectionTitles, id, fallback);
  const fontStyle = merged.fontFamily === 'Space Grotesk' ? "'Space Grotesk',sans-serif"
    : merged.fontFamily === 'Outfit' ? "'Outfit',sans-serif"
    : merged.fontFamily === 'Playfair Display' ? "'Playfair Display',serif"
    : merged.fontFamily === 'JetBrains Mono' ? "'JetBrains Mono',monospace"
    : "'Inter',sans-serif";
    
  const sectionMap = {
    hero:        <HeroBlock key="hero" profile={portfolio?.profile} projects={portfolio?.projects} scrollToSection={scrollToSection} merged={merged} containerRef={containerRef} />,
    about:       <AboutBlock key="about" about={portfolio?.about} profile={portfolio?.profile} merged={merged} heading={heading('about', portfolio?.about?.summary || 'About Me')} />,
    skills:      <SkillsBlock key="skills" skills={portfolio?.skills} merged={merged} heading={heading('skills', 'Expertise & Tools')} />,
    projects:    <ProjectsBlock key="projects" projects={portfolio?.projects} merged={merged} heading={heading('projects', 'Selected Works')} />,
    publications:<PublicationsBlock key="publications" publications={portfolio?.publications} merged={merged} heading={heading('publications', 'Writing & Features')} />,
    services:    <ServicesBlock key="services" services={portfolio?.services} merged={merged} heading={heading('services', 'What I Do')} />,
    experience:  <ExperienceBlock key="experience" experience={portfolio?.experience} merged={merged} heading={heading('experience', 'Work History')} />,
    education:   <EducationBlock key="education" education={portfolio?.education} merged={merged} heading={heading('education', 'Education')} />,
    credentials: <CredentialsBlock key="credentials" certifications={portfolio?.certifications} achievements={portfolio?.achievements} merged={merged} heading={heading('credentials', 'Awards & Certs')} />,
    testimonials:<TestimonialsBlock key="testimonials" testimonials={portfolio?.testimonials} merged={merged} heading={heading('testimonials', 'What People Say')} />,
    contact:     <ContactBlock key="contact" profile={portfolio?.profile} socialLinks={portfolio?.socialLinks} contactForm={portfolio?.contactForm} portfolioId={portfolio?.id} merged={merged} heading={heading('contact', "Let's Connect")} />,
  };
  
  return (
    <div ref={containerRef} style={{ fontFamily: fontStyle, backgroundColor: merged.backgroundColor, color: merged.textColor }}
         className={`min-h-screen antialiased relative overflow-x-hidden pb-16 ${merged.showGridPattern ? 'bg-grid-pattern' : ''}`}>
      <style>{`
        :root{--primary:${merged.primaryColor};--secondary:${merged.secondaryColor};--accent:${merged.accentColor};
        --bg:${merged.backgroundColor};--text:${merged.textColor};--text-muted:${merged.textSecondaryColor};
        --card-bg:${merged.cardBackgroundColor};--card-border:${merged.cardBorderColor};--radius:${merged.borderRadius};}
        .dynamic-primary-bg{background-color:var(--primary)!important}.dynamic-primary-text{color:var(--primary)!important}
        .dynamic-secondary-bg{background-color:var(--secondary)!important}.dynamic-secondary-text{color:var(--secondary)!important}
        .dynamic-accent-text{color:var(--accent)!important}
        .dynamic-bg{background-color:var(--bg)!important}.dynamic-text{color:var(--text)!important}.dynamic-text-muted{color:var(--text-muted)!important}
        .dynamic-card-bg{background-color:var(--card-bg)!important}.dynamic-card-border{border-color:var(--card-border)!important}.dynamic-radius{border-radius:var(--radius)!important}
        .bg-grid-pattern{background-image:radial-gradient(rgba(255,255,255,.05) 1px,transparent 1px);background-size:24px 24px}
        ${merged.glassmorphism ? `.glass-card{background-color:color-mix(in srgb, var(--card-bg) 40%, transparent)!important;backdrop-filter:blur(12px)!important;border: 1px solid color-mix(in srgb, var(--card-border) 20%, transparent)!important}` : ''}
        .glass-nav{background-color:color-mix(in srgb, var(--bg) 80%, transparent)!important;backdrop-filter:blur(12px)!important;}
        @media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}
      `}</style>

      <motion.nav 
        initial={{ y: -100 }} animate={{ y: 0 }} transition={{ duration: 0.5 }}
        className={`fixed z-50 transition-all duration-300 ease-in-out ${isCompact ? 'top-4 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-fit dynamic-radius glass-nav border dynamic-card-border shadow-[0_0_20px_rgba(0,0,0,0.5)] py-2 px-6' : 'top-0 left-0 right-0 w-full py-6 px-6 md:px-12 glass-nav border-b dynamic-card-border'}`}
      >
        <div className="flex items-center justify-between gap-8 w-full max-w-7xl mx-auto">
          <a href={nav.logoHref} onClick={(e) => { e.preventDefault(); handleNav({href: nav.logoHref, openInNewTab: nav.logoOpenInNewTab})}} className="text-xl font-black tracking-widest uppercase whitespace-nowrap bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
            {nav.logoText}
          </a>
          
          <div className="hidden md:flex items-center gap-6">
            {nav.navLinks.map((link) => (
              <button key={link.id || link.label} onClick={() => handleNav(link)} className="text-sm font-bold uppercase tracking-wider dynamic-text-muted hover:dynamic-text transition-colors">
                {link.label}
              </button>
            ))}
            {nav.showCta && nav.ctaLabel && (
              <button onClick={() => handleNav({href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab})} className="ml-4 px-6 py-2 text-sm font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white hover:scale-105 transition-transform shadow-[0_0_15px_var(--primary)] hover:shadow-[0_0_25px_var(--primary)]">
                {nav.ctaLabel}
              </button>
            )}
          </div>
          
          <button className="md:hidden dynamic-text" onClick={() => setMenuOpen(!menuOpen)}>
            <Menu size={24} />
          </button>
        </div>
        
        <AnimatePresence>
          {menuOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="md:hidden overflow-hidden w-full">
              <div className="flex flex-col gap-4 pt-6 pb-4">
                {nav.navLinks.map((link) => (
                  <button key={link.id || link.label} onClick={() => handleNav(link)} className="text-left text-lg font-bold uppercase tracking-wider dynamic-text-muted hover:dynamic-text">
                    {link.label}
                  </button>
                ))}
                {nav.showCta && nav.ctaLabel && (
                  <button onClick={() => handleNav({href: nav.ctaHref, openInNewTab: nav.ctaOpenInNewTab})} className="mt-2 w-full px-5 py-3 text-sm font-bold uppercase tracking-wider dynamic-radius bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white shadow-[0_0_15px_var(--primary)]">
                    {nav.ctaLabel}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      <main className="w-full flex flex-col pt-16">
        {sectionsToRender.map((id) => isSectionVisible(portfolio?.sectionVisibility, id) ? sectionMap[id] : null)}
      </main>
      
      {/* Mobile Sticky Status Bar Simulator */}
      <div className="fixed bottom-0 left-0 right-0 p-4 z-40 md:hidden pointer-events-none">
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--card-border)] rounded-2xl p-3 flex items-center justify-between shadow-[0_-5px_20px_rgba(0,0,0,0.5)] pointer-events-auto">
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center animate-pulse"><Activity size={16} className="text-white"/></div>
             <div>
               <div className="text-xs font-bold uppercase tracking-wider dynamic-text">{portfolio?.profile?.name || 'Profile'}</div>
               <div className="text-[10px] dynamic-accent-text uppercase">System Online</div>
             </div>
           </div>
           <div className="flex items-center gap-3">
             <Equalizer />
             <button onClick={() => scrollToSection('contact')} className="w-8 h-8 rounded-full bg-[var(--primary)] flex items-center justify-center text-white"><ArrowUpRight size={14} className="ml-0.5"/></button>
           </div>
        </div>
      </div>
    </div>
  );
}

function HeroBlock(props) {
  if (!props.profile) return null;
  return <HeroContent {...props} />;
}

function HeroContent({ profile, projects, scrollToSection, merged, containerRef }) {
  const { scrollYProgress } = useScroll({ target: containerRef });
  const y = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  return (
    <section id="hero" data-section="hero" className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-6 md:px-12 overflow-hidden z-10">
      <BackgroundBlobs />
      <motion.div style={{ y, opacity }} className="relative z-10 flex flex-col items-center text-center max-w-5xl mx-auto">
        <Equalizer />
        
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="mt-8 mb-6">
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter uppercase leading-[0.9]">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] via-[var(--accent)] to-[var(--secondary)] animate-pulse" style={{ animationDuration: '8s' }}>
              {profile.name || 'Artist'}
            </span>
          </h1>
        </motion.div>

        {profile.headline && (
          <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }} className="text-2xl md:text-3xl font-bold dynamic-text mb-4 uppercase tracking-widest text-shadow-sm">
            {profile.headline}
          </motion.h2>
        )}

        {profile.tagline && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }} className="text-lg md:text-xl dynamic-text-muted max-w-2xl mx-auto mb-10">
            {profile.tagline}
          </motion.p>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="flex flex-wrap items-center justify-center gap-6">
          <button onClick={() => scrollToSection('projects')} className="group relative px-8 py-4 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white font-bold uppercase tracking-wider rounded-full shadow-[0_0_20px_var(--primary)] hover:shadow-[0_0_40px_var(--primary)] transition-all overflow-hidden flex items-center gap-3">
            <Activity className="w-5 h-5" />
            <span>Latest Work</span>
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </button>
          
          <button onClick={() => scrollToSection('contact')} className="px-8 py-4 border-2 border-[var(--secondary)] text-[var(--secondary)] hover:bg-[var(--secondary)] hover:text-[var(--bg)] font-bold uppercase tracking-wider rounded-full transition-all flex items-center gap-2 shadow-[0_0_10px_transparent] hover:shadow-[0_0_20px_var(--secondary)]">
            Get In Touch <ArrowRight size={18} />
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}

function AboutBlock({ about, profile, merged, heading = 'About Me' }) {
  if (!about?.description && !about?.summary) return null;
  return (
    <section id="about" data-section="about" className="py-24 px-6 md:px-12 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          {about.aboutImage && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="w-full lg:w-1/2 relative">
              <div className="aspect-[4/5] relative dynamic-radius overflow-hidden shadow-[0_0_40px_var(--primary)_inset] border-2 border-[var(--primary)]/20 group">
                <Image src={about.aboutImage} alt="Artist" fill unoptimized className="object-cover mix-blend-luminosity opacity-60 group-hover:mix-blend-normal group-hover:opacity-100 transition-all duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-transparent to-transparent opacity-90" />
                <div className="absolute bottom-8 left-8 right-8">
                  <Equalizer active={true} />
                </div>
              </div>
            </motion.div>
          )}
          
          <motion.div initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className={`w-full ${about.aboutImage ? 'lg:w-1/2' : 'max-w-4xl mx-auto text-center'}`}>
            <p className="text-sm font-bold tracking-widest uppercase dynamic-accent-text mb-4">Identity</p>
            <h2 className="text-4xl md:text-5xl font-black uppercase mb-8 dynamic-text">{heading}</h2>
            <div className="space-y-6 dynamic-text-muted text-lg leading-relaxed">
              {(about.description || '').split('\n\n').filter(Boolean).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {about.highlights && about.highlights.length > 0 && (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {about.highlights.map((highlight, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 dynamic-card-bg border dynamic-card-border dynamic-radius glass-card group hover:border-[var(--primary)] transition-colors">
                    <div className="w-10 h-10 rounded-full bg-[var(--primary)]/20 flex items-center justify-center dynamic-primary-text group-hover:shadow-[0_0_15px_var(--primary)] transition-shadow">
                       {highlight.icon ? <SavedMedia value={highlight.icon} label={highlight.text} size={20} /> : <Sparkles className="w-5 h-5" />}
                    </div>
                    <span className="font-bold dynamic-text uppercase text-sm tracking-wider">{highlight.text}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function SkillsBlock({ skills, merged, heading = 'Expertise & Tools' }) {
  if (!skills || skills.length === 0) return null;
  const sorted = [...skills].sort((a,b) => (a.order??0) - (b.order??0));
  return (
    <section id="skills" data-section="skills" className="py-24 px-6 md:px-12 relative z-10 border-y border-[var(--card-border)] bg-[var(--card-bg)]/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-sm font-bold tracking-widest uppercase dynamic-accent-text mb-4">Core Stack</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase dynamic-text">{heading}</h2>
        </div>
        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {sorted.map((skill, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
              className={`px-6 py-3 dynamic-card-bg border border-[var(--primary)]/30 rounded-full flex items-center gap-3 hover:border-[var(--primary)] hover:shadow-[0_0_15px_var(--primary)] hover:bg-[var(--primary)]/10 transition-all ${merged.cardHoverEffect ? 'hover:-translate-y-1' : ''}`}
            >
              {skill.icon && <SavedMedia value={skill.icon} label={skill.name} size={20} className="dynamic-primary-text" />}
              <span className="font-bold dynamic-text uppercase tracking-wider text-sm">{skill.name}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectsBlock({ projects, merged, heading = 'Selected Works' }) {
  if (!projects || projects.length === 0) return null;
  const sorted = [...projects].sort((a,b) => (a.order??0) - (b.order??0));
  return (
    <section id="projects" data-section="projects" className="py-24 px-6 md:px-12 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16">
          <p className="text-sm font-bold tracking-widest uppercase dynamic-accent-text mb-4">Portfolio</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase dynamic-text">{heading}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sorted.map((project, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={`group dynamic-card-bg border dynamic-card-border dynamic-radius overflow-hidden glass-card relative ${merged.cardHoverEffect ? 'hover:border-[var(--primary)] hover:shadow-[0_0_30px_var(--primary)_inset]' : ''} transition-all duration-500`}
            >
              {project.thumbnail && (
                <div className="aspect-square relative overflow-hidden bg-[var(--bg)]">
                  <Image src={project.thumbnail} alt={project.title} fill unoptimized className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                  <div className="absolute inset-0 bg-[var(--bg)]/40 group-hover:bg-[var(--bg)]/10 transition-colors duration-500 flex items-center justify-center">
                    {(project.liveUrl || project.externalUrl) && (
                      <a href={project.liveUrl || project.externalUrl} target="_blank" rel="noopener noreferrer" className="w-20 h-20 rounded-full bg-[var(--primary)] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 scale-50 group-hover:scale-100 transition-all duration-300 shadow-[0_0_30px_var(--primary)] hover:bg-white hover:text-[var(--primary)]">
                        <ArrowUpRight className="w-10 h-10 ml-1" />
                      </a>
                    )}
                  </div>
                </div>
              )}
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="text-2xl font-black uppercase dynamic-text">{project.title}</h4>
                  {project.startDate && <span className="text-sm font-bold dynamic-accent-text">{project.startDate.split('-')[0]}</span>}
                </div>
                <p className="dynamic-text-muted text-sm mb-6 line-clamp-2">{project.description}</p>
                {project.tags && project.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag, j) => (
                      <span key={j} className="text-xs font-bold uppercase tracking-wider px-2 py-1 bg-[var(--primary)]/10 text-[var(--primary)] rounded border border-[var(--primary)]/20">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServicesBlock({ services: allServices, merged, heading = 'What I Do' }) {
  const services = allServices?.filter((s) => !s?.hidden);
  if (!services || services.length === 0) return null;
  const sorted = [...services].sort((a,b) => (a.order??0) - (b.order??0));
  return (
    <section id="services" data-section="services" className="py-24 px-6 md:px-12 relative z-10 bg-[var(--card-bg)]/50 border-y border-[var(--card-border)]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-sm font-bold tracking-widest uppercase dynamic-accent-text mb-4">Capabilities</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase dynamic-text">{heading}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sorted.map((service, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={`p-8 dynamic-card-bg border-2 dynamic-card-border dynamic-radius glass-card flex flex-col h-full relative overflow-hidden group ${merged.cardHoverEffect ? 'hover:border-[var(--secondary)] hover:shadow-[0_0_30px_var(--secondary)]' : ''} transition-all duration-500`}
            >
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-[var(--secondary)]/10 rounded-full blur-2xl group-hover:bg-[var(--secondary)]/20 transition-all" />
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center mb-6 text-white shadow-[0_0_20px_var(--primary)] relative z-10">
                {service.icon ? <SavedMedia value={service.icon} label={service.title} size={32} /> : <Disc className="w-8 h-8" />}
              </div>
              <h4 className="text-2xl font-black uppercase dynamic-text mb-4 relative z-10">{service.title}</h4>
              <p className="dynamic-text-muted flex-grow mb-8 relative z-10">{service.description}</p>
              <div className="mt-auto flex items-center justify-between border-t border-[var(--card-border)] pt-6 relative z-10">
                <div className="font-black text-2xl dynamic-text">
                  {service.price || 'Custom'}
                  {service.priceUnit && <span className="text-sm font-normal dynamic-text-muted ml-1">/ {service.priceUnit}</span>}
                </div>
                {service.ctaUrl && (
                  <a href={service.ctaUrl} target="_blank" rel="noopener noreferrer" className="p-4 rounded-full bg-[var(--secondary)]/20 text-[var(--secondary)] hover:bg-[var(--secondary)] hover:text-white hover:shadow-[0_0_15px_var(--secondary)] transition-all">
                    <ArrowUpRight size={20} />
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

function ExperienceBlock({ experience, merged, heading = 'Work History' }) {
  if (!experience || experience.length === 0) return null;
  const sorted = [...experience].sort((a,b) => (a.order??0) - (b.order??0));
  return (
    <section id="experience" data-section="experience" className="py-24 px-6 md:px-12 relative z-10">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-sm font-bold tracking-widest uppercase dynamic-accent-text mb-4">Journey</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase dynamic-text">{heading}</h2>
        </div>
        <div className="space-y-6">
          {sorted.map((exp, i) => {
            const isPast = exp.endDate && new Date(exp.endDate) < new Date();
            return (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className={`group flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 dynamic-card-bg border dynamic-card-border dynamic-radius glass-card ${isPast ? 'opacity-50 hover:opacity-100 grayscale hover:grayscale-0' : 'border-l-4 border-l-[var(--primary)] shadow-[0_0_15px_var(--primary)_inset]'} ${merged.cardHoverEffect ? 'hover:bg-[var(--card-bg)] hover:-translate-y-1' : ''} transition-all duration-300`}
              >
                <div className="flex items-center gap-6 mb-4 sm:mb-0">
                  <div className={`hidden sm:flex flex-col items-center justify-center w-16 h-16 rounded bg-[var(--bg)] border dynamic-card-border ${!isPast ? 'shadow-[0_0_10px_var(--primary)]' : ''}`}>
                    <Calendar className={`w-6 h-6 ${isPast ? 'dynamic-text-muted' : 'dynamic-primary-text'}`} />
                  </div>
                  <div>
                    <h4 className="text-xl font-black uppercase dynamic-text">{exp.role}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-bold dynamic-accent-text text-sm uppercase tracking-wider">{exp.company}</span>
                      {exp.location && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-[var(--text-muted)]" />
                          <span className="text-sm dynamic-text-muted flex items-center gap-1"><MapPin size={14}/> {exp.location}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:items-end w-full sm:w-auto">
                  <span className={`text-sm font-bold tracking-wider uppercase px-3 py-1 bg-[var(--bg)] border dynamic-card-border rounded inline-block whitespace-nowrap ${isPast ? 'dynamic-text-muted' : 'dynamic-primary-text shadow-[0_0_10px_var(--primary)_inset]'}`}>
                    {exp.startDate ? exp.startDate.split('-')[0] : ''} {exp.endDate ? `- ${exp.endDate.split('-')[0]}` : (exp.currentlyWorking ? '- Present' : '')}
                  </span>
                  {exp.type && <span className="text-xs font-medium dynamic-text-muted uppercase tracking-widest mt-2">{exp.type}</span>}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function PublicationsBlock({ publications, merged, heading = 'Writing & Features' }) {
  if (!publications || publications.length === 0) return null;
  const sorted = [...publications].sort((a,b) => (a.order??0) - (b.order??0));
  return (
    <section id="publications" data-section="publications" className="py-24 px-6 md:px-12 relative z-10 border-y border-[var(--card-border)] bg-gradient-to-b from-[var(--bg)] to-[var(--card-bg)]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-sm font-bold tracking-widest uppercase dynamic-accent-text mb-4">Insights</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase dynamic-text">{heading}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sorted.map((pub, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={`flex flex-col overflow-hidden p-0 dynamic-card-bg border dynamic-card-border dynamic-radius glass-card ${merged.cardHoverEffect ? 'hover:border-[var(--primary)] hover:shadow-[0_5px_20px_var(--primary)]' : ''} transition-all`}
            >
              {pub.thumbnail && (
                <div className="relative w-full aspect-video overflow-hidden border-b border-[var(--card-border)]">
                  <Image src={pub.thumbnail} alt={pub.title} fill unoptimized className="object-cover grayscale hover:grayscale-0 transition-all duration-500" />
                </div>
              )}
              <div className="flex flex-col flex-grow min-w-0 p-6">
                <div className="text-sm font-bold dynamic-accent-text uppercase tracking-widest mb-2 flex flex-wrap items-center gap-x-2">
                  <span className="truncate">{pub.publisher}</span> {pub.date && <span className="dynamic-text-muted whitespace-nowrap">• {pub.date.split('-')[0]}</span>}
                </div>
                <h4 className="text-xl font-bold dynamic-text mb-3 leading-tight break-words hover:dynamic-primary-text transition-colors">
                  {pub.url ? <a href={pub.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2">{pub.title} <ExternalLink size={14} className="opacity-50 shrink-0 mt-1.5"/></a> : pub.title}
                </h4>
                <p className="text-sm dynamic-text-muted line-clamp-3 break-words">{pub.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EducationBlock({ education, merged, heading = 'Education' }) {
  if (!education || education.length === 0) return null;
  const sorted = [...education].sort((a,b) => (a.order??0) - (b.order??0));
  return (
    <section id="education" data-section="education" className="py-24 px-6 md:px-12 relative z-10">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-sm font-bold tracking-widest uppercase dynamic-accent-text mb-4">Foundation</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase dynamic-text">{heading}</h2>
        </div>
        <div className="space-y-8 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-[var(--primary)] before:via-[var(--secondary)] before:to-transparent">
          {sorted.map((edu, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-full border-4 border-[var(--bg)] bg-[var(--primary)] shadow-[0_0_15px_var(--primary)] shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2" />
              <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] p-6 dynamic-card-bg border dynamic-card-border dynamic-radius glass-card group-hover:border-[var(--primary)] transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-xl font-bold dynamic-text uppercase">{edu.degree}</h4>
                  <span className="text-sm font-bold dynamic-accent-text whitespace-nowrap ml-4">
                    {edu.startDate ? edu.startDate.split('-')[0] : ''} - {edu.endDate ? edu.endDate.split('-')[0] : 'Present'}
                  </span>
                </div>
                <div className="font-medium dynamic-text-muted uppercase tracking-wider text-sm mb-4">{edu.institution}</div>
                <p className="text-sm dynamic-text-muted">{edu.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CredentialsBlock({ certifications, achievements, merged, heading = 'Awards & Certs' }) {
  const hasCerts = certifications && certifications.length > 0;
  const hasAchievs = achievements && achievements.length > 0;
  if (!hasCerts && !hasAchievs) return null;
  const sortedCerts = hasCerts ? [...certifications].sort((a,b) => (a.order??0) - (b.order??0)) : [];
  const sortedAchievs = hasAchievs ? [...achievements].sort((a,b) => (a.order??0) - (b.order??0)) : [];
  return (
    <section id="credentials" data-section="credentials" className="py-24 px-6 md:px-12 relative z-10 bg-[var(--card-bg)]/30 border-y border-[var(--card-border)]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-sm font-bold tracking-widest uppercase dynamic-accent-text mb-4">Milestones</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase dynamic-text">{heading}</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {hasAchievs && (
            <div>
              <h4 className="text-2xl font-bold mb-8 dynamic-text flex items-center gap-3"><Star className="dynamic-primary-text" /> Achievements</h4>
              <div className="space-y-4">
                {sortedAchievs.map((ach, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="p-6 dynamic-card-bg border border-[var(--primary)]/30 dynamic-radius glass-card border-l-4 border-l-[var(--primary)] hover:shadow-[0_0_15px_var(--primary)_inset] transition-all">
                    <h5 className="font-bold dynamic-text text-lg uppercase tracking-wide">{ach.title}</h5>
                    <div className="text-sm dynamic-accent-text font-bold mt-1 mb-2 uppercase tracking-wider">{ach.organization} {ach.date && `• ${ach.date.split('-')[0]}`}</div>
                    <p className="text-sm dynamic-text-muted">{ach.description}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
          {hasCerts && (
            <div>
              <h4 className="text-2xl font-bold mb-8 dynamic-text flex items-center gap-3"><Activity className="dynamic-secondary-text" /> Certifications</h4>
              <div className="space-y-4">
                {sortedCerts.map((cert, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex items-center gap-4 p-4 dynamic-card-bg border border-[var(--secondary)]/30 dynamic-radius glass-card hover:shadow-[0_0_15px_var(--secondary)_inset] transition-all">
                    {cert.logo ? (
                      <div className="w-12 h-12 relative rounded overflow-hidden bg-[var(--bg)] shrink-0 border border-[var(--card-border)]">
                        <Image src={cert.logo} alt={cert.issuer} fill unoptimized className="object-cover" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded bg-[var(--secondary)]/20 flex items-center justify-center shrink-0 dynamic-secondary-text border border-[var(--secondary)]/30"><Sparkles size={20}/></div>
                    )}
                    <div className="flex-grow">
                      <h5 className="font-bold dynamic-text uppercase tracking-wide">{cert.title}</h5>
                      <div className="text-xs dynamic-text-muted uppercase tracking-widest mt-1">{cert.issuer}</div>
                    </div>
                    {cert.credentialUrl && (
                      <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="p-3 dynamic-secondary-text bg-[var(--secondary)]/10 hover:bg-[var(--secondary)] hover:text-[var(--bg)] rounded-full transition-colors shadow-[0_0_10px_var(--secondary)_inset]">
                        <ExternalLink size={18} />
                      </a>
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

function TestimonialsBlock({ testimonials, merged, heading = 'What People Say' }) {
  if (!testimonials || testimonials.length === 0) return null;
  const sorted = [...testimonials].sort((a,b) => (a.order??0) - (b.order??0));
  return (
    <section id="testimonials" data-section="testimonials" className="py-24 px-6 md:px-12 relative z-10 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--primary)]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <p className="text-sm font-bold tracking-widest uppercase dynamic-accent-text mb-4">Endorsements</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase dynamic-text">{heading}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sorted.map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="p-8 dynamic-card-bg border dynamic-card-border dynamic-radius glass-card relative border-t-2 border-t-[var(--primary)] hover:shadow-[0_0_30px_var(--primary)_inset] transition-all"
            >
              <div className="text-6xl text-[var(--primary)] opacity-20 absolute top-4 right-6 font-serif">"</div>
              {t.rating && (
                <div className="flex gap-1 mb-6 relative z-10">
                  {Array.from({length: 5}).map((_, j) => (
                    <Star key={j} size={16} className={j < t.rating ? "fill-[var(--primary)] text-[var(--primary)]" : "text-[var(--card-border)]"} />
                  ))}
                </div>
              )}
              <p className="dynamic-text-muted text-lg italic mb-8 relative z-10 leading-relaxed">"{t.message}"</p>
              <div className="flex items-center gap-4 relative z-10">
                {t.avatar ? (
                  <div className="w-12 h-12 rounded-full relative overflow-hidden border-2 border-[var(--primary)] shadow-[0_0_10px_var(--primary)]">
                    <Image src={t.avatar} alt={t.name} fill unoptimized className="object-cover" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center text-white font-bold text-xl shadow-[0_0_10px_var(--primary)]">
                    {t.name?.charAt(0)}
                  </div>
                )}
                <div>
                  <h4 className="font-bold dynamic-text uppercase tracking-wider">{t.name}</h4>
                  <div className="text-sm dynamic-accent-text uppercase tracking-widest text-xs mt-1">{t.role}{t.company ? ` @ ${t.company}` : ''}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactBlock({ profile, socialLinks, contactForm, portfolioId, merged, heading = "Let's Connect" }) {
  if (!profile && !socialLinks && (!contactForm?.isEnabled || !contactForm?.fields?.length)) return null;
  return (
    <section id="contact" data-section="contact" className="py-24 px-6 md:px-12 relative z-10 border-t border-[var(--card-border)] bg-[var(--bg)]">
      <div className="max-w-4xl mx-auto">
        <div className="dynamic-card-bg border border-[var(--primary)]/50 dynamic-radius glass-card p-10 md:p-16 text-center relative overflow-hidden group shadow-[0_0_50px_rgba(0,0,0,0.5)]">
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--primary)]/10 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-[var(--primary)] via-[var(--accent)] to-[var(--secondary)]" />
          
          <h2 className="text-4xl md:text-6xl font-black uppercase dynamic-text mb-6 drop-shadow-[0_0_10px_var(--primary)]">{heading}</h2>
          {profile?.availability && <p className="dynamic-text-muted text-lg mb-10 max-w-2xl mx-auto">{profile.availability}</p>}
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 mb-12 relative z-10">
            {profile?.email && (
              <a href={`mailto:${profile.email}`} className="flex items-center gap-3 px-8 py-4 bg-[var(--bg)] border-2 border-[var(--primary)] rounded-full hover:bg-[var(--primary)] hover:text-[var(--bg)] transition-all group/btn w-full md:w-auto shadow-[0_0_15px_var(--primary)_inset]">
                <Mail className="dynamic-primary-text group-hover/btn:text-[var(--bg)] transition-colors" />
                <span className="font-bold dynamic-text group-hover/btn:text-[var(--bg)] transition-colors uppercase tracking-wider">Email Me</span>
              </a>
            )}
            {profile?.resumeUrl && (
              <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white font-bold uppercase tracking-wider rounded-full shadow-[0_0_20px_var(--primary)] hover:shadow-[0_0_40px_var(--primary)] transition-all w-full md:w-auto">
                Resume <ArrowRight size={18} />
              </a>
            )}
          </div>
          
          {socialLinks && (
            <div className="pt-10 border-t border-[var(--card-border)] relative z-10">
              <h4 className="text-sm font-bold dynamic-accent-text uppercase tracking-widest mb-6">Follow The Journey</h4>
              <div className="flex flex-wrap items-center justify-center gap-4">
                {Object.entries(socialLinks).map(([key, value]) => {
                  if (key === 'customLinks' || !value) return null;
                  return (
                    <a key={key} href={value as string} target="_blank" rel="noopener noreferrer" className="w-14 h-14 rounded-full dynamic-card-bg border-2 border-[var(--card-border)] flex items-center justify-center hover:bg-[var(--primary)] hover:text-[var(--bg)] hover:border-[var(--primary)] transition-all shadow-[0_0_15px_transparent] hover:shadow-[0_0_20px_var(--primary)]">
                      <Icon icon={`simple-icons:${key}`} className="text-2xl" />
                    </a>
                  );
                })}
                {socialLinks.customLinks?.map((link, i) => (
                  <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="w-14 h-14 rounded-full dynamic-card-bg border-2 border-[var(--card-border)] flex items-center justify-center hover:bg-[var(--secondary)] hover:text-[var(--bg)] hover:border-[var(--secondary)] transition-all shadow-[0_0_15px_transparent] hover:shadow-[0_0_20px_var(--secondary)]" title={link.label}>
                    {link.icon ? <SavedMedia value={link.icon} label={link.label} size={24} /> : <ExternalLink size={24} />}
                  </a>
                ))}
              </div>
            </div>
          )}

          {contactForm?.isEnabled && contactForm?.fields?.length > 0 && (
            <div className="mt-12 pt-12 border-t border-[var(--card-border)] relative z-10 text-left">
              <ContactFormRenderer portfolioId={portfolioId} contactForm={contactForm} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
