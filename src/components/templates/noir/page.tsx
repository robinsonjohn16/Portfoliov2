"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { getTemplateIcon, SOCIAL_ORDER } from "@/lib/template-icons";

/* ─────────────────────── helpers ─────────────────────── */

function initials(name = "") {
  return name.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
}

function formatDate(str?: string) {
  if (!str || typeof str !== "string") return "";
  if (str.toLowerCase() === "present") return "Present";
  const d = new Date(str);
  if (isNaN(d.getTime())) return str;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function normalizeExperience(item: any) {
  return {
    role: item?.role || item?.title || "",
    company: item?.company || "",
    location: item?.location || "",
    description: item?.description || "",
    startDate: item?.startDate || "",
    endDate: item?.endDate || "",
    currentlyWorking: Boolean(item?.currentlyWorking),
    period: item?.period || "",
    achievements: Array.isArray(item?.achievements) ? item.achievements : [],
    type: item?.type || "",
  };
}

function normalizeEducation(item: any) {
  return {
    degree: item?.degree || "",
    field: item?.field || "",
    institution: item?.institution || item?.school || "",
    startDate: item?.startDate || "",
    endDate: item?.endDate || "",
    period: item?.period || "",
    description: item?.description || item?.details || "",
    grade: item?.grade || "",
  };
}

function normalizeProject(item: any) {
  return {
    title: item?.title || "",
    description: item?.description || "",
    image: item?.image || item?.thumbnail || "",
    liveUrl: item?.liveUrl || item?.link || item?.url || "",
    githubUrl: item?.githubUrl || "",
    featured: Boolean(item?.featured),
    technologies: Array.isArray(item?.technologies) ? item.technologies : [],
  };
}

/* ─────────────────────── defaults ─────────────────────── */

const DEFAULT_CUSTOMIZATION = {
  primaryColor:    "#C9A84C",
  secondaryColor:  "#8B7FFF",
  backgroundColor: "#0C0C0C",
  textColor:       "#F0EBE1",
  textMutedColor:  "#706860",
  fontFamily:      "Cormorant Garamond",
  logoUrl:         "",
  faviconUrl:      "",
};

/* ─────────────────────── nav ─────────────────────── */

function NoirNav({ navLinks, name, logoUrl, email }: {
  navLinks: { id: string; label: string }[];
  name?: string; logoUrl?: string; email?: string;
}) {
  const [scrolled, setScrolled]     = useState(false);
  const [activeId, setActiveId]     = useState("hero");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = document.querySelectorAll("[data-nr-section]");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActiveId((e.target as HTMLElement).dataset.nrSection || "hero"); }),
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
    return () => { window.removeEventListener("scroll", onScroll); obs.disconnect(); };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <>
      <header className={`nr-nav${scrolled ? " nr-nav--scrolled" : ""}`}>
        <div className="nr-nav-inner">
          <a href="#hero" className="nr-brand" onClick={() => setMobileOpen(false)}>
            {logoUrl
              ? <img src={logoUrl} alt={name || ""} className="nr-brand-logo" />
              : <span className="nr-brand-mark" aria-hidden />}
            <span className="nr-brand-name">{name || "Portfolio"}</span>
          </a>

          <nav className="nr-nav-links" aria-label="Primary">
            {navLinks.map((n) => (
              <a key={n.id} href={`#${n.id}`} className={`nr-nav-link${activeId === n.id ? " nr-active" : ""}`}>
                {n.label}
              </a>
            ))}
          </nav>

          <div className="nr-nav-right">
            {email && (
              <a href={`mailto:${email}`} className="nr-nav-cta">
                Hire me
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="13" height="13"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
              </a>
            )}
            <button className={`nr-burger${mobileOpen ? " nr-burger--open" : ""}`} onClick={() => setMobileOpen(v => !v)} aria-label="Menu">
              <span/><span/><span/>
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <>
          <div className="nr-mobile-backdrop" onClick={() => setMobileOpen(false)} />
          <aside className="nr-mobile-panel">
            <button className="nr-mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" width="20" height="20"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
            <nav className="nr-mobile-links">
              {navLinks.map((n, i) => (
                <a key={n.id} href={`#${n.id}`} className={`nr-mobile-link${activeId === n.id ? " nr-active" : ""}`} onClick={() => setMobileOpen(false)}>
                  <span className="nr-mobile-num">{String(i + 1).padStart(2, "0")}</span>
                  {n.label}
                </a>
              ))}
            </nav>
            {email && (
              <a href={`mailto:${email}`} className="nr-mobile-cta" onClick={() => setMobileOpen(false)}>
                Get in touch →
              </a>
            )}
          </aside>
        </>
      )}
    </>
  );
}

/* ════════════════════ MAIN COMPONENT ════════════════════ */

