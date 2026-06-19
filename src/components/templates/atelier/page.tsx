"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import AtelierNav from "./_layout";
import { getTemplateIcon, SOCIAL_ORDER } from "@/lib/template-icons";

/* ─────────────────────────── helpers ─────────────────────────── */

function formatDate(str?: string): string {
  if (!str || typeof str !== "string") return "";
  if (str.toLowerCase() === "present") return "Present";
  const d = new Date(str);
  if (isNaN(d.getTime())) return str;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function yearOf(str?: string): string {
  if (!str) return "";
  if (str.toLowerCase?.() === "present") return "Now";
  const d = new Date(str);
  if (isNaN(d.getTime())) return str;
  return String(d.getFullYear());
}

function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

interface SkillLike { name?: string; level?: string; category?: string }
interface ExperienceLike {
  role?: string; title?: string; company?: string; location?: string;
  description?: string; achievements?: string[];
  startDate?: string; endDate?: string; period?: string;
  currentlyWorking?: boolean;
}
interface EducationLike {
  degree?: string; field?: string; institution?: string; school?: string;
  location?: string; startDate?: string; endDate?: string; period?: string;
  grade?: string; description?: string; details?: string;
}
interface ProjectLike {
  title?: string; description?: string;
  thumbnail?: string; image?: string; images?: string[];
  technologies?: string[]; liveUrl?: string; githubUrl?: string;
  featured?: boolean;
}
interface CertificationLike {
  title?: string; issuer?: string; issueDate?: string; credentialUrl?: string;
}
interface AchievementLike {
  title?: string; organization?: string; description?: string; date?: string;
}
interface TestimonialLike {
  name?: string; role?: string; company?: string;
  avatar?: string; message?: string; rating?: number;
}

/* ════════════════════════ MAIN COMPONENT ════════════════════════ */

const DEFAULT_CUSTOMIZATION = {
  primaryColor:    "#111111",
  secondaryColor:  "#6b6b6b",
  backgroundColor: "#f5f3ee",
  textColor:       "#161513",
  textMutedColor:  "#7a766f",
  borderRadius:    "2px",
  headingFont:     "",
  bodyFont:        "",
  fontSize:        "16",
};

export default function AtelierTemplate({
  portfolio,
  customization = {},
  isDarkMode = false,
  previewViewport = null,
}: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: string | null;
}) {
  const {
    profile = {},
    about = {},
    skills = [],
    experience = [],
    education = [],
    projects = [],
    certifications = [],
    achievements = [],
    testimonials = [],
    socialLinks = {},
  } = portfolio || {};

  const c = { ...DEFAULT_CUSTOMIZATION, ...customization };
  const rootRef = useRef<HTMLDivElement | null>(null);

  /* ─── GSAP scroll-reveal animations ─── */
  useEffect(() => {
    if (!rootRef.current) return;
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let killed = false;
    const cleanups: Array<() => void> = [];

    (async () => {
      const gsapMod = await import("gsap");
      const stMod   = await import("gsap/ScrollTrigger");
      if (killed) return;

      const gsap = gsapMod.gsap || gsapMod.default;
      const ScrollTrigger = stMod.ScrollTrigger || (stMod as any).default;
      gsap.registerPlugin(ScrollTrigger);

      const root = rootRef.current!;

      const ctx = gsap.context(() => {
        /* Hero — word by word fade-up cascade */
        const heroWords = root.querySelectorAll<HTMLElement>("[data-atl-hero-word]");
        if (heroWords.length) {
          gsap.from(heroWords, {
            yPercent: 110,
            opacity: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.05,
            delay: 0.15,
          });
        }

        /* Hero meta (location, tagline, links) — soft fade */
        const heroMeta = root.querySelectorAll<HTMLElement>("[data-atl-hero-meta]");
        if (heroMeta.length) {
          gsap.from(heroMeta, {
            y: 16,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.1,
            delay: 0.55,
          });
        }

        /* Avatar — subtle entrance scale */
        const avatar = root.querySelector<HTMLElement>("[data-atl-avatar]");
        if (avatar) {
          gsap.from(avatar, {
            scale: 0.92,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out",
            delay: 0.2,
          });
          /* gentle parallax on scroll */
          gsap.to(avatar, {
            yPercent: -8,
            ease: "none",
            scrollTrigger: {
              trigger: avatar,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          });
        }

        /* Section labels — wipe in */
        root.querySelectorAll<HTMLElement>("[data-atl-eyebrow]").forEach((el) => {
          gsap.from(el, {
            width: 0,
            opacity: 0,
            duration: 1,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });

        /* Section titles — subtle fade up */
        root.querySelectorAll<HTMLElement>("[data-atl-title]").forEach((el) => {
          gsap.from(el, {
            y: 24,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });

        /* Generic reveal — fade-up on scroll */
        root.querySelectorAll<HTMLElement>("[data-atl-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 28,
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        /* Staggered groups */
        root.querySelectorAll<HTMLElement>("[data-atl-stagger]").forEach((group) => {
          const items = group.querySelectorAll<HTMLElement>("[data-atl-stagger-item]");
          if (!items.length) return;
          gsap.from(items, {
            y: 24,
            opacity: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.08,
            scrollTrigger: { trigger: group, start: "top 85%", once: true },
          });
        });

        /* Rule lines drawing in */
        root.querySelectorAll<HTMLElement>("[data-atl-rule]").forEach((el) => {
          gsap.from(el, {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        /* Project image hover — magnetic / scale */
        root.querySelectorAll<HTMLElement>("[data-atl-project-img]").forEach((img) => {
          const onEnter = () => gsap.to(img, { scale: 1.04, duration: 0.8, ease: "power3.out" });
          const onLeave = () => gsap.to(img, { scale: 1,    duration: 0.8, ease: "power3.out" });
          img.addEventListener("mouseenter", onEnter);
          img.addEventListener("mouseleave", onLeave);
          cleanups.push(() => {
            img.removeEventListener("mouseenter", onEnter);
            img.removeEventListener("mouseleave", onLeave);
          });
        });

        /* Magnetic CTAs */
        root.querySelectorAll<HTMLElement>("[data-atl-magnetic]").forEach((btn) => {
          const strength = 18;
          const onMove = (e: MouseEvent) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            gsap.to(btn, {
              x: (x / rect.width) * strength,
              y: (y / rect.height) * strength,
              duration: 0.4,
              ease: "power3.out",
            });
          };
          const onLeave = () => gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
          btn.addEventListener("mousemove", onMove);
          btn.addEventListener("mouseleave", onLeave);
          cleanups.push(() => {
            btn.removeEventListener("mousemove", onMove);
            btn.removeEventListener("mouseleave", onLeave);
          });
        });

        /* Marquee skills strip — continuous slow scroll */
        const marquee = root.querySelector<HTMLElement>("[data-atl-marquee-track]");
        if (marquee) {
          const tl = gsap.to(marquee, {
            xPercent: -50,
            ease: "none",
            duration: 40,
            repeat: -1,
          });
          cleanups.push(() => tl.kill());
        }
      }, root);

      cleanups.push(() => ctx.revert());
    })();

    return () => {
      killed = true;
      cleanups.forEach((fn) => { try { fn(); } catch { /* noop */ } });
    };
  }, []);

  /* ─── Derived ─── */
  const headingFontStack = c.headingFont ? `'${c.headingFont}', ` : "";
  const bodyFontStack    = c.bodyFont    ? `'${c.bodyFont}', `    : "";

  const customVars = `
    .atl-wrapper {
      --atl-primary:      ${c.primaryColor};
      --atl-secondary:    ${c.secondaryColor};
      --atl-bg:           ${c.backgroundColor};
      --atl-text:         ${c.textColor};
      --atl-text-muted:   ${c.textMutedColor};
      --atl-border:       color-mix(in oklab, ${c.textColor} 12%, transparent);
      --atl-border-soft:  color-mix(in oklab, ${c.textColor} 6%, transparent);
      --atl-surface:      color-mix(in oklab, ${c.textColor} 3%, ${c.backgroundColor});
      --atl-radius:       ${c.borderRadius || "2px"};
      --atl-font-heading: ${headingFontStack}"Fraunces", "Cormorant Garamond", Georgia, serif;
      --atl-font-body:    ${bodyFontStack}"Inter", ui-sans-serif, system-ui, sans-serif;
      --atl-font-mono:    "JetBrains Mono", ui-monospace, monospace;
      --atl-font-size:    ${c.fontSize ? c.fontSize + "px" : "16px"};
    }
    .atl-wrapper.atl-dark {
      --atl-bg:          #0d0c0b;
      --atl-text:        #ebe7df;
      --atl-text-muted:  #8a857d;
      --atl-border:      rgba(235, 231, 223, 0.12);
      --atl-border-soft: rgba(235, 231, 223, 0.06);
      --atl-surface:     #161513;
    }
  `;

  const hasSocial = Object.entries(socialLinks).some(([k, v]) => k !== "customLinks" && v);
  const heroTitleWords = splitWords(profile.name || "");
  const headlineWords = splitWords(profile.headline || "");

  /* Nav links — only sections that have data */
  const navLinks: { id: string; label: string }[] = [];
  if (about.summary || about.description || (about.highlights?.length)) navLinks.push({ id: "about", label: "About" });
  if (skills.length > 0) navLinks.push({ id: "skills", label: "Skills" });
  if (experience.length > 0) navLinks.push({ id: "work", label: "Work" });
  if (projects.length > 0) navLinks.push({ id: "projects", label: "Projects" });
  if (education.length > 0) navLinks.push({ id: "education", label: "Education" });
  if (testimonials.length > 0) navLinks.push({ id: "voices", label: "Voices" });
  if (profile.email || hasSocial) navLinks.push({ id: "contact", label: "Contact" });

  const groupedSkills: Record<string, SkillLike[]> = {};
  (skills as SkillLike[]).forEach((s) => {
    const key = s.category || "General";
    if (!groupedSkills[key]) groupedSkills[key] = [];
    groupedSkills[key].push(s);
  });

  const viewportClass =
    previewViewport === "mobile" ? "atl-viewport-mobile" :
    previewViewport === "tablet" ? "atl-viewport-tablet" : "";

  return (
    <div ref={rootRef} className={`atl-wrapper ${isDarkMode ? "atl-dark" : ""} ${viewportClass}`}>
      <style>{ATELIER_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: customVars }} />

      <AtelierNav navLinks={navLinks} name={profile.name?.split(" ")[0]} />

      <main className="atl-main">
        {/* ── Hero ── */}
        <section className="atl-hero" data-section="hero" id="hero">
          <div className="atl-hero-grid">
            <div className="atl-hero-text">
              <div className="atl-hero-eyebrow" data-atl-hero-meta>
                <span className="atl-dot" aria-hidden="true" />
                {profile.availability ? (
                  <span>{profile.availability}</span>
                ) : (
                  <span>Portfolio</span>
                )}
              </div>

              {profile.name && (
                <h1 className="atl-hero-title">
                  {heroTitleWords.map((w, i) => (
                    <span key={i} className="atl-word-wrap">
                      <span data-atl-hero-word className="atl-word">{w}</span>
                    </span>
                  ))}
                </h1>
              )}

              {profile.headline && (
                <h2 className="atl-hero-headline" data-atl-hero-meta>
                  {headlineWords.map((w, i) => (
                    <span key={i} className="atl-headline-word">{w}{" "}</span>
                  ))}
                </h2>
              )}

              {profile.tagline && (
                <p className="atl-hero-tagline" data-atl-hero-meta>{profile.tagline}</p>
              )}

              {(profile.location || profile.availability) && (
                <div className="atl-hero-meta-row" data-atl-hero-meta>
                  {profile.location && (
                    <span className="atl-hero-meta-item">
                      <span className="atl-meta-key">Based in</span>
                      <span className="atl-meta-val">{profile.location}</span>
                    </span>
                  )}
                  {about.yearsOfExperience && (
                    <span className="atl-hero-meta-item">
                      <span className="atl-meta-key">Experience</span>
                      <span className="atl-meta-val">{about.yearsOfExperience}+ years</span>
                    </span>
                  )}
                </div>
              )}

              {(profile.email || profile.resumeUrl || hasSocial) && (
                <div className="atl-hero-actions" data-atl-hero-meta>
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="atl-btn atl-btn-primary"
                      data-atl-magnetic
                    >
                      <span>Get in touch</span>
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M5 12h14M13 5l7 7-7 7" />
                      </svg>
                    </a>
                  )}
                  {profile.resumeUrl && (
                    <a
                      href={profile.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="atl-btn atl-btn-ghost"
                      data-atl-magnetic
                    >
                      View resume
                    </a>
                  )}
                </div>
              )}
            </div>

            {profile.avatar && (
              <div className="atl-hero-visual">
                <div className="atl-avatar-frame" data-atl-avatar>
                  <Image
                    src={profile.avatar}
                    alt={profile.name ?? "Portrait"}
                    width={520}
                    height={620}
                    className="atl-avatar-img"
                    unoptimized
                  />
                  <div className="atl-avatar-label">
                    <span className="atl-avatar-label-num">01</span>
                    <span className="atl-avatar-label-text">{profile.name || "Portrait"}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="atl-hero-rule" data-atl-rule />
        </section>

        {/* ── Marquee Skills strip (subtle, between hero and about) ── */}
        {skills.length > 0 && (
          <section className="atl-marquee" aria-hidden="true">
            <div className="atl-marquee-track" data-atl-marquee-track>
              {[...skills, ...skills, ...skills].map((s: SkillLike, i: number) => (
                <span key={i} className="atl-marquee-item">
                  <span className="atl-marquee-dot">✦</span>
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* ── About ── */}
        {(about.summary || about.description || (about.highlights?.length)) && (
          <section className="atl-section" data-section="about" id="about">
            <div className="atl-section-head">
              <span className="atl-eyebrow" data-atl-eyebrow>
                <span className="atl-eyebrow-num">01</span>
                <span className="atl-eyebrow-text">About</span>
              </span>
              <h3 className="atl-section-title" data-atl-title>
                {about.summary || "A quiet practice of considered craft."}
              </h3>
            </div>

            {(about.description || about.highlights?.length) && (
              <div className="atl-about-grid">
                {about.description && (
                  <p className="atl-about-desc" data-atl-reveal>{about.description}</p>
                )}
                {about.highlights?.length > 0 && (
                  <ul className="atl-highlights" data-atl-stagger>
                    {about.highlights.map((h: string, i: number) => (
                      <li key={i} className="atl-highlight" data-atl-stagger-item>
                        <span className="atl-highlight-arrow">→</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        )}

        {/* ── Skills ── */}
        {skills.length > 0 && (
          <section className="atl-section" data-section="skills" id="skills">
            <div className="atl-section-head">
              <span className="atl-eyebrow" data-atl-eyebrow>
                <span className="atl-eyebrow-num">02</span>
                <span className="atl-eyebrow-text">Practice</span>
              </span>
              <h3 className="atl-section-title" data-atl-title>
                Disciplines & tools
              </h3>
            </div>

            <div className="atl-skills-groups" data-atl-stagger>
              {Object.entries(groupedSkills).map(([category, items]) => (
                <div key={category} className="atl-skill-group" data-atl-stagger-item>
                  <h4 className="atl-skill-group-title">{category}</h4>
                  <div className="atl-skill-list">
                    {items.map((s, i) => (
                      <span key={i} className="atl-skill-tag">
                        {s.name}
                        {s.level && <span className="atl-skill-level">— {s.level}</span>}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Experience ── */}
        {experience.length > 0 && (
          <section className="atl-section" data-section="work" id="work">
            <div className="atl-section-head">
              <span className="atl-eyebrow" data-atl-eyebrow>
                <span className="atl-eyebrow-num">03</span>
                <span className="atl-eyebrow-text">Selected work</span>
              </span>
              <h3 className="atl-section-title" data-atl-title>
                A record of practice
              </h3>
            </div>

            <ol className="atl-timeline" data-atl-stagger>
              {(experience as ExperienceLike[]).map((job, i) => {
                const start = formatDate(job.startDate);
                const end = job.currentlyWorking ? "Present" : formatDate(job.endDate);
                return (
                  <li key={i} className="atl-timeline-item" data-atl-stagger-item>
                    <div className="atl-timeline-meta">
                      <span className="atl-timeline-year">{yearOf(job.startDate)}</span>
                      {(start || end) && (
                        <span className="atl-timeline-range">
                          {start}{end ? ` — ${end}` : job.currentlyWorking ? " — Present" : ""}
                        </span>
                      )}
                    </div>
                    <div className="atl-timeline-body">
                      <h4 className="atl-timeline-role">{job.role || job.title}</h4>
                      <p className="atl-timeline-company">
                        {job.company}
                        {job.location && <span className="atl-timeline-location"> · {job.location}</span>}
                      </p>
                      {job.description && <p className="atl-timeline-desc">{job.description}</p>}
                      {job.achievements && job.achievements.length > 0 && (
                        <ul className="atl-timeline-points">
                          {job.achievements.map((a, j) => (
                            <li key={j}>{a}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {/* ── Projects ── */}
        {projects.length > 0 && (
          <section className="atl-section" data-section="projects" id="projects">
            <div className="atl-section-head">
              <span className="atl-eyebrow" data-atl-eyebrow>
                <span className="atl-eyebrow-num">04</span>
                <span className="atl-eyebrow-text">Projects</span>
              </span>
              <h3 className="atl-section-title" data-atl-title>
                Pieces of work
              </h3>
            </div>

            <div className="atl-projects" data-atl-stagger>
              {(projects as ProjectLike[]).map((p, i) => {
                const img = p.thumbnail || p.image || p.images?.[0];
                const href = p.liveUrl || p.githubUrl;
                const Wrapper: any = href ? "a" : "div";
                const linkProps = href
                  ? { href, target: "_blank", rel: "noopener noreferrer" }
                  : {};
                return (
                  <Wrapper
                    key={i}
                    className={`atl-project ${p.featured ? "atl-project-featured" : ""}`}
                    data-atl-stagger-item
                    {...linkProps}
                  >
                    {img && (
                      <div className="atl-project-media">
                        <div className="atl-project-img-wrap" data-atl-project-img>
                          <Image
                            src={img}
                            alt={p.title ?? "Project"}
                            width={1200}
                            height={800}
                            className="atl-project-img"
                            unoptimized
                          />
                        </div>
                      </div>
                    )}
                    <div className="atl-project-body">
                      <div className="atl-project-head">
                        <h4 className="atl-project-title">{p.title}</h4>
                        {href && (
                          <span className="atl-project-arrow" aria-hidden="true">↗</span>
                        )}
                      </div>
                      {p.description && <p className="atl-project-desc">{p.description}</p>}
                      {p.technologies && p.technologies.length > 0 && (
                        <div className="atl-project-tags">
                          {p.technologies.map((t, j) => (
                            <span key={j} className="atl-project-tag">{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Wrapper>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Education ── */}
        {education.length > 0 && (
          <section className="atl-section" data-section="education" id="education">
            <div className="atl-section-head">
              <span className="atl-eyebrow" data-atl-eyebrow>
                <span className="atl-eyebrow-num">05</span>
                <span className="atl-eyebrow-text">Education</span>
              </span>
              <h3 className="atl-section-title" data-atl-title>
                Study & training
              </h3>
            </div>

            <div className="atl-edu-list" data-atl-stagger>
              {(education as EducationLike[]).map((edu, i) => {
                const start = formatDate(edu.startDate);
                const end = formatDate(edu.endDate);
                return (
                  <div key={i} className="atl-edu-item" data-atl-stagger-item>
                    <div className="atl-edu-meta">
                      <span className="atl-edu-year">{yearOf(edu.endDate) || yearOf(edu.startDate)}</span>
                      {(start || end) && (
                        <span className="atl-edu-range">
                          {start}{end ? ` — ${end}` : ""}
                        </span>
                      )}
                    </div>
                    <div className="atl-edu-body">
                      <h4 className="atl-edu-degree">
                        {edu.degree}
                        {edu.field ? <span className="atl-edu-field"> in {edu.field}</span> : null}
                      </h4>
                      <p className="atl-edu-school">
                        {edu.institution || edu.school}
                        {edu.location && <span className="atl-edu-location"> · {edu.location}</span>}
                      </p>
                      {edu.grade && <p className="atl-edu-grade">Grade: {edu.grade}</p>}
                      {(edu.description || edu.details) && (
                        <p className="atl-edu-desc">{edu.description || edu.details}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Certifications + Achievements ── */}
        {(certifications.length > 0 || achievements.length > 0) && (
          <section className="atl-section" data-section="awards" id="awards">
            <div className="atl-section-head">
              <span className="atl-eyebrow" data-atl-eyebrow>
                <span className="atl-eyebrow-num">06</span>
                <span className="atl-eyebrow-text">Marks</span>
              </span>
              <h3 className="atl-section-title" data-atl-title>
                Certifications & awards
              </h3>
            </div>

            <div className="atl-awards-grid" data-atl-stagger>
              {(certifications as CertificationLike[]).map((cert, i) => (
                <div key={`c-${i}`} className="atl-award" data-atl-stagger-item>
                  <span className="atl-award-kind">Certificate</span>
                  <h4 className="atl-award-title">
                    {cert.credentialUrl ? (
                      <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer">
                        {cert.title} <span className="atl-award-arrow" aria-hidden="true">↗</span>
                      </a>
                    ) : cert.title}
                  </h4>
                  {cert.issuer && <p className="atl-award-issuer">{cert.issuer}</p>}
                  {cert.issueDate && <p className="atl-award-date">{formatDate(cert.issueDate)}</p>}
                </div>
              ))}
              {(achievements as AchievementLike[]).map((ach, i) => (
                <div key={`a-${i}`} className="atl-award" data-atl-stagger-item>
                  <span className="atl-award-kind">Achievement</span>
                  <h4 className="atl-award-title">{ach.title}</h4>
                  {ach.organization && <p className="atl-award-issuer">{ach.organization}</p>}
                  {ach.description && <p className="atl-award-desc">{ach.description}</p>}
                  {ach.date && <p className="atl-award-date">{formatDate(ach.date)}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Testimonials ── */}
        {testimonials.length > 0 && (
          <section className="atl-section" data-section="voices" id="voices">
            <div className="atl-section-head">
              <span className="atl-eyebrow" data-atl-eyebrow>
                <span className="atl-eyebrow-num">07</span>
                <span className="atl-eyebrow-text">Voices</span>
              </span>
              <h3 className="atl-section-title" data-atl-title>
                Words from collaborators
              </h3>
            </div>

            <div className="atl-quotes" data-atl-stagger>
              {(testimonials as TestimonialLike[]).map((t, i) => (
                <figure key={i} className="atl-quote" data-atl-stagger-item>
                  <span className="atl-quote-mark" aria-hidden="true">“</span>
                  {t.message && <blockquote className="atl-quote-text">{t.message}</blockquote>}
                  <figcaption className="atl-quote-author">
                    {t.avatar && (
                      <Image
                        src={t.avatar}
                        alt={t.name ?? "Author"}
                        width={40}
                        height={40}
                        className="atl-quote-avatar"
                        unoptimized
                      />
                    )}
                    <span className="atl-quote-author-meta">
                      {t.name && <span className="atl-quote-name">{t.name}</span>}
                      {(t.role || t.company) && (
                        <span className="atl-quote-role">
                          {t.role}{t.role && t.company ? ", " : ""}{t.company}
                        </span>
                      )}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* ── Contact ── */}
        {(profile.email || hasSocial || socialLinks.customLinks?.length) && (
          <section className="atl-section atl-contact" data-section="contact" id="contact">
            <div className="atl-contact-inner">
              <span className="atl-eyebrow" data-atl-eyebrow>
                <span className="atl-eyebrow-num">08</span>
                <span className="atl-eyebrow-text">Contact</span>
              </span>
              <h3 className="atl-contact-title" data-atl-title>
                {profile.email ? (
                  <a href={`mailto:${profile.email}`} className="atl-contact-email">
                    {profile.email}
                  </a>
                ) : (
                  "Let's talk."
                )}
              </h3>

              {profile.tagline && (
                <p className="atl-contact-tagline" data-atl-reveal>{profile.tagline}</p>
              )}

              {(profile.email || hasSocial || profile.resumeUrl) && (
                <div className="atl-contact-actions" data-atl-reveal>
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="atl-btn atl-btn-primary"
                      data-atl-magnetic
                    >
                      Start a conversation
                    </a>
                  )}
                  {profile.resumeUrl && (
                    <a
                      href={profile.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="atl-btn atl-btn-ghost"
                      data-atl-magnetic
                    >
                      Download resume
                    </a>
                  )}
                </div>
              )}

              {(hasSocial || socialLinks.customLinks?.length) && (
                <div className="atl-social-row" data-atl-reveal>
                  {SOCIAL_ORDER.map((key) =>
                    socialLinks[key] ? (
                      <a
                        key={key}
                        href={socialLinks[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="atl-social-link"
                        aria-label={key}
                      >
                        {getTemplateIcon(key, { size: 16 })}
                        <span>{key}</span>
                      </a>
                    ) : null
                  )}
                  {socialLinks.customLinks?.map((cl: { label?: string; url?: string }, i: number) =>
                    cl?.url ? (
                      <a
                        key={`cl-${i}`}
                        href={cl.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="atl-social-link"
                      >
                        <span>{cl.label || cl.url}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : null
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="atl-footer">
        <div className="atl-footer-inner">
          <span className="atl-footer-mark">◐</span>
          <p className="atl-footer-text">
            {profile.name ? <>{profile.name} — </> : null}
            <span>© {new Date().getFullYear()}</span>
            <span className="atl-footer-sep">·</span>
            <span>Atelier</span>
          </p>
          <a href="#hero" className="atl-footer-top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}

/* ══════════════════════════ SCOPED CSS ══════════════════════════ */

const ATELIER_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

  .atl-wrapper {
    font-family: var(--atl-font-body);
    font-size: var(--atl-font-size);
    color: var(--atl-text);
    background: var(--atl-bg);
    line-height: 1.55;
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    transition: background-color 0.4s ease, color 0.4s ease;
    overflow-x: hidden;
  }
  .atl-wrapper * { box-sizing: border-box; }
  .atl-wrapper h1, .atl-wrapper h2, .atl-wrapper h3, .atl-wrapper h4 {
    font-family: var(--atl-font-heading);
    font-weight: 400;
    letter-spacing: -0.02em;
    margin: 0;
  }
  .atl-wrapper p { margin: 0; }
  .atl-wrapper a {
    color: inherit;
    text-decoration: none;
    transition: color 0.25s ease, opacity 0.25s ease;
  }

  /* ─── Navigation ─── */
  .atl-nav {
    position: sticky;
    top: 0;
    z-index: 50;
    background: color-mix(in oklab, var(--atl-bg) 86%, transparent);
    backdrop-filter: saturate(180%) blur(14px);
    -webkit-backdrop-filter: saturate(180%) blur(14px);
    border-bottom: 1px solid transparent;
    transition: border-color 0.3s ease, background 0.3s ease;
  }
  .atl-nav-scrolled {
    border-bottom-color: var(--atl-border-soft);
  }
  .atl-nav-inner {
    max-width: 1240px;
    margin: 0 auto;
    padding: 1.1rem clamp(1.25rem, 5vw, 3rem);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2rem;
  }
  .atl-logo {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    font-family: var(--atl-font-heading);
    font-size: 1.15rem;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .atl-logo-mark {
    font-size: 1rem;
    color: var(--atl-primary);
    transform: translateY(1px);
  }
  .atl-nav-links {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
  .atl-nav-link {
    position: relative;
    font-size: 0.82rem;
    font-weight: 500;
    letter-spacing: 0.02em;
    color: var(--atl-text-muted);
    padding: 0.5rem 0.85rem;
    text-transform: lowercase;
  }
  .atl-nav-link:hover { color: var(--atl-text); }
  .atl-nav-link-active { color: var(--atl-text); }
  .atl-nav-link-rule {
    position: absolute;
    left: 0.85rem;
    right: 0.85rem;
    bottom: 0.3rem;
    height: 1px;
    background: currentColor;
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 0.4s cubic-bezier(0.65, 0, 0.05, 1);
  }
  .atl-nav-link:hover .atl-nav-link-rule,
  .atl-nav-link-active .atl-nav-link-rule {
    transform: scaleX(1);
  }

  .atl-menu-btn {
    display: none;
    width: 42px;
    height: 42px;
    border: 1px solid var(--atl-border);
    background: transparent;
    border-radius: 999px;
    cursor: pointer;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 4px;
    padding: 0;
  }
  .atl-menu-btn span {
    display: block;
    width: 14px;
    height: 1px;
    background: var(--atl-text);
    transition: transform 0.35s cubic-bezier(0.65,0,0.05,1), opacity 0.25s;
  }
  .atl-menu-btn-open span:nth-child(1) { transform: translateY(5px) rotate(45deg); }
  .atl-menu-btn-open span:nth-child(2) { opacity: 0; }
  .atl-menu-btn-open span:nth-child(3) { transform: translateY(-5px) rotate(-45deg); }

  .atl-mobile-panel {
    position: fixed;
    inset: 64px 0 0 0;
    background: var(--atl-bg);
    transform: translateY(-100%);
    transition: transform 0.55s cubic-bezier(0.65, 0, 0.05, 1);
    z-index: 49;
    pointer-events: none;
  }
  .atl-mobile-panel-open {
    transform: translateY(0);
    pointer-events: auto;
  }
  .atl-mobile-nav {
    display: flex;
    flex-direction: column;
    padding: 2rem clamp(1.25rem, 5vw, 3rem);
    gap: 0.25rem;
  }
  .atl-mobile-link {
    display: flex;
    align-items: baseline;
    gap: 1.25rem;
    padding: 1rem 0;
    border-bottom: 1px solid var(--atl-border-soft);
    opacity: 0;
    transform: translateY(12px);
    transition: opacity 0.55s ease, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .atl-mobile-panel-open .atl-mobile-link {
    opacity: 1;
    transform: translateY(0);
  }
  .atl-mobile-link-num {
    font-family: var(--atl-font-mono);
    font-size: 0.75rem;
    color: var(--atl-text-muted);
    min-width: 2ch;
  }
  .atl-mobile-link-label {
    font-family: var(--atl-font-heading);
    font-size: 1.6rem;
    color: var(--atl-text);
  }

  /* ─── Layout ─── */
  .atl-main {
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 clamp(1.25rem, 5vw, 3rem);
  }
  .atl-section {
    padding: clamp(4rem, 10vw, 8rem) 0;
    border-top: 1px solid var(--atl-border-soft);
  }
  .atl-section:first-of-type { border-top: none; }
  .atl-section-head {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    margin-bottom: clamp(2.5rem, 6vw, 4rem);
    max-width: 820px;
  }
  .atl-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    font-family: var(--atl-font-mono);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.18em;
    color: var(--atl-text-muted);
    overflow: hidden;
  }
  .atl-eyebrow-num {
    color: var(--atl-primary);
    font-weight: 500;
  }
  .atl-eyebrow-text {
    position: relative;
    padding-left: 0.75rem;
  }
  .atl-eyebrow-text::before {
    content: "";
    position: absolute;
    left: 0;
    top: 50%;
    width: 0.4rem;
    height: 1px;
    background: currentColor;
    opacity: 0.5;
  }
  .atl-section-title {
    font-size: clamp(2rem, 4.5vw, 3.4rem);
    line-height: 1.05;
    color: var(--atl-text);
    font-weight: 400;
    max-width: 18ch;
  }

  /* ─── Hero ─── */
  .atl-hero {
    padding: clamp(4rem, 9vw, 7rem) 0 clamp(3rem, 6vw, 5rem);
    position: relative;
  }
  .atl-hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    gap: clamp(2rem, 6vw, 5rem);
    align-items: end;
  }
  .atl-hero-text {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  .atl-hero-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    font-family: var(--atl-font-mono);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.18em;
    color: var(--atl-text-muted);
  }
  .atl-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--atl-primary);
    display: inline-block;
    box-shadow: 0 0 0 4px color-mix(in oklab, var(--atl-primary) 14%, transparent);
    animation: atl-pulse 2.4s ease-in-out infinite;
  }
  @keyframes atl-pulse {
    0%,100% { box-shadow: 0 0 0 4px color-mix(in oklab, var(--atl-primary) 14%, transparent); }
    50%     { box-shadow: 0 0 0 8px color-mix(in oklab, var(--atl-primary) 4%, transparent); }
  }

  .atl-hero-title {
    font-size: clamp(3rem, 9vw, 7.5rem);
    line-height: 0.95;
    letter-spacing: -0.035em;
    font-weight: 400;
    color: var(--atl-text);
    margin: 0.4rem 0 0.2rem;
  }
  .atl-word-wrap {
    display: inline-block;
    overflow: hidden;
    padding: 0 0.04em 0.06em 0;
    vertical-align: bottom;
  }
  .atl-word {
    display: inline-block;
    will-change: transform, opacity;
  }
  .atl-word-wrap + .atl-word-wrap { margin-left: 0.18em; }

  .atl-hero-headline {
    font-family: var(--atl-font-body);
    font-size: clamp(1.05rem, 1.6vw, 1.25rem);
    font-weight: 500;
    color: var(--atl-text-muted);
    max-width: 50ch;
    letter-spacing: 0;
  }
  .atl-headline-word { display: inline-block; }

  .atl-hero-tagline {
    font-family: var(--atl-font-heading);
    font-style: italic;
    font-size: clamp(1.1rem, 1.6vw, 1.35rem);
    color: var(--atl-text-muted);
    max-width: 45ch;
    line-height: 1.5;
  }

  .atl-hero-meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem 2.5rem;
    margin-top: 0.75rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--atl-border-soft);
  }
  .atl-hero-meta-item {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }
  .atl-meta-key {
    font-family: var(--atl-font-mono);
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.16em;
    color: var(--atl-text-muted);
  }
  .atl-meta-val {
    font-size: 0.95rem;
    color: var(--atl-text);
  }

  .atl-hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 0.75rem;
  }

  .atl-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.95rem 1.4rem;
    font-size: 0.85rem;
    font-weight: 500;
    letter-spacing: 0.02em;
    border-radius: var(--atl-radius);
    transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease;
    cursor: pointer;
    will-change: transform;
  }
  .atl-btn-primary {
    background: var(--atl-text);
    color: var(--atl-bg);
    border: 1px solid var(--atl-text);
  }
  .atl-btn-primary:hover {
    background: var(--atl-primary);
    border-color: var(--atl-primary);
    color: #fff;
  }
  .atl-btn-ghost {
    background: transparent;
    color: var(--atl-text);
    border: 1px solid var(--atl-border);
  }
  .atl-btn-ghost:hover {
    border-color: var(--atl-text);
    background: color-mix(in oklab, var(--atl-text) 4%, transparent);
  }

  /* Hero visual */
  .atl-hero-visual {
    display: flex;
    justify-content: flex-end;
  }
  .atl-avatar-frame {
    position: relative;
    width: min(100%, 380px);
    aspect-ratio: 4 / 5;
    border-radius: var(--atl-radius);
    overflow: hidden;
    background: var(--atl-surface);
    box-shadow:
      0 30px 60px -30px color-mix(in oklab, var(--atl-text) 22%, transparent),
      0 0 0 1px var(--atl-border-soft);
    will-change: transform;
  }
  .atl-avatar-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: contrast(1.02) saturate(0.96);
  }
  .atl-avatar-label {
    position: absolute;
    left: 1rem;
    bottom: 1rem;
    right: 1rem;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.65rem 0.9rem;
    background: color-mix(in oklab, var(--atl-bg) 85%, transparent);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border-radius: var(--atl-radius);
    font-family: var(--atl-font-mono);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.14em;
    color: var(--atl-text);
  }
  .atl-avatar-label-num { color: var(--atl-primary); }

  .atl-hero-rule {
    height: 1px;
    background: var(--atl-border);
    margin-top: clamp(3rem, 6vw, 5rem);
    transform-origin: left center;
  }

  /* ─── Marquee ─── */
  .atl-marquee {
    padding: 1.25rem 0;
    overflow: hidden;
    border-bottom: 1px solid var(--atl-border-soft);
    mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
    -webkit-mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
  }
  .atl-marquee-track {
    display: inline-flex;
    gap: 2.5rem;
    white-space: nowrap;
    will-change: transform;
    padding-left: 2.5rem;
  }
  .atl-marquee-item {
    font-family: var(--atl-font-heading);
    font-style: italic;
    font-size: 1.3rem;
    color: var(--atl-text-muted);
    display: inline-flex;
    align-items: center;
    gap: 1rem;
  }
  .atl-marquee-dot {
    color: var(--atl-primary);
    font-style: normal;
    font-size: 0.8rem;
  }

  /* ─── About ─── */
  .atl-about-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    gap: clamp(2rem, 6vw, 5rem);
    align-items: start;
  }
  .atl-about-desc {
    font-size: 1.1rem;
    line-height: 1.7;
    color: var(--atl-text-muted);
    max-width: 60ch;
  }
  .atl-highlights {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }
  .atl-highlight {
    display: flex;
    gap: 0.85rem;
    font-size: 0.95rem;
    color: var(--atl-text);
    line-height: 1.5;
    padding-bottom: 0.9rem;
    border-bottom: 1px solid var(--atl-border-soft);
  }
  .atl-highlight:last-child { border-bottom: none; }
  .atl-highlight-arrow {
    color: var(--atl-primary);
    font-family: var(--atl-font-mono);
  }

  /* ─── Skills ─── */
  .atl-skills-groups {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: clamp(2rem, 4vw, 3rem);
  }
  .atl-skill-group {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--atl-border-soft);
  }
  .atl-skill-group-title {
    font-family: var(--atl-font-mono);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.16em;
    color: var(--atl-text-muted);
    font-weight: 500;
  }
  .atl-skill-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .atl-skill-tag {
    display: inline-flex;
    align-items: baseline;
    gap: 0.35rem;
    padding: 0.5rem 0.85rem;
    border: 1px solid var(--atl-border);
    border-radius: var(--atl-radius);
    font-size: 0.85rem;
    color: var(--atl-text);
    transition: border-color 0.25s ease, transform 0.25s ease, background 0.25s ease;
    background: var(--atl-bg);
  }
  .atl-skill-tag:hover {
    border-color: var(--atl-text);
    transform: translateY(-1px);
  }
  .atl-skill-level {
    font-family: var(--atl-font-mono);
    font-size: 0.72rem;
    color: var(--atl-text-muted);
  }

  /* ─── Timeline ─── */
  .atl-timeline {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }
  .atl-timeline-item {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    gap: clamp(1.5rem, 4vw, 3.5rem);
    padding: clamp(1.75rem, 4vw, 2.5rem) 0;
    border-top: 1px solid var(--atl-border-soft);
  }
  .atl-timeline-meta {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .atl-timeline-year {
    font-family: var(--atl-font-heading);
    font-size: 1.75rem;
    color: var(--atl-text);
    line-height: 1;
  }
  .atl-timeline-range {
    font-family: var(--atl-font-mono);
    font-size: 0.74rem;
    text-transform: uppercase;
    letter-spacing: 0.14em;
    color: var(--atl-text-muted);
  }
  .atl-timeline-role {
    font-size: clamp(1.25rem, 2.2vw, 1.6rem);
    color: var(--atl-text);
    margin-bottom: 0.25rem;
  }
  .atl-timeline-company {
    color: var(--atl-text-muted);
    font-size: 0.95rem;
    margin-bottom: 1rem;
  }
  .atl-timeline-location { color: var(--atl-text-muted); opacity: 0.8; }
  .atl-timeline-desc {
    color: var(--atl-text-muted);
    line-height: 1.7;
    max-width: 60ch;
  }
  .atl-timeline-points {
    list-style: none;
    padding: 0;
    margin: 1rem 0 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .atl-timeline-points li {
    position: relative;
    padding-left: 1.25rem;
    color: var(--atl-text);
    font-size: 0.95rem;
    line-height: 1.55;
  }
  .atl-timeline-points li::before {
    content: "→";
    position: absolute;
    left: 0;
    color: var(--atl-primary);
    font-family: var(--atl-font-mono);
  }

  /* ─── Projects ─── */
  .atl-projects {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
    gap: clamp(1.5rem, 3vw, 2.5rem);
  }
  .atl-project {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    cursor: pointer;
    transition: opacity 0.3s ease;
  }
  .atl-project:hover { opacity: 1; }
  a.atl-project { color: inherit; }
  .atl-project-featured { grid-column: 1 / -1; }
  .atl-project-featured .atl-project-media { aspect-ratio: 16/9; }

  .atl-project-media {
    aspect-ratio: 4/3;
    overflow: hidden;
    border-radius: var(--atl-radius);
    background: var(--atl-surface);
    border: 1px solid var(--atl-border-soft);
  }
  .atl-project-img-wrap {
    width: 100%;
    height: 100%;
    will-change: transform;
  }
  .atl-project-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .atl-project-body {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }
  .atl-project-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
  }
  .atl-project-title {
    font-size: 1.25rem;
    color: var(--atl-text);
  }
  .atl-project-arrow {
    font-family: var(--atl-font-mono);
    font-size: 0.95rem;
    color: var(--atl-text-muted);
    transition: transform 0.3s ease, color 0.3s ease;
  }
  .atl-project:hover .atl-project-arrow {
    transform: translate(3px, -3px);
    color: var(--atl-primary);
  }
  .atl-project-desc {
    color: var(--atl-text-muted);
    font-size: 0.95rem;
    line-height: 1.6;
  }
  .atl-project-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.2rem;
  }
  .atl-project-tag {
    font-family: var(--atl-font-mono);
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--atl-text-muted);
    padding: 0.3rem 0.55rem;
    border: 1px solid var(--atl-border-soft);
    border-radius: var(--atl-radius);
  }

  /* ─── Education ─── */
  .atl-edu-list {
    display: flex;
    flex-direction: column;
  }
  .atl-edu-item {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    gap: clamp(1.5rem, 4vw, 3.5rem);
    padding: clamp(1.5rem, 3vw, 2rem) 0;
    border-top: 1px solid var(--atl-border-soft);
  }
  .atl-edu-meta {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .atl-edu-year {
    font-family: var(--atl-font-heading);
    font-size: 1.55rem;
    color: var(--atl-text);
  }
  .atl-edu-range {
    font-family: var(--atl-font-mono);
    font-size: 0.74rem;
    text-transform: uppercase;
    letter-spacing: 0.14em;
    color: var(--atl-text-muted);
  }
  .atl-edu-degree {
    font-size: 1.25rem;
    color: var(--atl-text);
    margin-bottom: 0.25rem;
  }
  .atl-edu-field { color: var(--atl-text-muted); }
  .atl-edu-school {
    color: var(--atl-text-muted);
    font-size: 0.95rem;
    margin-bottom: 0.5rem;
  }
  .atl-edu-location { opacity: 0.8; }
  .atl-edu-grade {
    font-family: var(--atl-font-mono);
    font-size: 0.8rem;
    color: var(--atl-text-muted);
    margin-bottom: 0.5rem;
  }
  .atl-edu-desc {
    color: var(--atl-text-muted);
    line-height: 1.65;
    max-width: 60ch;
  }

  /* ─── Awards ─── */
  .atl-awards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 1.25rem;
  }
  .atl-award {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    padding: 1.5rem;
    border: 1px solid var(--atl-border-soft);
    border-radius: var(--atl-radius);
    background: var(--atl-surface);
    transition: border-color 0.3s ease, transform 0.3s ease;
  }
  .atl-award:hover {
    border-color: var(--atl-border);
    transform: translateY(-2px);
  }
  .atl-award-kind {
    font-family: var(--atl-font-mono);
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.16em;
    color: var(--atl-primary);
  }
  .atl-award-title {
    font-size: 1.1rem;
    color: var(--atl-text);
    line-height: 1.3;
  }
  .atl-award-arrow {
    font-family: var(--atl-font-mono);
    font-size: 0.85rem;
    color: var(--atl-text-muted);
  }
  .atl-award-issuer {
    color: var(--atl-text-muted);
    font-size: 0.9rem;
  }
  .atl-award-desc {
    color: var(--atl-text-muted);
    font-size: 0.9rem;
    line-height: 1.55;
  }
  .atl-award-date {
    font-family: var(--atl-font-mono);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.14em;
    color: var(--atl-text-muted);
    margin-top: 0.2rem;
  }

  /* ─── Quotes ─── */
  .atl-quotes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 1.5rem;
  }
  .atl-quote {
    margin: 0;
    padding: 2rem;
    border: 1px solid var(--atl-border-soft);
    border-radius: var(--atl-radius);
    background: var(--atl-surface);
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    position: relative;
  }
  .atl-quote-mark {
    font-family: var(--atl-font-heading);
    font-size: 3rem;
    line-height: 1;
    color: var(--atl-primary);
    opacity: 0.4;
    height: 1.5rem;
  }
  .atl-quote-text {
    margin: 0;
    font-family: var(--atl-font-heading);
    font-style: italic;
    font-size: 1.1rem;
    line-height: 1.55;
    color: var(--atl-text);
  }
  .atl-quote-author {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding-top: 1rem;
    border-top: 1px solid var(--atl-border-soft);
  }
  .atl-quote-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
  }
  .atl-quote-author-meta {
    display: flex;
    flex-direction: column;
  }
  .atl-quote-name {
    font-size: 0.9rem;
    color: var(--atl-text);
    font-weight: 500;
  }
  .atl-quote-role {
    font-size: 0.8rem;
    color: var(--atl-text-muted);
  }

  /* ─── Contact ─── */
  .atl-contact {
    padding: clamp(5rem, 12vw, 9rem) 0;
    text-align: center;
  }
  .atl-contact-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
    max-width: 720px;
    margin: 0 auto;
  }
  .atl-contact-title {
    font-size: clamp(2.2rem, 6vw, 4.5rem);
    line-height: 1.05;
    word-break: break-word;
  }
  .atl-contact-email {
    background-image: linear-gradient(to bottom, transparent 95%, currentColor 95%);
    background-repeat: no-repeat;
    background-size: 100% 100%;
    transition: background-size 0.4s cubic-bezier(0.65,0,0.05,1);
  }
  .atl-contact-email:hover {
    background-size: 100% 92%;
  }
  .atl-contact-tagline {
    color: var(--atl-text-muted);
    font-size: 1.05rem;
    max-width: 45ch;
    margin-top: 0.5rem;
  }
  .atl-contact-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 1rem;
    justify-content: center;
  }
  .atl-social-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 1.75rem;
    padding-top: 1.75rem;
    border-top: 1px solid var(--atl-border-soft);
    width: 100%;
  }
  .atl-social-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 0.95rem;
    border: 1px solid var(--atl-border-soft);
    border-radius: var(--atl-radius);
    font-size: 0.82rem;
    color: var(--atl-text-muted);
    text-transform: capitalize;
    transition: color 0.25s ease, border-color 0.25s ease, background 0.25s ease;
  }
  .atl-social-link:hover {
    color: var(--atl-text);
    border-color: var(--atl-border);
    background: color-mix(in oklab, var(--atl-text) 3%, transparent);
  }

  /* ─── Footer ─── */
  .atl-footer {
    border-top: 1px solid var(--atl-border-soft);
    padding: 2rem clamp(1.25rem, 5vw, 3rem);
    margin-top: 2rem;
  }
  .atl-footer-inner {
    max-width: 1240px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    font-size: 0.82rem;
    color: var(--atl-text-muted);
  }
  .atl-footer-mark {
    color: var(--atl-primary);
    font-size: 1rem;
  }
  .atl-footer-text {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .atl-footer-sep { opacity: 0.5; }
  .atl-footer-top {
    font-family: var(--atl-font-mono);
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.14em;
  }
  .atl-footer-top:hover { color: var(--atl-text); }

  /* ─── Responsive ─── */
  @media (max-width: 880px) {
    .atl-nav-links { display: none; }
    .atl-menu-btn { display: inline-flex; }
    .atl-hero-grid { grid-template-columns: 1fr; }
    .atl-hero-visual { justify-content: flex-start; }
    .atl-avatar-frame { width: min(100%, 320px); }
    .atl-about-grid { grid-template-columns: 1fr; }
    .atl-timeline-item, .atl-edu-item { grid-template-columns: 1fr; gap: 1rem; }
    .atl-timeline-meta, .atl-edu-meta { flex-direction: row; align-items: baseline; gap: 0.75rem; }
    .atl-section-title { font-size: clamp(1.75rem, 6vw, 2.5rem); }
  }

  /* Viewport-aware (preview) */
  .atl-viewport-mobile .atl-nav-links { display: none; }
  .atl-viewport-mobile .atl-menu-btn { display: inline-flex; }
  .atl-viewport-mobile .atl-hero-grid { grid-template-columns: 1fr; }
  .atl-viewport-mobile .atl-about-grid { grid-template-columns: 1fr; }
  .atl-viewport-mobile .atl-timeline-item,
  .atl-viewport-mobile .atl-edu-item { grid-template-columns: 1fr; gap: 1rem; }
`;
