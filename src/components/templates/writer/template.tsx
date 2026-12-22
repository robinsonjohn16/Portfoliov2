"use client";

import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { Icon } from '@iconify/react';
import { resolveNavbar, buildAutoNavLinks } from '@/lib/navbar';
import { isSectionVisible, getOrderedLiveSections, getSectionTitle } from '@/lib/portfolio-sections';
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from './manifest';
import { getPortfolioBrandAssets } from "@/lib/portfolio-brand-assets";
import { getTemplateIcon } from '@/lib/template-icons';
import { SavedMedia } from '@/components/ui/SavedMedia';
import ContactFormRenderer from '@/components/ui/ContactFormRenderer';
import Image from 'next/image';

export function WriterTemplateView({
  portfolio = {},
  customization: rawCustomization,
  isDarkMode,
  previewViewport
}: {
  portfolio?: any;
  customization?: any;
  isDarkMode?: boolean;
  previewViewport?: 'desktop' | 'mobile' | 'tablet' | null;
}) {
  const customization = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...rawCustomization };
  const showSection = (id: string) => isSectionVisible(portfolio?.sectionVisibility, id);
  const heading = (id: string, fallback: string) =>
    getSectionTitle(portfolio?.sectionTitles, id, fallback);

  // --- STYLES ---
  const cssVars = {
    '--tm-bg': customization.backgroundColor || '#FBFBF9',
    '--tm-text': customization.textColor || '#121212',
    '--tm-frame': customization.frameColor || '#FFFFFF',
    '--tm-selection-bg': customization.selectionBg || '#121212',
    '--tm-selection-text': customization.selectionText || '#FBFBF9',
    '--tm-font-sans': customization.fontSans || 'Inter',
    '--tm-font-serif': customization.fontSerif || 'Playfair Display',
    '--tm-hero-name': customization.heroNameSize || '140px',
    '--tm-hero-lh': customization.heroLineHeight || '0.85',
    '--tm-card-tr': customization.floatingCardTrRadius || '80px',
    '--tm-card-bl': customization.floatingCardBlRadius || '20px',
    '--tm-theme-tr': customization.themeCardTrRadius || '40px',
    '--tm-theme-bl': customization.themeCardBlRadius || '12px',
    '--tm-frame-w': customization.frameWidth || '12px',
    '--tm-border-op': customization.borderOpacity || 0.1,
  } as React.CSSProperties;

  const {
    profile = {},
    about = {},
    socialLinks = {},
    navbar: navbarConfig = {},
    title: portfolioTitle = "",
  } = portfolio || {};

  const name = profile?.name || portfolioTitle || "Portfolio";
  const firstName = name.split(" ")[0] || "";
  const lastName = name.split(" ").slice(1).join(" ") || "";
  const headline = profile?.headline || "";
  const avatar = profile?.avatar || "";
  const phone = profile?.phone || "";
  const website = profile?.website || "";
  const resumeUrl = profile?.resumeUrl || "";
  const languages = profile?.languages || [];
  const tagline = profile?.tagline || "";
  const aboutImage = about?.aboutImage || "";
  const highlights = about?.highlights || [];
  const yearsOfExperience = about?.yearsOfExperience || "";
  const summary = about?.summary || "";
  const manifestoQuote = tagline || summary; 
  
  const resolvedNavbar = resolveNavbar(navbarConfig, portfolio, buildAutoNavLinks(portfolio));
  const navLinks = resolvedNavbar.navLinks;
  
  const sortItems = (items: any[]) => items ? [...items].sort((a, b) => (a.order || 0) - (b.order || 0)) : [];
  
  const projects = sortItems(portfolio.projects);
  const skills = sortItems(portfolio.skills);
  const experience = sortItems(portfolio.experience);
  const education = sortItems(portfolio.education);
  const certifications = sortItems(portfolio.certifications);
  const achievements = sortItems(portfolio.achievements);
  const credentials = sortItems([...achievements, ...certifications]);
  const testimonials = sortItems(portfolio.testimonials);
  const publications = sortItems(portfolio.publications);
  const services = sortItems(portfolio.services).filter((s) => !s?.hidden);
  const contactForm = portfolio?.contactForm;

  // --- SUBCOMPONENTS ---

  const Grain = () => (
    <div 
      className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.03] mix-blend-overlay"
      style={{ 
        backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' 
      }}
    />
  );

  const Navigation = () => {
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
      const handleScroll = () => setScrolled(window.scrollY > 50);
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const initials = firstName && lastName ? `${firstName[0]}. ${lastName}` : name;
    
    const logoHref = resolvedNavbar.logoHref || '#';
    const ctaHref = resolvedNavbar.ctaHref || '#';

    return (
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-[var(--tm-frame-w)] left-[var(--tm-frame-w)] right-[var(--tm-frame-w)] z-40 transition-all duration-500 px-6 md:px-12 py-8 ${
          scrolled ? 'bg-[var(--tm-bg)]/90 backdrop-blur-md' : 'bg-transparent'
        }`}
      >
        <div className="max-w-[1024px] mx-auto flex flex-wrap justify-between items-end gap-x-8 gap-y-4 w-full">
          <div className="flex flex-col mr-auto shrink-0">
            <span className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold mb-1 opacity-60">
              {resolvedNavbar.logoText || "Portfolio . 2026 Edition"}
            </span>
            <a
              href={logoHref}
              target={resolvedNavbar.logoOpenInNewTab ? "_blank" : undefined}
              className="text-4xl font-normal tracking-tight font-serif text-[var(--tm-text)] leading-none"
            >
              {initials}
            </a>
          </div>
          
          <div className="hidden md:flex items-center flex-wrap justify-end gap-x-8 gap-y-2 text-sm uppercase tracking-widest font-sans font-medium max-w-full">
            {navLinks.map((link: any) => (
              <motion.a 
                whileHover={{ y: -2 }}
                key={link.label} 
                href={link.href} 
                className="opacity-60 hover:opacity-100 hover:text-[var(--tm-text)] transition-all"
              >
                {link.label}
              </motion.a>
            ))}
            {resolvedNavbar.showCta && (
              <motion.a 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href={ctaHref} 
                target={resolvedNavbar.ctaOpenInNewTab ? "_blank" : undefined} 
                className="border px-6 py-2 rounded-full hover:bg-[var(--tm-text)] hover:text-[var(--tm-bg)] transition-colors opacity-80 hover:opacity-100" 
                style={{ borderColor: 'var(--tm-text)' }}
              >
                {resolvedNavbar.ctaLabel || 'Contact'}
              </motion.a>
            )}
          </div>
        </div>
      </motion.nav>
    );
  };

  const Hero = () => (
    <section id="hero" data-section="hero" className="flex flex-col justify-center min-h-[60vh] md:min-h-[70vh] space-y-8 pt-10 relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between">
        <div className="overflow-hidden mb-6 md:mb-0 relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="font-normal italic -ml-1 md:-ml-2 text-[var(--tm-text)] tracking-tighter"
            style={{ fontSize: 'var(--tm-hero-name)', lineHeight: 'var(--tm-hero-lh)' }}
          >
            {firstName} <br />
            {lastName && <span className="not-italic opacity-30">{lastName}.</span>}
          </motion.h1>
        </div>
        {avatar && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="hidden md:block w-48 h-64 md:w-64 md:h-80 relative rounded-tr-[var(--tm-card-tr)] rounded-bl-[var(--tm-card-bl)] overflow-hidden shrink-0"
          >
            <Image src={avatar} alt={name} fill unoptimized className="object-cover grayscale hover:grayscale-0 transition-all duration-700" />
          </motion.div>
        )}
      </div>
      
      {headline && (
        <div className="max-w-xl flex items-center gap-6">
          {avatar && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="w-16 h-16 rounded-full overflow-hidden shrink-0 border" style={{ borderColor: 'var(--tm-text)' }}
            >
              <Image src={avatar} alt={name} width={64} height={64} unoptimized className="w-full h-full object-cover" />
            </motion.div>
          )}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="text-xl md:text-2xl leading-relaxed font-sans opacity-70 font-light"
          >
            {headline}.
          </motion.p>
        </div>
      )}
      
      <div className="flex gap-4 flex-wrap">
        {resumeUrl && <a href={resumeUrl} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-widest border-b pb-1 hover:opacity-50">Resume</a>}
        {phone && <a href={`tel:${phone}`} className="text-xs uppercase tracking-widest border-b pb-1 hover:opacity-50">{phone}</a>}
        {website && <a href={website} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-widest border-b pb-1 hover:opacity-50">Website</a>}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.8 }}
        className="mt-16 flex items-center gap-6 pt-12"
      >
        <div className="w-14 h-14 rounded-full border flex items-center justify-center hover:bg-[var(--tm-text)] hover:text-[var(--tm-bg)] transition-all duration-500 cursor-pointer group hover:scale-105" style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}>
          <Icon icon="solar:arrow-down-linear" className="w-6 h-6 group-hover:translate-y-1 transition-transform" />
        </div>
        <span className="font-sans text-[10px] uppercase tracking-[0.2em] opacity-40">Scroll to explore</span>
      </motion.div>
    </section>
  );

  const Manifesto = () => {
    if (!manifestoQuote) return null;
    return (
      <section id="manifesto-block" className="space-y-12">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-end w-full border-b pb-4 mb-8"
          style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
        >
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold opacity-60">
            Manifesto
          </h2>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-12 md:gap-24 items-start">
          <div className="md:w-1/4">
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="text-[10px] leading-relaxed font-sans opacity-60 uppercase tracking-[0.2em]"
            >
              {about?.summary}
            </motion.p>
          </div>
          <div className="md:w-3/4">
            <motion.h3 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-4xl md:text-[64px] font-serif italic leading-[1.05] text-[var(--tm-text)] tracking-tight"
            >
              "{manifestoQuote}"
            </motion.h3>
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              className="mt-16 flex flex-col md:flex-row md:items-center gap-6"
            >
              <div className="flex items-center gap-6">
                <div className="w-16 h-px bg-[var(--tm-text)] opacity-20" />
                <p className="font-sans text-[10px] uppercase tracking-[0.2em] opacity-40 font-bold">{name}</p>
              </div>
              {yearsOfExperience && (
                <p className="font-sans text-[10px] uppercase tracking-widest opacity-40 mt-4 md:mt-0 md:ml-auto">
                  {yearsOfExperience} Years of Experience
                </p>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    );
  };

  const Works = () => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const smoothX = useSpring(mouseX, { damping: 25, stiffness: 200, mass: 0.5 });
    const smoothY = useSpring(mouseY, { damping: 25, stiffness: 200, mass: 0.5 });
    
    const [hoveredWork, setHoveredWork] = useState<string | null>(null);

    useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
      };
      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [mouseX, mouseY]);

    if (!projects.length) return null;

    return (
      <section id="projects" data-section="projects" className="space-y-12 relative">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-end w-full border-b pb-4 mb-8"
          style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
        >
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold opacity-60">
            {heading('projects', 'Selected Works')}
          </h2>
        </motion.div>

        <div 
          className="flex flex-col space-y-0"
          onMouseLeave={() => setHoveredWork(null)}
        >
          {projects.map((work: any, i: number) => (
            <motion.a
              href={(/^https?:\/\//i.test(work.caseStudy || '') ? work.caseStudy : '') || work.liveUrl || work.externalUrl || work.githubUrl || undefined}
              key={work.title}
              onMouseEnter={() => setHoveredWork(work.title)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className={`group block cursor-pointer relative z-10 py-8 md:py-10 px-4 md:px-6 -mx-4 md:-mx-6 rounded-2xl transition-all duration-500 border-b last:border-b-0 ${hoveredWork && hoveredWork !== work.title ? 'opacity-30' : 'opacity-100'}`}
              style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
            >
              <div className="absolute inset-0 bg-[var(--tm-text)] opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-2xl pointer-events-none" />
              <div className="flex flex-col md:flex-row justify-between md:items-center mb-4 relative z-10">
                <div className="flex items-center gap-4">
                  <h3 className="text-3xl md:text-5xl italic text-[var(--tm-text)] group-hover:translate-x-4 transition-transform duration-500">
                    {work.title}
                  </h3>
                  {work.featured && <Icon icon="solar:star-bold" className="w-4 h-4 text-[var(--tm-text)] opacity-40" />}
                </div>
                <div className="flex flex-col items-start md:items-end mt-3 md:mt-0">
                  <span className="font-sans text-[10px] opacity-40 uppercase tracking-[0.2em]">
                    {work.startDate} {work.endDate ? `— ${work.endDate}` : ''}
                  </span>
                  {work.role && <span className="font-sans text-[10px] opacity-60 uppercase mt-1">{work.role}</span>}
                </div>
              </div>
              
              {work.description && <p className="font-sans text-sm opacity-70 max-w-2xl mt-4 mb-6 leading-relaxed group-hover:translate-x-2 transition-transform">{work.description}</p>}
              
              <div className="flex items-center justify-between mt-2 flex-wrap gap-4">
                <div className="flex items-center gap-4 flex-wrap">
                  <p className="font-sans text-xs uppercase tracking-[0.1em] opacity-60">
                    {work.category}{work.category && work.client ? <> <span className="mx-2 opacity-50">/</span> </> : null}{work.client}
                  </p>
                  
                  {((work.technologies?.length > 0) || (work.tags?.length > 0)) && (
                    <div className="flex gap-2 flex-wrap">
                      {(work.technologies?.length ? work.technologies : work.tags || []).slice(0, 4).map((tech: any) => {
                        const name = typeof tech === 'string' ? tech : tech.name;
                        return (
                          <span key={name} className="px-2 py-0.5 border rounded-full text-[9px] uppercase tracking-wider opacity-60" style={{borderColor:'var(--tm-text)'}}>{name}</span>
                        );
                      })}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-4">
                  {work.githubUrl && (
                    <button
                      type="button"
                      aria-label="GitHub"
                      onClick={(e) => {
                        // Nested inside the row link, so it cannot be an <a> itself.
                        e.preventDefault();
                        e.stopPropagation();
                        if (/^https?:\/\//i.test(work.githubUrl)) window.open(work.githubUrl, '_blank', 'noopener,noreferrer');
                      }}
                      className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-[var(--tm-text)] hover:text-[var(--tm-bg)] transition-colors relative z-20" style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}>
                      <Icon icon="mdi:github" className="w-4 h-4" />
                    </button>
                  )}
                  <div className="w-10 h-10 rounded-full border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:bg-[var(--tm-text)] group-hover:text-[var(--tm-bg)]" style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}>
                    <Icon icon="solar:arrow-right-up-linear" className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </motion.a>
          ))}
        </div>

        {/* Floating Image Card */}
        <motion.div
          className="pointer-events-none fixed top-0 left-0 z-50 w-[300px] h-[400px] overflow-hidden shadow-2xl hidden lg:block bg-[var(--tm-text)]"
          style={{
            x: smoothX,
            y: smoothY,
            translateX: "40px",
            translateY: "40px",
            borderTopRightRadius: "var(--tm-card-tr)",
            borderBottomLeftRadius: "var(--tm-card-bl)",
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ 
            opacity: hoveredWork ? 1 : 0, 
            scale: hoveredWork ? 1 : 0.9,
          }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {projects.map((work: any) => {
            const img = work.thumbnail || work.image || work.images?.[0];
            const hasVideo = work.videoUrl || work.mediaType === 'video';
            if (!img && !hasVideo) return null;
            return (
              <motion.div
                key={`media-${work.title}`}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: hoveredWork === work.title ? 1 : 0 }}
                transition={{ duration: 0.4 }}
              >
                {hasVideo ? (
                  <video 
                    src={work.videoUrl} 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Image
                    src={img}
                    alt={work.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-xl">
                    <Icon icon={hasVideo ? "solar:play-bold" : "solar:eye-linear"} className="w-6 h-6" />
                  </div>
                </div>
              </motion.div>
            );
          })}
          <div className="absolute inset-0 border pointer-events-none" style={{ borderColor: 'rgba(255,255,255,0.1)', borderTopRightRadius: "var(--tm-card-tr)", borderBottomLeftRadius: "var(--tm-card-bl)" }} />
        </motion.div>
      </section>
    );
  };

  const Services = () => {
    if (!services.length) return null;
    return (
      <section id="services" data-section="services" className="space-y-12">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-end w-full border-b pb-4 mb-8"
          style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
        >
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold opacity-60">
            {heading('services', 'Services')}
          </h2>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((svc: any, i: number) => (
            <motion.div
               key={svc.title}
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true, margin: "-50px" }}
               transition={{ duration: 0.6, delay: i * 0.1 }}
               className="border p-8 hover:bg-[var(--tm-text)] hover:text-[var(--tm-bg)] transition-colors duration-500 rounded-tr-[40px] rounded-bl-[12px] group"
               style={{ borderColor: `rgba(0,0,0,0.05)`, backgroundColor: 'rgba(0,0,0,0.01)' }}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  {svc.icon && <SavedMedia value={svc.icon} label={svc.title} size={32} className="opacity-60 group-hover:opacity-100 transition-opacity" />}
                  <h3 className="text-2xl italic">{svc.title}</h3>
                </div>
                {svc.price && <span className="font-sans text-xs opacity-60 uppercase tracking-widest">{svc.price} {svc.priceUnit}</span>}
              </div>
              <p className="font-sans text-sm opacity-70 leading-relaxed mb-8">{svc.description}</p>
              {svc.ctaUrl && (
                <a href={svc.ctaUrl} className="font-sans text-[10px] uppercase tracking-widest flex items-center gap-2 group-hover:opacity-100 opacity-60">
                  Inquire <Icon icon="solar:arrow-right-up-linear" className="w-3 h-3" />
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </section>
    );
  }

  const Publications = () => {
    if (!publications.length) return null;
    return (
      <section id="publications" data-section="publications" className="space-y-12">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-end w-full border-b pb-4 mb-8"
          style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
        >
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold opacity-60">
            {heading('publications', 'Publications')}
          </h2>
        </motion.div>

        <div className="flex flex-col">
          {publications.map((pub: any, i: number) => (
             <motion.a
               href={pub.url || undefined}
               target="_blank"
               key={pub.title}
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true, margin: "-50px" }}
               transition={{ duration: 0.6, delay: i * 0.1 }}
               className="group flex flex-col md:flex-row md:items-center justify-between py-8 border-b last:border-b-0 hover:px-4 transition-all duration-300"
               style={{ borderColor: `rgba(0,0,0,0.05)` }}
             >
                <div className="flex items-center gap-6">
                  {pub.thumbnail && <Image src={pub.thumbnail} alt={pub.title} width={64} height={64} unoptimized className="w-16 h-16 object-cover grayscale group-hover:grayscale-0 transition-all" />}
                  <div>
                    <h3 className="text-xl italic mb-2">{pub.title}</h3>
                    <p className="font-sans text-xs opacity-60 uppercase tracking-widest">
                      {pub.author && `${pub.author} • `}{pub.publisher} — {pub.date}
                    </p>
                  </div>
                </div>
                {pub.description && <p className="font-sans text-sm opacity-50 max-w-sm mt-4 md:mt-0">{pub.description}</p>}
             </motion.a>
          ))}
        </div>
      </section>
    );
  }

  const Themes = () => {
    if (!skills.length && !languages.length) return null;
    return (
      <section id="skills" data-section="skills" className="space-y-12">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-end w-full border-b pb-4 mb-8"
          style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
        >
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold opacity-60">
            {heading('skills', 'Themes & Formats')}
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 pt-4">
          {skills.map((skill: any, i: number) => (
            <motion.div
              key={skill.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="border p-8 hover:bg-[var(--tm-text)] hover:text-[var(--tm-bg)] transition-all duration-500 flex flex-col justify-between aspect-square group"
              style={{ 
                borderColor: `rgba(0,0,0,0.05)`, 
                backgroundColor: 'rgba(0,0,0,0.01)',
                borderTopRightRadius: 'var(--tm-theme-tr)',
                borderBottomLeftRadius: 'var(--tm-theme-bl)'
              }}
            >
              <div className="flex justify-between items-start">
                <span className="font-sans text-[10px] opacity-40 group-hover:opacity-70 uppercase tracking-[0.2em] block transition-opacity">
                  {skill.category || 'Skill'}
                </span>
                {skill.icon ? (
                  <SavedMedia value={skill.icon} label={skill.name} size={24} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                ) : (
                  <Icon icon="solar:code-circle-linear" className="w-6 h-6 opacity-40 group-hover:opacity-100 transition-opacity" />
                )}
              </div>
              <div className="mt-auto">
                {skill.level && <span className="block font-sans text-[9px] uppercase tracking-widest opacity-50 mb-2">{skill.level}</span>}
                <h3 className="text-xl md:text-2xl lg:text-3xl italic leading-tight group-hover:translate-x-1 transition-transform duration-500">
                  {skill.name}
                </h3>
              </div>
            </motion.div>
          ))}
          {languages.map((lang: any, i: number) => (
            <motion.div
              key={lang.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: (skills.length + i) * 0.1 }}
              className="border p-8 transition-all flex flex-col justify-between aspect-square"
              style={{ borderColor: `rgba(0,0,0,0.05)`, borderTopRightRadius: 'var(--tm-theme-tr)', borderBottomLeftRadius: 'var(--tm-theme-bl)' }}
            >
              <div className="flex justify-between items-start">
                <span className="font-sans text-[10px] opacity-40 uppercase tracking-[0.2em]">Language</span>
                <Icon icon="solar:global-linear" className="w-6 h-6 opacity-40 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="mt-auto">
                <span className="block font-sans text-[9px] uppercase tracking-widest opacity-50 mb-2">{lang.level}</span>
                <h3 className="text-xl italic">{lang.name}</h3>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    );
  };

  const Experience = () => {
    if (!experience.length) return null;
    return (
      <section id="experience" data-section="experience" className="space-y-12">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-end w-full border-b pb-4 mb-8"
          style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
        >
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold opacity-60">
            {heading('experience', 'Experience')}
          </h2>
        </motion.div>

        <div className="flex flex-col space-y-12">
          {experience.map((item: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-12 group"
            >
              <div className="md:col-span-3">
                <span className="font-sans text-[10px] opacity-40 uppercase tracking-widest block">
                  {item.period || [item.startDate, item.currentlyWorking ? 'Present' : item.endDate].filter(Boolean).join(' — ')}
                </span>
                <span className="font-sans text-[10px] opacity-30 uppercase tracking-widest block mt-1 md:mt-2">
                  {item.location}
                </span>
                {item.logo && (
                  <Image src={item.logo} alt={item.company} width={64} height={64} unoptimized className="mt-6 w-12 h-12 object-contain grayscale opacity-50" />
                )}
              </div>
              
              <div className="md:col-span-9 border-b pb-12 group-last:border-0 group-last:pb-0" style={{ borderColor: `rgba(0,0,0,0.05)` }}>
                <h3 className="text-2xl italic text-[var(--tm-text)] mb-2">
                  {item.role || item.title}
                </h3>
                <div className="flex items-center gap-3 mb-6">
                  <h4 className="font-sans text-xs uppercase tracking-wider opacity-60">
                    {item.company}
                  </h4>
                  {item.type && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-[var(--tm-text)] opacity-20" />
                      <span className="font-sans text-[10px] uppercase tracking-wider opacity-40">
                        {item.type}
                      </span>
                    </>
                  )}
                </div>
                
                <p className="text-lg leading-relaxed font-sans opacity-80 max-w-2xl mb-6">
                  {item.description}
                </p>
                
                {item.achievements && item.achievements.length > 0 && (
                  <ul className="space-y-2">
                    {item.achievements.map((achievement: any, j: number) => (
                      <li key={j} className="flex items-start gap-3 font-sans text-sm opacity-70">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full border shrink-0" style={{ borderColor: `rgba(0,0,0,0.4)` }} />
                        {typeof achievement === 'string' ? achievement : achievement.text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    );
  };

  const Recognition = () => {
    if (!credentials.length) return null;
    
    return (
      <section id="credentials" data-section="credentials" className="space-y-12">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-end w-full border-b pb-4 mb-8"
          style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
        >
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold opacity-60">
            {heading('credentials', 'Recognition')}
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 pt-4">
          {credentials.map((award: any, i: number) => (
            <motion.a
              href={award.credentialUrl || award.url || undefined}
              target={award.credentialUrl || award.url ? "_blank" : undefined}
              key={award.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="border p-10 hover:bg-[var(--tm-text)] hover:text-[var(--tm-bg)] transition-all duration-500 flex flex-col justify-between min-h-[280px] group relative"
              style={{
                borderColor: `rgba(0,0,0,0.05)`, 
                backgroundColor: 'rgba(0,0,0,0.01)',
                borderTopRightRadius: '60px',
                borderBottomLeftRadius: '20px'
              }}
            >
              {award.logo && <Image src={award.logo} alt={award.title} width={40} height={40} unoptimized className="absolute top-10 right-10 w-8 h-8 object-contain grayscale opacity-30 group-hover:invert transition-all" />}
              <span className="font-sans text-[10px] opacity-40 group-hover:opacity-70 uppercase tracking-widest block mb-4 transition-opacity">
                {award.date || award.issueDate} {award.expiryDate ? `— ${award.expiryDate}` : ''}
              </span>
              <div className="mt-auto">
                <h3 className="text-2xl md:text-3xl italic mb-4 leading-tight group-hover:translate-x-1 transition-transform duration-500">
                  {award.title}
                </h3>
                {award.description && <p className="font-sans text-xs opacity-50 mb-4">{award.description}</p>}
                <div className="w-8 h-px mb-4 transition-colors duration-500 bg-[var(--tm-text)] opacity-20 group-hover:bg-[var(--tm-bg)]" />
                <p className="font-sans text-[10px] uppercase tracking-wider opacity-60 group-hover:opacity-80 transition-opacity">
                  {award.organization || award.issuer}
                </p>
              </div>
            </motion.a>
          ))}
        </div>
      </section>
    );
  };

  const Praise = () => {
    if (!testimonials.length) return null;
    return (
      <section id="testimonials" data-section="testimonials" className="space-y-12">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-end w-full border-b pb-4 mb-8"
          style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
        >
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold opacity-60">
            {heading('testimonials', 'Critical Praise')}
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 pt-4">
          {testimonials.map((testimonial: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col space-y-6 relative group"
            >
              <div className="text-[140px] font-serif leading-none italic absolute -top-16 -left-6 pointer-events-none group-hover:-translate-y-2 transition-transform duration-500" style={{ color: `rgba(0,0,0,0.03)` }}>"</div>
              
              {testimonial.rating && (
                <div className="flex gap-1 mb-2 relative z-10">
                  {Array.from({ length: testimonial.rating }).map((_, j) => (
                    <Icon icon="solar:star-bold" key={j} className="w-4 h-4 text-[var(--tm-text)] opacity-30" />
                  ))}
                </div>
              )}
              
              <p className="text-xl md:text-3xl leading-[1.4] font-serif italic text-[var(--tm-text)] relative z-10 tracking-tight">
                {testimonial.message}
              </p>
              
              <div className="mt-auto pt-8 flex items-center gap-4 relative z-10">
                {testimonial.avatar ? (
                  <Image src={testimonial.avatar} alt={testimonial.name} width={48} height={48} unoptimized className="w-12 h-12 rounded-full object-cover border" style={{ borderColor: `rgba(0,0,0,0.1)` }} />
                ) : (
                  <div className="w-12 h-px bg-[var(--tm-text)] opacity-20" />
                )}
                <div className="flex flex-col">
                  <span className="font-sans text-xs font-bold tracking-widest uppercase">
                    {testimonial.name}
                  </span>
                  <span className="font-sans text-[10px] uppercase tracking-[0.2em] opacity-50 mt-1">
                    {testimonial.role}{testimonial.company ? `, ${testimonial.company}` : ''}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    );
  };

  const Education = () => {
    if (!education.length) return null;
    return (
      <section id="education" data-section="education" className="space-y-12">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-end w-full border-b pb-4 mb-8"
          style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
        >
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold opacity-60">
            {heading('education', 'Education')}
          </h2>
        </motion.div>

        <div className="flex flex-col space-y-12">
          {education.map((item: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-12 group"
            >
              <div className="md:col-span-3">
                <span className="font-sans text-[10px] opacity-40 uppercase tracking-widest block">
                  {item.period || [item.startDate, item.endDate].filter(Boolean).join(' — ')}
                </span>
                <span className="font-sans text-[10px] opacity-30 uppercase tracking-widest block mt-1 md:mt-2">
                  {item.location}
                </span>
                {item.logo && (
                  <Image src={item.logo} alt={item.institution || item.school} width={64} height={64} unoptimized className="mt-6 w-12 h-12 object-contain grayscale opacity-50" />
                )}
              </div>
              
              <div className="md:col-span-9 border-b pb-12 group-last:border-0 group-last:pb-0" style={{ borderColor: `rgba(0,0,0,0.05)` }}>
                <h3 className="text-2xl italic text-[var(--tm-text)] mb-2">
                  {[item.degree, item.field].filter(Boolean).join(' in ')}
                </h3>
                <div className="flex gap-4 items-center mb-6">
                  <h4 className="font-sans text-xs uppercase tracking-wider opacity-60">
                    {item.institution || item.school}
                  </h4>
                  {item.grade && (
                    <span className="font-sans text-[10px] uppercase tracking-wider px-2 py-1 border opacity-50" style={{borderColor: 'var(--tm-text)'}}>
                      {item.grade}
                    </span>
                  )}
                </div>
                <p className="text-lg leading-relaxed font-sans opacity-80 max-w-2xl mb-4">
                  {item.description}
                </p>
                {(() => {
                  const detailsArray = Array.isArray(item.details) ? item.details : (typeof item.details === 'string' ? item.details.split('\n').filter(Boolean) : []);
                  if (!detailsArray.length) return null;
                  return (
                    <ul className="space-y-2 mt-4">
                      {detailsArray.map((detail: string, j: number) => (
                         <li key={j} className="flex items-start gap-3 font-sans text-sm opacity-60">
                           <span className="mt-1.5 w-1.5 h-1.5 rounded-full border shrink-0" style={{ borderColor: `rgba(0,0,0,0.4)` }} />
                           {detail}
                         </li>
                      ))}
                    </ul>
                  );
                })()}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    );
  };

  const About = () => {
    if (!about.description) return null;
    return (
      <section className="space-y-12">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-end w-full border-b pb-4 mb-8"
          style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
        >
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold opacity-60">
            {heading('about', 'About')}
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-24">
          <div className="md:col-span-8 space-y-8">
            {aboutImage && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="w-full aspect-video relative mb-12 rounded-tr-[var(--tm-card-tr)] rounded-bl-[var(--tm-card-bl)] overflow-hidden"
              >
                <Image src={aboutImage} alt="About" fill unoptimized className="object-cover grayscale hover:grayscale-0 transition-all duration-700" />
              </motion.div>
            )}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true, margin: "-100px" }}
              className="text-2xl md:text-4xl leading-snug font-serif italic tracking-tight"
            >
              {about.description}
            </motion.p>
            {highlights.length > 0 && (
              <ul className="mt-12 space-y-4">
                {highlights.map((h: any, i: number) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-4 font-sans text-lg opacity-80"
                  >
                    <span className="w-8 h-px bg-[var(--tm-text)] opacity-20" />
                    {h.icon && <SavedMedia value={h.icon} label={h.text} size={24} className="opacity-60" />}
                    {typeof h === 'string' ? h : h.text}
                  </motion.li>
                ))}
              </ul>
            )}
          </div>
          
          <div className="md:col-span-4 space-y-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true, margin: "-100px" }}
            >
              <span className="block font-sans text-[10px] uppercase tracking-[0.2em] font-bold mb-6 opacity-40">Current Focus</span>
              <p className="text-lg md:text-xl italic leading-relaxed text-[var(--tm-text)]">
                {experience?.find((e: any) => e.currentlyWorking)?.description || about?.summary}
              </p>
            </motion.div>
          </div>
        </div>
      </section>
    );
  };

  const Footer = () => {
    const contactHeading = heading('contact', '');
    const useCustomContact = Boolean(
      portfolio?.sectionTitles?.contact &&
        String(portfolio.sectionTitles.contact).trim()
    );
    return (
    <footer id="contact" data-section="contact" className="pt-24 mt-32 border-t" style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}>
      <div className="flex flex-col items-center text-center pb-32">
        <div className="overflow-hidden mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 100 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true }}
            className="text-[80px] sm:text-[100px] lg:text-[140px] leading-[0.85] font-normal italic -ml-1 md:-ml-2 text-[var(--tm-text)] tracking-tighter"
          >
            {useCustomContact ? (
              contactHeading
            ) : (
              <>
                Let's <br/>
                <span className="not-italic opacity-30">talk.</span>
              </>
            )}
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true }}
            className="font-sans mt-8 text-lg opacity-60 max-w-md mx-auto"
          >
            {profile?.availability}
          </motion.p>
        </div>
        
        {profile?.email && (
          <motion.a
            href={`mailto:${profile.email}`}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="text-2xl md:text-4xl italic hover:opacity-50 transition-opacity border-b pb-2"
            style={{ borderColor: `rgba(0,0,0,var(--tm-border-op))` }}
          >
            {profile.email}
          </motion.a>
        )}

        {contactForm?.isEnabled && contactForm?.fields?.length > 0 && (
          <div className="mt-16 w-full max-w-xl text-left font-sans">
            <ContactFormRenderer portfolioId={portfolio?.id} contactForm={contactForm} />
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-8 py-8 border-t font-sans text-[10px] uppercase tracking-widest opacity-40 font-bold" style={{ borderColor: `rgba(0,0,0,0.05)` }}>
        <div className="flex items-center gap-4">
          <span>{profile?.location}</span>
        </div>
        <div className="flex gap-6 md:gap-8 flex-wrap justify-center items-center">
          {Object.entries(socialLinks || {}).map(([platform, url]) => {
            if (platform === 'customLinks') {
              return (Array.isArray(url) ? url : []).map((link: any) => (
                <a key={link.label} href={link.url} target="_blank" rel="noreferrer" className="hover:text-[var(--tm-text)] transition-colors flex items-center gap-2">
                  {link.icon && <SavedMedia value={link.icon} label={link.label} size={16} className="opacity-70" />}
                  {link.label}
                </a>
              ));
            }
            return typeof url === 'string' && url && platform !== 'email' ? (
              <motion.a 
                whileHover={{ scale: 1.05 }}
                key={platform} 
                href={url as string} 
                target="_blank" 
                rel="noreferrer" 
                className="hover:text-[var(--tm-text)] transition-colors capitalize flex items-center gap-1.5"
              >
                <span className="w-4 h-4 flex items-center justify-center text-inherit [&>svg]:w-full [&>svg]:h-full">{getTemplateIcon(platform)}</span> {platform}
              </motion.a>
            ) : null;
          })}
        </div>
        <div>© {new Date().getFullYear()} {name}</div>
      </div>
    </footer>
  );
  };
  
  const sectionsToRender = getOrderedLiveSections(
    portfolio?.sectionVisibility,
    portfolio?.sectionOrder
  );
  
  const sectionMap: Record<string, React.ReactNode> = {
    'hero': <Hero key="hero" />,
    'about': <React.Fragment key="about"><div id="about" data-section="about"><Manifesto /><About /></div></React.Fragment>,
    'skills': <Themes key="skills" />,
    'projects': <Works key="projects" />,
    'publications': <Publications key="publications" />,
    'services': <Services key="services" />,
    'experience': <Experience key="experience" />,
    'education': <Education key="education" />,
    'credentials': <Recognition key="credentials" />,
    'testimonials': <Praise key="testimonials" />,
    'contact': <Footer key="contact" />
  };

  return (
    <>
      <div 
        className={`min-h-screen relative flex flex-col box-border font-serif ${isDarkMode ? 'dark' : ''} ${previewViewport === 'mobile' ? 'max-w-[400px] mx-auto overflow-x-hidden' : ''}`}
        style={{
          ...cssVars,
          backgroundColor: 'var(--tm-bg)',
          color: 'var(--tm-text)',
          borderWidth: previewViewport === 'mobile' ? '4px' : 'var(--tm-frame-w)',
          borderStyle: 'solid',
          borderColor: 'var(--tm-frame)',
          fontFamily: 'var(--tm-font-serif)',
        }}
      >
        <style>{`
          ::selection {
            background-color: var(--tm-selection-bg);
            color: var(--tm-selection-text);
          }
          .font-sans {
            font-family: var(--tm-font-sans);
          }
          #contact form input, #contact form textarea, #contact form select {
            background-color: transparent !important;
            border-color: color-mix(in srgb, var(--tm-text) 25%, transparent) !important;
            color: var(--tm-text) !important;
          }
          #contact form label, #contact form label span { color: var(--tm-text) !important; }
          #contact form label[class*="border-dashed"] {
            background-color: transparent !important;
            border-color: color-mix(in srgb, var(--tm-text) 25%, transparent) !important;
          }
          #contact form label svg { color: var(--tm-text) !important; }
          #contact form button[type="submit"] {
            background-color: var(--tm-text) !important;
            color: var(--tm-bg) !important;
          }
        `}</style>
        
        <Grain />
        <Navigation />
        
        <main className="max-w-[1024px] mx-auto px-6 md:px-12 pb-12 space-y-32 md:space-y-48 w-full pt-48">
          {sectionsToRender.map((secId: string) => showSection(secId) ? sectionMap[secId] : null)}
        </main>
      </div>
    </>
  );
}

export function getWriterAssets(portfolio: any) {
  return getPortfolioBrandAssets(portfolio);
}

export default WriterTemplateView;

export { TEMPLATE_DEFAULT_CUSTOMIZATION, TEMPLATE_CUSTOMIZATION_FIELDS, TEMPLATE_COLOR_PRESETS } from './manifest';