export default function NoirTemplate({
  portfolio,
  customization = {},
  isDarkMode = false,
  previewViewport = null,
}: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | null;
}) {
  const {
    profile      = {},
    about        = {},
    skills       = [],
    experience   = [],
    education    = [],
    projects     = [],
    certifications = [],
    achievements = [],
    testimonials = [],
    socialLinks  = {},
  } = portfolio || {};

  const c = { ...DEFAULT_CUSTOMIZATION, ...customization };

  const vars = `
    :root {
      --nr-accent:   ${c.primaryColor};
      --nr-accent2:  ${c.secondaryColor};
      --nr-bg:       ${c.backgroundColor};
      --nr-ink:      ${c.textColor};
      --nr-soft:     ${c.textMutedColor};
      --nr-surface:  color-mix(in oklab, ${c.textColor} 5%, ${c.backgroundColor});
      --nr-border:   color-mix(in oklab, ${c.textColor} 9%, transparent);
      --nr-serif:    '${c.fontFamily || "Cormorant Garamond"}', 'Playfair Display', Georgia, serif;
      --nr-sans:     'DM Sans', 'Inter', system-ui, sans-serif;
      --nr-mono:     'Space Mono', 'JetBrains Mono', monospace;
    }
  `;

  const nx = normalizeExperience;
  const ne = normalizeEducation;
  const np = normalizeProject;

  const xp  = experience.map(nx);
  const edu = education.map(ne);
  const prj = projects.map(np);

  const hasSocial   = SOCIAL_ORDER.some((k) => Boolean((socialLinks as any)[k]));
  const hasCustom   = Array.isArray(socialLinks?.customLinks) && socialLinks.customLinks.length > 0;
  const hasAwards   = certifications.length > 0 || achievements.length > 0;
  const hasTesti    = Array.isArray(testimonials) && testimonials.length > 0;

  const heroStats = [
    about.yearsOfExperience ? { num: `${about.yearsOfExperience}+`, label: "Years" }  : null,
    prj.length              ? { num: `${prj.length}+`,             label: "Projects" } : null,
    xp.length               ? { num: `${xp.length}`,               label: "Roles" }    : null,
  ].filter(Boolean) as { num: string; label: string }[];

  const navLinks = [
    ...(about.summary || about.bio ? [{ id: "about", label: "About" }] : []),
    ...(skills.length              ? [{ id: "skills", label: "Skills" }] : []),
    ...(prj.length                 ? [{ id: "work", label: "Work" }] : []),
    ...(xp.length                  ? [{ id: "experience", label: "Experience" }] : []),
    ...(edu.length || hasAwards    ? [{ id: "education", label: "Education" }] : []),
    ...(hasTesti                   ? [{ id: "testimonials", label: "Voices" }] : []),
    { id: "contact", label: "Contact" },
  ];

  const previewCls = previewViewport === "mobile" ? " nr-mobile" : previewViewport === "tablet" ? " nr-tablet" : "";

  // Group skills by category
  const skillGroups: Record<string, typeof skills> = skills.reduce((acc: any, s: any) => {
    const cat = (s?.category || "Core Skills").trim() || "Core Skills";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(s);
    return acc;
  }, {});

  const [firstName, ...rest] = (profile.name || "Your Name").split(" ");
  const lastName = rest.join(" ");

  return (
    <div className={`nr-root${previewCls}`}>
      <style>{NOIR_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: vars }} />

      <NoirNav
        navLinks={navLinks}
        name={firstName || profile.name}
        logoUrl={c.logoUrl}
        email={profile.email}
      />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="nr-hero" id="hero" data-nr-section="hero">
        <div className="nr-hero-inner">

          {/* Top row: availability + location */}
          <div className="nr-hero-top">
            <span className="nr-avail">
              <span className="nr-avail-dot" />
              {profile.availability || "Available for work"}
            </span>
            {profile.location && (
              <span className="nr-hero-loc">{profile.location}</span>
            )}
          </div>

          {/* Name + photo grid */}
          <div className="nr-hero-grid">
            <div className="nr-hero-name-col">
              <div className="nr-hero-eyebrow">
                <span className="nr-mono nr-muted">01 — Identity</span>
              </div>
              <h1 className="nr-hero-name">
                <span className="nr-fn">{firstName || "Your"}</span>
                {lastName && <span className="nr-ln">{lastName}</span>}
              </h1>
              <div className="nr-hero-rule" />
              <p className="nr-hero-role">{profile.headline || "Creative Professional"}</p>
              <p className="nr-hero-sub">
                {profile.tagline || about.summary || about.bio || "Crafting thoughtful digital experiences at the intersection of design and technology."}
              </p>
              <div className="nr-hero-actions">
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className="nr-btn nr-btn-primary">
                    Get in touch
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="15" height="15"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
                  </a>
                )}
                {prj.length > 0 && (
                  <a href="#work" className="nr-btn nr-btn-ghost">See my work</a>
                )}
              </div>
              {hasSocial && (
                <div className="nr-hero-socials">
                  {SOCIAL_ORDER.map((k) => (socialLinks as any)[k] ? (
                    <a key={k} href={(socialLinks as any)[k]} target="_blank" rel="noopener noreferrer" className="nr-social" aria-label={k}>
                      {getTemplateIcon(k, { size: 16 })}
                    </a>
                  ) : null)}
                </div>
              )}
            </div>

            <div className="nr-hero-photo-col">
              <div className="nr-photo-frame">
                <div className="nr-photo-corner nr-photo-corner-tl" />
                <div className="nr-photo-corner nr-photo-corner-br" />
                <div className="nr-photo-inner">
                  {profile.avatar ? (
                    <Image src={profile.avatar} alt={profile.name || "Profile"} fill className="nr-photo-img" unoptimized />
                  ) : (
                    <div className="nr-photo-fallback">
                      <span>{initials(profile.name || "YN")}</span>
                    </div>
                  )}
                </div>
                {/* Floating label */}
                <div className="nr-photo-tag">
                  <span className="nr-mono">{profile.headline?.split(" ").slice(0, 2).join(" ") || "Creative"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats bar */}
          {heroStats.length > 0 && (
            <div className="nr-stats">
              {heroStats.map((s, i) => (
                <div key={i} className="nr-stat">
                  <span className="nr-stat-num">{s.num}</span>
                  <span className="nr-stat-label nr-mono">{s.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Marquee ticker */}
        <div className="nr-ticker" aria-hidden>
          <div className="nr-ticker-track">
            {Array.from({ length: 3 }).map((_, m) => (
              <span key={m} className="nr-ticker-group">
                {["Design", "·", "Engineering", "·", "Strategy", "·", "Branding", "·", "UX", "·", "Motion", "·"].map((w, i) => (
                  <span key={i} className={w === "·" ? "nr-ticker-dot" : ""}>{w}</span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ────────────────────────────────────────────── */}
      {(about.summary || about.bio || about.description) && (
        <section className="nr-section" id="about" data-nr-section="about">
          <div className="nr-shell">
            <div className="nr-section-label">
              <span className="nr-mono nr-muted">02 — About</span>
            </div>
            <div className="nr-about-grid">
              <div className="nr-about-left">
                <h2 className="nr-display">
                  {about.summary || about.bio || "Who I am"}
                </h2>
              </div>
              <div className="nr-about-right">
                {about.description && (
                  <p className="nr-body-lg">{about.description}</p>
                )}
                {Array.isArray(about.highlights) && about.highlights.filter(Boolean).length > 0 && (
                  <ul className="nr-highlights">
                    {about.highlights.filter(Boolean).map((h: string, i: number) => (
                      <li key={i} className="nr-highlight">
                        <span className="nr-hl-mark">✦</span>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
                {about.yearsOfExperience && (
                  <div className="nr-exp-badge">
                    <span className="nr-exp-num">{about.yearsOfExperience}+</span>
                    <span className="nr-mono nr-muted">years of experience</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── SKILLS ───────────────────────────────────────────── */}
      {skills.length > 0 && (
        <section className="nr-section" id="skills" data-nr-section="skills">
          <div className="nr-shell">
            <div className="nr-section-label">
              <span className="nr-mono nr-muted">03 — Skills</span>
              <h2 className="nr-section-title">What I do</h2>
            </div>
            <div className="nr-bento">
              {Object.entries(skillGroups).map(([cat, items]: [string, any[]], ci) => (
                <div key={cat} className={`nr-bento-card${ci === 0 ? " nr-bento-featured" : ""}`}>
                  <h3 className="nr-bento-cat nr-mono">{cat}</h3>
                  <div className="nr-bento-skills">
                    {items.map((s: any, i: number) => (
                      <span key={i} className="nr-skill-chip">
                        {s.name}
                        {s.level && <span className="nr-skill-level nr-mono">{s.level[0]}</span>}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── PROJECTS ─────────────────────────────────────────── */}
      {prj.length > 0 && (
        <section className="nr-section" id="work" data-nr-section="work">
          <div className="nr-shell">
            <div className="nr-section-label">
              <span className="nr-mono nr-muted">04 — Selected Work</span>
              <h2 className="nr-section-title">Things I've built</h2>
            </div>

            <div className="nr-projects">
              {prj.map((p, i) => (
                <article key={i} className={`nr-project${p.featured ? " nr-project-featured" : ""}`}>
                  <div className="nr-project-num nr-mono">{String(i + 1).padStart(2, "0")}</div>

                  <div className="nr-project-media">
                    {p.image ? (
                      <Image src={p.image} alt={p.title || "Project"} fill className="nr-project-img" unoptimized />
                    ) : (
                      <div className="nr-project-placeholder">
                        <span className="nr-display">{initials(p.title) || "PR"}</span>
                      </div>
                    )}
                    <div className="nr-project-hover-links">
                      {p.liveUrl && (
                        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="nr-project-link">
                          Live
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" width="12" height="12"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                        </a>
                      )}
                      {p.githubUrl && (
                        <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="nr-project-link">
                          Code
                          {getTemplateIcon("github", { size: 14 })}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="nr-project-body">
                    <div className="nr-project-header">
                      <h3 className="nr-project-title">{p.title || "Untitled"}</h3>
                      {p.featured && <span className="nr-project-badge nr-mono">Featured</span>}
                    </div>
                    {p.description && <p className="nr-project-desc">{p.description}</p>}
                    {p.technologies.length > 0 && (
                      <div className="nr-project-stack">
                        {p.technologies.map((t: string, j: number) => (
                          <span key={j} className="nr-stack-tag nr-mono">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── EXPERIENCE ───────────────────────────────────────── */}
      {xp.length > 0 && (
        <section className="nr-section" id="experience" data-nr-section="experience">
          <div className="nr-shell">
            <div className="nr-section-label">
              <span className="nr-mono nr-muted">05 — Experience</span>
              <h2 className="nr-section-title">Where I've worked</h2>
            </div>

            <div className="nr-timeline">
              {xp.map((job, i) => {
                const period = job.period || `${formatDate(job.startDate)} — ${job.currentlyWorking ? "Present" : formatDate(job.endDate)}`;
                return (
                  <div key={i} className="nr-tl-row">
                    <div className="nr-tl-left">
                      <span className="nr-tl-num nr-mono">{String(i + 1).padStart(2, "0")}</span>
                      <span className="nr-tl-period nr-mono nr-muted">{period}</span>
                    </div>
                    <div className="nr-tl-divider" />
                    <div className="nr-tl-right">
                      <div className="nr-tl-header">
                        <h3 className="nr-tl-role">{job.role}</h3>
                        <span className="nr-tl-company">{job.company}{job.location ? ` · ${job.location}` : ""}{job.type ? ` · ${job.type}` : ""}</span>
                      </div>
                      {job.description && <p className="nr-tl-desc">{job.description}</p>}
                      {job.achievements.length > 0 && (
                        <ul className="nr-tl-ach">
                          {job.achievements.filter(Boolean).map((a: string, ai: number) => (
                            <li key={ai}>{a}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── EDUCATION + AWARDS ──────────────────────────────── */}
      {(edu.length > 0 || hasAwards) && (
        <section className="nr-section" id="education" data-nr-section="education">
          <div className="nr-shell">
            <div className="nr-section-label">
              <span className="nr-mono nr-muted">06 — Background</span>
              <h2 className="nr-section-title">Education & recognition</h2>
            </div>

            <div className="nr-edu-grid">
              {edu.length > 0 && (
                <div className="nr-edu-col">
                  <p className="nr-col-head nr-mono">Education</p>
                  {edu.map((e, i) => (
                    <div key={i} className="nr-edu-item">
                      <span className="nr-edu-date nr-mono nr-muted">
                        {e.period || `${formatDate(e.startDate)} — ${formatDate(e.endDate)}`}
                      </span>
                      <h4 className="nr-edu-degree">{e.degree}{e.field ? ` in ${e.field}` : ""}</h4>
                      <p className="nr-edu-school">{e.institution}</p>
                      {e.grade && <p className="nr-edu-grade nr-mono">{e.grade}</p>}
                      {e.description && <p className="nr-edu-desc">{e.description}</p>}
                    </div>
                  ))}
                </div>
              )}

              {hasAwards && (
                <div className="nr-edu-col">
                  <p className="nr-col-head nr-mono">Awards & Certs</p>
                  {certifications.map((cert: any, i: number) => (
                    <div key={`c-${i}`} className="nr-award">
                      <span className="nr-award-mark">★</span>
                      <div>
                        <h4 className="nr-award-title">{cert.title}</h4>
                        {cert.issuer && <p className="nr-award-issuer">{cert.issuer}</p>}
                      </div>
                    </div>
                  ))}
                  {achievements.map((ach: any, i: number) => (
                    <div key={`a-${i}`} className="nr-award">
                      <span className="nr-award-mark">✦</span>
                      <div>
                        <h4 className="nr-award-title">{ach.title}</h4>
                        {ach.organization && <p className="nr-award-issuer">{ach.organization}</p>}
                        {ach.description && <p className="nr-award-desc">{ach.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── TESTIMONIALS ─────────────────────────────────────── */}
      {hasTesti && (
        <section className="nr-section" id="testimonials" data-nr-section="testimonials">
          <div className="nr-shell">
            <div className="nr-section-label">
              <span className="nr-mono nr-muted">07 — Voices</span>
              <h2 className="nr-section-title">Kind words</h2>
            </div>
            <div className="nr-testimonials">
              {testimonials.map((t: any, i: number) => (
                <blockquote key={i} className="nr-testimonial">
                  <p className="nr-testi-quote">"{t.message}"</p>
                  <footer className="nr-testi-foot">
                    {t.avatar ? (
                      <Image src={t.avatar} alt={t.name || ""} width={40} height={40} className="nr-testi-avatar" unoptimized />
                    ) : (
                      <div className="nr-testi-avatar nr-testi-avatar-fallback">{initials(t.name || "U")}</div>
                    )}
                    <div>
                      <cite className="nr-testi-name">{t.name}</cite>
                      {(t.role || t.company) && (
                        <p className="nr-testi-role nr-mono nr-muted">
                          {t.role}{t.role && t.company ? ", " : ""}{t.company}
                        </p>
                      )}
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ──────────────────────────────────────────── */}
      <section className="nr-contact" id="contact" data-nr-section="contact">
        <div className="nr-shell">
          <p className="nr-mono nr-muted nr-contact-eyebrow">
            {hasTesti ? "08" : edu.length > 0 ? "07" : "06"} — Let's talk
          </p>
          <h2 className="nr-contact-heading">
            Have a project<br />in mind?
          </h2>
          <div className="nr-contact-rule" />
          {profile.email && (
            <a href={`mailto:${profile.email}`} className="nr-contact-email">
              {profile.email}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" width="28" height="28"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
            </a>
          )}
          {(hasSocial || hasCustom) && (
            <div className="nr-contact-socials">
              {SOCIAL_ORDER.map((k) => (socialLinks as any)[k] ? (
                <a key={k} href={(socialLinks as any)[k]} target="_blank" rel="noopener noreferrer" className="nr-contact-social">
                  {getTemplateIcon(k, { size: 16 })}
                  <span className="nr-mono">{k}</span>
                </a>
              ) : null)}
              {hasCustom && socialLinks.customLinks.map((link: any, idx: number) =>
                link?.url ? (
                  <a key={`cl-${idx}`} href={link.url} target="_blank" rel="noopener noreferrer" className="nr-contact-social">
                    <span className="nr-mono">{link.label || "link"}</span>
                  </a>
                ) : null
              )}
            </div>
          )}
        </div>
      </section>

      <footer className="nr-footer">
        <div className="nr-shell nr-footer-row">
          <p className="nr-mono nr-muted">© {new Date().getFullYear()} {profile.name || "Portfolio"}</p>
          <p className="nr-mono nr-muted">Noir — Portfolify</p>
        </div>
      </footer>
    </div>
  );
}

/* ═══════════════════════ SCOPED CSS ═══════════════════════ */

const NOIR_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&family=Space+Mono:wght@400;700&display=swap');

  /* ── Reset & base ── */
  .nr-root {
    font-family: var(--nr-sans);
    font-size: 16px;
    color: var(--nr-ink);
    background: var(--nr-bg);
    line-height: 1.6;
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }
  .nr-root *, .nr-root *::before, .nr-root *::after { box-sizing: border-box; }
  .nr-root h1, .nr-root h2, .nr-root h3, .nr-root h4 { font-family: var(--nr-serif); margin: 0; line-height: 1.1; font-weight: 600; }
  .nr-root p { margin: 0; }
  .nr-root a { color: inherit; text-decoration: none; }
  .nr-root ul { margin: 0; padding: 0; list-style: none; }
  .nr-mono { font-family: var(--nr-mono); letter-spacing: 0.03em; }
  .nr-muted { color: var(--nr-soft); }

  .nr-shell { width: min(1160px, 92vw); margin: 0 auto; }

  /* ── Nav ── */
  .nr-nav {
    position: sticky; top: 0; z-index: 100;
    border-bottom: 1px solid transparent;
    transition: background .35s, border-color .35s, backdrop-filter .35s;
  }
  .nr-nav--scrolled {
    background: color-mix(in oklab, var(--nr-bg) 82%, transparent);
    backdrop-filter: saturate(160%) blur(18px);
    -webkit-backdrop-filter: saturate(160%) blur(18px);
    border-bottom-color: var(--nr-border);
  }
  .nr-nav-inner {
    width: min(1160px, 92vw); margin: 0 auto;
    height: 68px;
    display: flex; align-items: center; justify-content: space-between; gap: 2rem;
  }
  .nr-brand {
    display: inline-flex; align-items: center; gap: .6rem;
    font-family: var(--nr-serif); font-size: 1.1rem; font-weight: 700;
    color: var(--nr-ink);
  }
  .nr-brand-logo { width: 32px; height: 32px; border-radius: 8px; object-fit: cover; }
  .nr-brand-mark {
    width: 28px; height: 28px; border-radius: 6px;
    background: var(--nr-accent);
    display: inline-block;
  }
  .nr-brand-name { letter-spacing: -0.01em; }
  .nr-nav-links { display: flex; gap: 2rem; }
  .nr-nav-link {
    font-size: .875rem; font-weight: 500;
    color: var(--nr-soft);
    transition: color .2s;
    position: relative; padding-bottom: 2px;
  }
  .nr-nav-link::after {
    content: ""; position: absolute; left: 0; bottom: -2px;
    width: 0; height: 1px; background: var(--nr-accent);
    transition: width .25s ease;
  }
  .nr-nav-link:hover, .nr-nav-link.nr-active { color: var(--nr-ink); }
  .nr-nav-link.nr-active::after, .nr-nav-link:hover::after { width: 100%; }
  .nr-nav-right { display: flex; align-items: center; gap: .75rem; }
  .nr-nav-cta {
    display: inline-flex; align-items: center; gap: .45rem;
    padding: .55rem 1.2rem; border-radius: 4px;
    border: 1px solid var(--nr-accent);
    color: var(--nr-accent);
    font-size: .85rem; font-weight: 600;
    transition: background .2s, color .2s;
    font-family: var(--nr-mono);
    letter-spacing: 0.02em;
  }
  .nr-nav-cta:hover { background: var(--nr-accent); color: var(--nr-bg); }
  .nr-burger {
    display: none; align-items: center; justify-content: center;
    width: 38px; height: 38px; cursor: pointer;
    background: transparent;
    border: 1px solid var(--nr-border); border-radius: 6px;
    position: relative; flex-shrink: 0;
  }
  .nr-burger span {
    position: absolute; left: 8px; width: 20px; height: 1.5px;
    background: var(--nr-ink); border-radius: 2px; transition: .3s ease;
  }
  .nr-burger span:nth-child(1) { top: 12px; }
  .nr-burger span:nth-child(2) { top: 18px; }
  .nr-burger span:nth-child(3) { top: 24px; }
  .nr-burger--open span:nth-child(1) { transform: translateY(6px) rotate(45deg); }
  .nr-burger--open span:nth-child(2) { opacity: 0; }
  .nr-burger--open span:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }

  /* ── Mobile panel ── */
  .nr-mobile-backdrop {
    position: fixed; inset: 0; background: rgba(0,0,0,.6);
    z-index: 98; backdrop-filter: blur(3px);
  }
  .nr-mobile-panel {
    position: fixed; top: 0; right: 0; bottom: 0;
    width: min(300px, 85vw); background: color-mix(in oklab, var(--nr-bg) 98%, var(--nr-ink));
    z-index: 99; display: flex; flex-direction: column;
    padding: 1.5rem 1.75rem 2rem;
    border-left: 1px solid var(--nr-border);
    animation: nr-slide .28s cubic-bezier(.4,0,.2,1);
  }
  @keyframes nr-slide { from { transform: translateX(100%); } to { transform: translateX(0); } }
  .nr-mobile-close {
    align-self: flex-end; width: 36px; height: 36px;
    display: flex; align-items: center; justify-content: center;
    border: 1px solid var(--nr-border); border-radius: 6px;
    cursor: pointer; background: transparent; color: var(--nr-ink);
    margin-bottom: 2rem;
  }
  .nr-mobile-links { display: flex; flex-direction: column; gap: .15rem; flex: 1; }
  .nr-mobile-link {
    display: flex; align-items: center; gap: 1rem;
    padding: .9rem .75rem; border-radius: 6px;
    font-size: 1rem; font-weight: 500; color: var(--nr-soft);
    transition: background .2s, color .2s;
  }
  .nr-mobile-link:hover, .nr-mobile-link.nr-active { color: var(--nr-ink); background: var(--nr-surface); }
  .nr-mobile-num { font-family: var(--nr-mono); font-size: .7rem; color: var(--nr-accent); opacity: .8; }
  .nr-mobile-cta {
    display: block; margin-top: 1.5rem; padding: .9rem 1.25rem;
    border: 1px solid var(--nr-accent); border-radius: 4px;
    font-family: var(--nr-mono); font-size: .9rem;
    color: var(--nr-accent); text-align: center;
    transition: background .2s, color .2s;
  }
  .nr-mobile-cta:hover { background: var(--nr-accent); color: var(--nr-bg); }

  /* ── Hero ── */
  .nr-hero { padding-top: 1rem; overflow: hidden; }
  .nr-hero-inner { width: min(1160px, 92vw); margin: 0 auto; }

  .nr-hero-top {
    display: flex; align-items: center; justify-content: space-between;
    padding: 2rem 0 1.5rem;
    border-bottom: 1px solid var(--nr-border);
    margin-bottom: 3.5rem;
  }
  .nr-avail {
    display: inline-flex; align-items: center; gap: .6rem;
    font-size: .82rem; font-family: var(--nr-mono);
    color: var(--nr-soft);
  }
  .nr-avail-dot {
    width: 8px; height: 8px; border-radius: 50%; background: #22c55e;
    box-shadow: 0 0 0 3px color-mix(in oklab, #22c55e 20%, transparent);
    animation: nr-pulse 2.5s ease-in-out infinite;
  }
  @keyframes nr-pulse {
    0%, 100% { box-shadow: 0 0 0 3px color-mix(in oklab, #22c55e 20%, transparent); }
    50% { box-shadow: 0 0 0 7px color-mix(in oklab, #22c55e 5%, transparent); }
  }
  .nr-hero-loc { font-size: .82rem; font-family: var(--nr-mono); color: var(--nr-soft); }

  .nr-hero-grid {
    display: grid; grid-template-columns: 1.15fr .85fr;
    gap: 5rem; align-items: center;
  }
  .nr-hero-name-col { display: flex; flex-direction: column; }
  .nr-hero-eyebrow { margin-bottom: 1rem; }
  .nr-hero-name {
    font-family: var(--nr-serif);
    font-size: clamp(5rem, 10vw, 9.5rem);
    font-weight: 700;
    line-height: .92;
    letter-spacing: -0.03em;
    margin-bottom: 1.25rem;
  }
  .nr-fn { display: block; color: var(--nr-ink); }
  .nr-ln {
    display: block;
    -webkit-text-stroke: 1.5px var(--nr-accent);
    color: transparent;
  }
  .nr-hero-rule {
    width: 4rem; height: 2px;
    background: var(--nr-accent);
    margin: 1.5rem 0;
  }
  .nr-hero-role {
    font-size: 1.2rem; font-weight: 500;
    color: var(--nr-soft); margin-bottom: .75rem;
  }
  .nr-hero-sub {
    font-size: 1rem; line-height: 1.7; color: var(--nr-soft);
    max-width: 480px; margin-bottom: 2.25rem;
  }
  .nr-hero-actions { display: flex; flex-wrap: wrap; gap: .75rem; margin-bottom: 2rem; }
  .nr-btn {
    display: inline-flex; align-items: center; gap: .5rem;
    padding: .75rem 1.4rem; border-radius: 4px;
    font-size: .9rem; font-weight: 600;
    transition: all .22s ease;
    font-family: var(--nr-mono); letter-spacing: 0.02em;
  }
  .nr-btn-primary {
    background: var(--nr-accent); color: var(--nr-bg);
  }
  .nr-btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px -12px color-mix(in oklab, var(--nr-accent) 60%, transparent);
  }
  .nr-btn-ghost {
    border: 1px solid var(--nr-border); color: var(--nr-ink);
    background: transparent;
  }
  .nr-btn-ghost:hover { border-color: var(--nr-ink); background: var(--nr-surface); }
  .nr-hero-socials { display: flex; gap: .5rem; }
  .nr-social {
    width: 38px; height: 38px;
    display: inline-flex; align-items: center; justify-content: center;
    border: 1px solid var(--nr-border); border-radius: 4px;
    color: var(--nr-soft);
    transition: border-color .2s, color .2s, background .2s;
  }
  .nr-social:hover { color: var(--nr-accent); border-color: var(--nr-accent); }

  /* Photo frame */
  .nr-hero-photo-col { display: flex; justify-content: center; }
  .nr-photo-frame {
    position: relative;
    width: min(380px, 100%);
    aspect-ratio: 3/4;
  }
  .nr-photo-corner {
    position: absolute; width: 20px; height: 20px; z-index: 2;
  }
  .nr-photo-corner-tl { top: -8px; left: -8px; border-top: 2px solid var(--nr-accent); border-left: 2px solid var(--nr-accent); }
  .nr-photo-corner-br { bottom: -8px; right: -8px; border-bottom: 2px solid var(--nr-accent); border-right: 2px solid var(--nr-accent); }
  .nr-photo-inner {
    position: relative; width: 100%; height: 100%;
    overflow: hidden; border-radius: 2px;
    background: var(--nr-surface);
    border: 1px solid var(--nr-border);
  }
  .nr-photo-img { object-fit: cover; object-position: top center; }
  .nr-photo-fallback {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    background: color-mix(in oklab, var(--nr-accent) 12%, var(--nr-bg));
  }
  .nr-photo-fallback span {
    font-family: var(--nr-serif); font-size: 6rem; font-weight: 700;
    color: var(--nr-accent); opacity: .4;
  }
  .nr-photo-tag {
    position: absolute; bottom: -1rem; left: 1.5rem;
    padding: .5rem 1rem;
    background: var(--nr-bg);
    border: 1px solid var(--nr-border);
    border-radius: 3px;
    font-size: .78rem; font-weight: 600;
    color: var(--nr-soft);
    z-index: 3;
  }

  /* Hero stats */
  .nr-stats {
    display: flex; gap: 0;
    border-top: 1px solid var(--nr-border);
    margin-top: 3.5rem;
  }
  .nr-stat {
    flex: 1; padding: 1.5rem 0;
    border-right: 1px solid var(--nr-border);
    display: flex; flex-direction: column; gap: .25rem;
  }
  .nr-stat:last-child { border-right: 0; }
  .nr-stat-num {
    font-family: var(--nr-serif);
    font-size: 2.25rem; font-weight: 700;
    color: var(--nr-accent); line-height: 1;
  }
  .nr-stat-label { font-size: .72rem; color: var(--nr-soft); text-transform: uppercase; letter-spacing: .1em; }

  /* Ticker */
  .nr-ticker {
    overflow: hidden;
    border-top: 1px solid var(--nr-border);
    padding: 1rem 0;
    margin-top: 0;
    background: var(--nr-surface);
  }
  .nr-ticker-track {
    display: flex; gap: 3rem;
    animation: nr-ticker 28s linear infinite;
    width: max-content;
  }
  .nr-ticker-group { display: flex; gap: 3rem; align-items: center; }
  .nr-ticker-group span {
    font-family: var(--nr-serif); font-size: 1rem; font-weight: 500;
    color: var(--nr-soft); white-space: nowrap;
    letter-spacing: .05em;
  }
  .nr-ticker-dot { color: var(--nr-accent) !important; font-size: .6rem !important; }
  @keyframes nr-ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }

  /* ── Sections ── */
  .nr-section { padding: 6rem 0; border-top: 1px solid var(--nr-border); }
  .nr-section-label { margin-bottom: 3rem; }
  .nr-section-label .nr-mono { font-size: .78rem; text-transform: uppercase; letter-spacing: .12em; margin-bottom: .75rem; display: block; }
  .nr-section-title {
    font-size: clamp(2rem, 4vw, 3.25rem);
    font-weight: 700; color: var(--nr-ink);
    letter-spacing: -0.02em;
  }

  /* ── About ── */
  .nr-about-grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: 5rem; align-items: start; }
  .nr-display {
    font-family: var(--nr-serif);
    font-size: clamp(1.6rem, 2.8vw, 2.4rem);
    font-weight: 600;
    line-height: 1.3;
    color: var(--nr-ink);
    font-style: italic;
  }
  .nr-body-lg { font-size: 1.05rem; line-height: 1.75; color: var(--nr-soft); margin-bottom: 1.75rem; }
  .nr-highlights { display: flex; flex-direction: column; gap: .7rem; margin-bottom: 1.75rem; }
  .nr-highlight {
    display: flex; align-items: flex-start; gap: .75rem;
    font-size: .95rem; color: var(--nr-ink);
    padding: .65rem .85rem;
    border-left: 2px solid var(--nr-accent);
    background: var(--nr-surface);
  }
  .nr-hl-mark { color: var(--nr-accent); flex-shrink: 0; }
  .nr-exp-badge {
    display: inline-flex; align-items: baseline; gap: .5rem;
    padding: .75rem 1.25rem;
    border: 1px solid var(--nr-border); border-radius: 3px;
  }
  .nr-exp-num { font-family: var(--nr-serif); font-size: 2rem; font-weight: 700; color: var(--nr-accent); line-height: 1; }

  /* ── Skills bento ── */
  .nr-bento { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: var(--nr-border); border: 1px solid var(--nr-border); }
  .nr-bento-card { background: var(--nr-bg); padding: 1.75rem; transition: background .25s; }
  .nr-bento-card:hover { background: var(--nr-surface); }
  .nr-bento-featured { grid-column: span 2; border-right: 1px solid var(--nr-border); }
  .nr-bento-cat { font-size: .72rem; text-transform: uppercase; letter-spacing: .12em; color: var(--nr-accent); margin-bottom: 1.25rem; }
  .nr-bento-skills { display: flex; flex-wrap: wrap; gap: .5rem; }
  .nr-skill-chip {
    display: inline-flex; align-items: center; gap: .35rem;
    padding: .35rem .75rem;
    border: 1px solid var(--nr-border); border-radius: 2px;
    font-size: .85rem; color: var(--nr-ink);
    transition: border-color .2s, color .2s;
  }
  .nr-skill-chip:hover { border-color: var(--nr-accent); color: var(--nr-accent); }
  .nr-skill-level { font-size: .65rem; color: var(--nr-accent); opacity: .7; }

  /* ── Projects ── */
  .nr-projects { display: flex; flex-direction: column; gap: 0; }
  .nr-project {
    display: grid; grid-template-columns: 56px 360px 1fr;
    gap: 2rem; align-items: start;
    padding: 2rem 0;
    border-top: 1px solid var(--nr-border);
    transition: background .2s;
  }
  .nr-project:last-child { border-bottom: 1px solid var(--nr-border); }
  .nr-project-featured { grid-template-columns: 56px 520px 1fr; }
  .nr-project-num {
    font-size: .8rem; color: var(--nr-accent);
    padding-top: .25rem;
    font-weight: 700; letter-spacing: .06em;
  }
  .nr-project-media {
    position: relative; aspect-ratio: 4/3;
    background: var(--nr-surface);
    overflow: hidden; border-radius: 2px;
    flex-shrink: 0;
  }
  .nr-project-featured .nr-project-media { aspect-ratio: 16/9; }
  .nr-project-img { object-fit: cover; transition: transform .5s ease; }
  .nr-project:hover .nr-project-img { transform: scale(1.04); }
  .nr-project-placeholder {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    background: color-mix(in oklab, var(--nr-accent) 8%, var(--nr-bg));
  }
  .nr-project-placeholder .nr-display { font-size: 4rem; color: var(--nr-accent); opacity: .3; }
  .nr-project-hover-links {
    position: absolute; inset: 0; background: rgba(0,0,0,.5);
    display: flex; align-items: center; justify-content: center; gap: .75rem;
    opacity: 0; transition: opacity .3s;
  }
  .nr-project:hover .nr-project-hover-links { opacity: 1; }
  .nr-project-link {
    display: inline-flex; align-items: center; gap: .4rem;
    padding: .5rem 1rem;
    background: var(--nr-bg); color: var(--nr-ink);
    font-family: var(--nr-mono); font-size: .78rem;
    border-radius: 2px; transition: background .2s;
  }
  .nr-project-link:hover { background: var(--nr-accent); color: var(--nr-bg); }
  .nr-project-body { padding-top: .25rem; }
  .nr-project-header { display: flex; align-items: center; gap: 1rem; margin-bottom: .6rem; flex-wrap: wrap; }
  .nr-project-title { font-size: 1.35rem; color: var(--nr-ink); }
  .nr-project-badge { font-size: .65rem; text-transform: uppercase; letter-spacing: .1em; padding: .2rem .5rem; border: 1px solid var(--nr-accent); color: var(--nr-accent); }
  .nr-project-desc { font-size: .95rem; line-height: 1.65; color: var(--nr-soft); margin-bottom: 1rem; }
  .nr-project-stack { display: flex; flex-wrap: wrap; gap: .4rem; }
  .nr-stack-tag { font-size: .72rem; padding: .2rem .55rem; border: 1px solid var(--nr-border); color: var(--nr-soft); }

  /* ── Experience timeline ── */
  .nr-timeline { display: flex; flex-direction: column; }
  .nr-tl-row {
    display: grid; grid-template-columns: 180px 1px 1fr;
    gap: 0 3rem;
    padding: 2.5rem 0;
    border-top: 1px solid var(--nr-border);
    align-items: start;
  }
  .nr-tl-row:last-child { border-bottom: 1px solid var(--nr-border); }
  .nr-tl-left { display: flex; flex-direction: column; gap: .5rem; padding-top: .15rem; }
  .nr-tl-num { font-size: .75rem; color: var(--nr-accent); font-weight: 700; letter-spacing: .08em; }
  .nr-tl-period { font-size: .78rem; line-height: 1.5; }
  .nr-tl-divider { width: 1px; background: var(--nr-border); margin: 0; }
  .nr-tl-right {}
  .nr-tl-header { margin-bottom: .75rem; }
  .nr-tl-role { font-size: 1.25rem; color: var(--nr-ink); margin-bottom: .2rem; }
  .nr-tl-company { font-size: .875rem; color: var(--nr-accent); font-family: var(--nr-mono); }
  .nr-tl-desc { font-size: .95rem; line-height: 1.65; color: var(--nr-soft); margin-bottom: .85rem; }
  .nr-tl-ach { display: flex; flex-direction: column; gap: .35rem; }
  .nr-tl-ach li {
    font-size: .9rem; color: var(--nr-soft); padding-left: 1.1rem; position: relative;
  }
  .nr-tl-ach li::before {
    content: ""; position: absolute; left: 0; top: .6rem;
    width: 5px; height: 5px; border-radius: 50%; background: var(--nr-accent);
  }

  /* ── Education ── */
  .nr-edu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
  .nr-col-head { font-size: .72rem; text-transform: uppercase; letter-spacing: .14em; color: var(--nr-accent); margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 1px solid var(--nr-border); display: block; }
  .nr-edu-item { padding: 1.5rem 0; border-bottom: 1px solid var(--nr-border); }
  .nr-edu-item:first-child { padding-top: 0; }
  .nr-edu-date { display: block; font-size: .75rem; color: var(--nr-soft); margin-bottom: .4rem; }
  .nr-edu-degree { font-size: 1.1rem; color: var(--nr-ink); margin-bottom: .2rem; }
  .nr-edu-school { font-size: .9rem; color: var(--nr-accent); font-family: var(--nr-mono); margin-bottom: .35rem; }
  .nr-edu-grade { font-size: .8rem; color: var(--nr-soft); }
  .nr-edu-desc { font-size: .9rem; color: var(--nr-soft); line-height: 1.6; margin-top: .5rem; }
  .nr-award { display: flex; gap: .85rem; padding: 1rem 0; border-bottom: 1px solid var(--nr-border); align-items: flex-start; }
  .nr-award:first-of-type { padding-top: 0; }
  .nr-award-mark { color: var(--nr-accent); font-size: .9rem; flex-shrink: 0; padding-top: .1rem; }
  .nr-award-title { font-size: 1rem; color: var(--nr-ink); margin-bottom: .15rem; font-family: var(--nr-serif); }
  .nr-award-issuer { font-size: .82rem; color: var(--nr-accent); font-family: var(--nr-mono); }
  .nr-award-desc { font-size: .85rem; color: var(--nr-soft); margin-top: .3rem; }

  /* ── Testimonials ── */
  .nr-testimonials { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1px; background: var(--nr-border); border: 1px solid var(--nr-border); }
  .nr-testimonial { background: var(--nr-bg); padding: 2.5rem; margin: 0; transition: background .25s; }
  .nr-testimonial:hover { background: var(--nr-surface); }
  .nr-testi-quote {
    font-family: var(--nr-serif); font-size: 1.15rem; line-height: 1.65;
    color: var(--nr-ink); font-style: italic; margin-bottom: 1.75rem;
  }
  .nr-testi-foot { display: flex; align-items: center; gap: .85rem; }
  .nr-testi-avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
  .nr-testi-avatar-fallback {
    width: 40px; height: 40px; border-radius: 50%;
    display: inline-flex; align-items: center; justify-content: center;
    background: color-mix(in oklab, var(--nr-accent) 15%, var(--nr-bg));
    font-family: var(--nr-serif); font-weight: 700; color: var(--nr-accent); font-size: .9rem;
  }
  .nr-testi-name { font-weight: 600; color: var(--nr-ink); font-size: .95rem; display: block; font-style: normal; }
  .nr-testi-role { font-size: .78rem; }

  /* ── Contact ── */
  .nr-contact {
    padding: 6rem 0 5rem;
    border-top: 1px solid var(--nr-border);
  }
  .nr-contact-eyebrow { font-size: .75rem; text-transform: uppercase; letter-spacing: .14em; display: block; margin-bottom: 1.5rem; }
  .nr-contact-heading {
    font-family: var(--nr-serif);
    font-size: clamp(3.5rem, 8vw, 8rem);
    font-weight: 700; line-height: .95;
    letter-spacing: -0.03em;
    color: var(--nr-ink);
    margin-bottom: 2rem;
  }
  .nr-contact-rule { width: 3rem; height: 2px; background: var(--nr-accent); margin-bottom: 2.5rem; }
  .nr-contact-email {
    display: inline-flex; align-items: center; gap: 1rem;
    font-family: var(--nr-mono); font-size: clamp(1rem, 2vw, 1.35rem);
    color: var(--nr-ink); font-weight: 600;
    border-bottom: 1px solid var(--nr-border);
    padding-bottom: .75rem; margin-bottom: 3rem;
    transition: color .2s, border-color .2s;
  }
  .nr-contact-email:hover { color: var(--nr-accent); border-bottom-color: var(--nr-accent); }
  .nr-contact-socials { display: flex; flex-wrap: wrap; gap: .5rem; }
  .nr-contact-social {
    display: inline-flex; align-items: center; gap: .5rem;
    padding: .5rem .9rem;
    border: 1px solid var(--nr-border); border-radius: 3px;
    font-size: .8rem; color: var(--nr-soft);
    transition: border-color .2s, color .2s;
    text-transform: capitalize;
  }
  .nr-contact-social:hover { border-color: var(--nr-accent); color: var(--nr-accent); }

  /* ── Footer ── */
  .nr-footer {
    border-top: 1px solid var(--nr-border);
    padding: 1.75rem 0;
  }
  .nr-footer-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: .75rem; }

  /* ── Responsive ── */
  @media (max-width: 1024px) {
    .nr-bento { grid-template-columns: repeat(2, 1fr); }
    .nr-bento-featured { grid-column: span 2; }
    .nr-project { grid-template-columns: 44px 300px 1fr; }
    .nr-project-featured { grid-template-columns: 44px 1fr; grid-template-rows: auto auto; }
    .nr-project-featured .nr-project-body { grid-column: 2; }
  }

  @media (max-width: 860px) {
    .nr-nav-links { display: none; }
    .nr-nav-cta { display: none; }
    .nr-burger { display: flex; }
    .nr-hero-grid { grid-template-columns: 1fr; gap: 2.5rem; }
    .nr-hero-photo-col { order: -1; }
    .nr-hero-name { font-size: clamp(4rem, 12vw, 6rem); }
    .nr-photo-frame { width: min(280px, 60vw); aspect-ratio: 1; }
    .nr-about-grid { grid-template-columns: 1fr; gap: 2rem; }
    .nr-bento { grid-template-columns: 1fr; }
    .nr-bento-featured { grid-column: span 1; border-right: none; }
    .nr-project { grid-template-columns: 40px 1fr; grid-template-rows: auto auto; }
    .nr-project-media { grid-column: 2; }
    .nr-project-body { grid-column: 2; }
    .nr-tl-row { grid-template-columns: 1fr; gap: .5rem 0; }
    .nr-tl-divider { display: none; }
    .nr-tl-left { flex-direction: row; align-items: center; gap: 1rem; }
    .nr-edu-grid { grid-template-columns: 1fr; gap: 2.5rem; }
    .nr-stats { flex-wrap: wrap; }
    .nr-stat { min-width: 120px; }
    .nr-section { padding: 4rem 0; }
  }

  @media (max-width: 520px) {
    .nr-hero-name { font-size: clamp(3.5rem, 14vw, 5rem); }
    .nr-contact-heading { font-size: clamp(3rem, 12vw, 5rem); }
    .nr-project { grid-template-columns: 1fr; }
    .nr-project-num { display: none; }
    .nr-section { padding: 3rem 0; }
    .nr-testimonials { grid-template-columns: 1fr; }
  }

  /* Preview viewport overrides (in builder) */
  .nr-mobile .nr-nav-links, .nr-tablet .nr-nav-links { display: none !important; }
  .nr-mobile .nr-burger, .nr-tablet .nr-burger { display: flex !important; }
  .nr-mobile .nr-nav-cta, .nr-tablet .nr-nav-cta { display: none !important; }
  .nr-mobile .nr-hero-grid { grid-template-columns: 1fr !important; }
  .nr-mobile .nr-hero-photo-col { order: -1; }
  .nr-mobile .nr-about-grid, .nr-mobile .nr-edu-grid { grid-template-columns: 1fr !important; }
  .nr-mobile .nr-bento { grid-template-columns: 1fr !important; }
  .nr-mobile .nr-project { grid-template-columns: 1fr !important; }
  .nr-mobile .nr-project-num { display: none !important; }
  .nr-mobile .nr-tl-row { grid-template-columns: 1fr !important; }
  .nr-mobile .nr-tl-divider { display: none !important; }
  .nr-mobile .nr-hero-name { font-size: 4rem !important; }
  .nr-mobile .nr-contact-heading { font-size: 3.5rem !important; }
  .nr-tablet .nr-hero-grid { grid-template-columns: 1fr 1fr !important; gap: 2rem !important; }
  .nr-tablet .nr-about-grid { grid-template-columns: 1fr !important; }
  .nr-tablet .nr-bento { grid-template-columns: repeat(2, 1fr) !important; }
`;
