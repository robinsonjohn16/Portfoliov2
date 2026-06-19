"use client";

import Image from "next/image";
import { useEffect } from "react";
import AuroraNav from "./_layout";
import { getTemplateIcon, SOCIAL_ORDER } from "@/lib/template-icons";

/* ─────────────────────────── helpers ─────────────────────────── */

function initials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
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
    location: item?.location || "",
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
    startDate: item?.startDate || "",
    endDate: item?.endDate || "",
    technologies: Array.isArray(item?.technologies) ? item.technologies : [],
  };
}

/* ─────────────────────────── defaults ─────────────────────────── */

const DEFAULT_CUSTOMIZATION = {
  primaryColor: "#7c3aed",
  secondaryColor: "#06b6d4",
  backgroundColor: "#ffffff",
  textColor: "#0b1020",
  textMutedColor: "#5b6477",
  borderRadius: "18px",
  headingFont: "",
  bodyFont: "",
  fontSize: "16",
  logoUrl: "",
  faviconUrl: "",
};

/* ════════════════════════ MAIN COMPONENT ════════════════════════ */

export default function AuroraTemplate({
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
  const faviconUrl = c.faviconUrl || c.logoUrl || profile?.avatar || "";
  const headingFontStack = c.headingFont ? `'${c.headingFont}', ` : "";
  const bodyFontStack = c.bodyFont ? `'${c.bodyFont}', ` : "";

  const customVars = `
    :root {
      --au-primary:    ${c.primaryColor};
      --au-secondary:  ${c.secondaryColor};
      --au-bg:         ${c.backgroundColor};
      --au-ink:        ${c.textColor};
      --au-ink-soft:   ${c.textMutedColor};
      --au-radius:     ${c.borderRadius || "18px"};
      --au-font-h:     ${headingFontStack}"Space Grotesk", ui-sans-serif, system-ui, sans-serif;
      --au-font-b:     ${bodyFontStack}"Inter", ui-sans-serif, system-ui, sans-serif;
      --au-font-size:  ${c.fontSize ? c.fontSize + "px" : "16px"};
    }
  `;

  const normalizedExperience = experience.map(normalizeExperience);
  const normalizedEducation = education.map(normalizeEducation);
  const normalizedProjects = projects.map(normalizeProject);

  const skillsByCategory: Record<string, Array<{ name?: string; level?: string; category?: string }>> = skills.reduce((acc: any, skill: any) => {
    const category = (skill?.category || "General").trim() || "General";
    if (!acc[category]) acc[category] = [];
    acc[category].push(skill);
    return acc;
  }, {});

  const hasSocial = Object.entries(socialLinks).some(([k, v]) => k !== "customLinks" && Boolean(v));
  const hasCustomLinks = Array.isArray(socialLinks?.customLinks) && socialLinks.customLinks.length > 0;
  const hasTestimonials = Array.isArray(testimonials) && testimonials.length > 0;
  const hasAwards = certifications.length > 0 || achievements.length > 0;

  const navLinks = [
    { id: "about", label: "About" },
    ...(skills.length ? [{ id: "skills", label: "Skills" }] : []),
    ...(normalizedProjects.length ? [{ id: "projects", label: "Work" }] : []),
    ...(normalizedExperience.length ? [{ id: "experience", label: "Experience" }] : []),
    ...(normalizedEducation.length ? [{ id: "education", label: "Education" }] : []),
    ...(hasTestimonials ? [{ id: "testimonials", label: "Voices" }] : []),
    { id: "contact", label: "Contact" },
  ];

  const previewClass =
    previewViewport === "mobile"
      ? " au-preview-mobile"
      : previewViewport === "tablet"
        ? " au-preview-tablet"
        : "";

  useEffect(() => {
    if (!faviconUrl || typeof document === "undefined") return;
    const ensureIcon = (selector: string, rel: string) => {
      let link = document.head.querySelector(selector) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement("link");
        link.rel = rel;
        document.head.appendChild(link);
      }
      link.href = faviconUrl;
    };
    ensureIcon('link[rel="icon"]', "icon");
    ensureIcon('link[rel="shortcut icon"]', "shortcut icon");
    ensureIcon('link[rel="apple-touch-icon"]', "apple-touch-icon");
  }, [faviconUrl]);

  const heroStats = [
    about.yearsOfExperience ? { num: `${about.yearsOfExperience}+`, label: "Years" } : null,
    normalizedProjects.length ? { num: `${normalizedProjects.length}+`, label: "Projects" } : null,
    normalizedExperience.length ? { num: `${normalizedExperience.length}`, label: "Roles" } : null,
  ].filter(Boolean) as { num: string; label: string }[];

  return (
    <div className={`au-root${isDarkMode ? " au-dark" : ""}${previewClass}`}>
      <style>{AURORA_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: customVars }} />

      <AuroraNav
        navLinks={navLinks}
        name={profile.name?.split(" ")[0] || "Portfolio"}
        logoUrl={c.logoUrl}
        email={profile.email}
      />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="au-hero" id="hero" data-au-section="hero">
        <div className="au-aurora-bg" aria-hidden="true">
          <div className="au-aurora-blob au-blob-1" />
          <div className="au-aurora-blob au-blob-2" />
          <div className="au-aurora-blob au-blob-3" />
          <div className="au-grid-overlay" />
        </div>

        <div className="au-shell au-hero-grid">
          <div className="au-hero-copy">
            <span className="au-status-pill">
              <span className="au-status-dot" />
              {profile.availability || "Available for new projects"}
            </span>

            <h1 className="au-hero-title">
              <span className="au-hero-greeting">Hi, I'm {profile.name?.split(" ")[0] || "there"}.</span>
              <span className="au-hero-headline">
                I build <span className="au-grad-text">beautiful</span><br />
                {profile.headline || "digital experiences"}.
              </span>
            </h1>

            <p className="au-hero-sub">
              {profile.tagline || about.summary || about.bio || "A passionate creator focused on shipping thoughtful, well-crafted products that people love to use."}
            </p>

            <div className="au-hero-actions">
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="au-btn au-btn-primary">
                  Get in touch
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </a>
              )}
              {normalizedProjects.length > 0 && (
                <a href="#projects" className="au-btn au-btn-ghost">
                  View work
                </a>
              )}
              {profile.resumeUrl && (
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="au-btn au-btn-ghost">
                  Resume
                </a>
              )}
            </div>

            {hasSocial && (
              <div className="au-hero-socials">
                {SOCIAL_ORDER.map((key) =>
                  (socialLinks as any)[key] ? (
                    <a
                      key={key}
                      href={(socialLinks as any)[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="au-social-icon"
                      aria-label={key}
                    >
                      {getTemplateIcon(key, { size: 18 })}
                    </a>
                  ) : null
                )}
              </div>
            )}
          </div>

          <div className="au-hero-visual">
            <div className="au-photo-frame">
              <div className="au-photo-glow" />
              <div className="au-photo-inner">
                {profile.avatar ? (
                  <Image
                    src={profile.avatar}
                    alt={profile.name || "Profile"}
                    fill
                    className="au-photo"
                    unoptimized
                  />
                ) : (
                  <div className="au-photo-fallback">{initials(profile.name || "YN")}</div>
                )}
              </div>
              <div className="au-photo-badge">
                <span className="au-photo-badge-dot" />
                Online
              </div>
            </div>

            {heroStats.length > 0 && (
              <div className="au-hero-stats">
                {heroStats.map((s, i) => (
                  <div key={i} className="au-hero-stat">
                    <span className="au-hero-stat-num">{s.num}</span>
                    <span className="au-hero-stat-label">{s.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="au-marquee" aria-hidden="true">
          <div className="au-marquee-track">
            {Array.from({ length: 2 }).map((_, m) => (
              <div key={m} className="au-marquee-group">
                {["Design Systems", "•", "Web Apps", "•", "UI/UX", "•", "Product", "•", "Engineering", "•", "Performance", "•"].map((w, i) => (
                  <span key={`${m}-${i}`}>{w}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="au-main">
        {/* ── About ─────────────────────────────────────────── */}
        {(about.summary || about.description || about.bio || (about.highlights && about.highlights.length > 0)) && (
          <section className="au-section" id="about" data-au-section="about">
            <header className="au-section-head">
              <span className="au-eyebrow">01 — About</span>
              <h2 className="au-section-title">A little about me</h2>
            </header>

            <div className="au-about-grid">
              <div className="au-about-text">
                {about.summary && <p className="au-lead">{about.summary || about.bio}</p>}
                {about.description && <p className="au-soft">{about.description}</p>}
              </div>

              {Array.isArray(about.highlights) && about.highlights.length > 0 && (
                <ul className="au-highlights">
                  {about.highlights.filter(Boolean).map((h: string, i: number) => (
                    <li key={i} className="au-highlight">
                      <span className="au-highlight-check">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* ── Skills ────────────────────────────────────────── */}
        {skills.length > 0 && (
          <section className="au-section" id="skills" data-au-section="skills">
            <header className="au-section-head">
              <span className="au-eyebrow">02 — Skills</span>
              <h2 className="au-section-title">What I work with</h2>
            </header>

            <div className="au-skills">
              {Object.entries(skillsByCategory).map(([category, items]) => (
                <div key={category} className="au-skill-card">
                  <h3 className="au-skill-card-title">{category}</h3>
                  <div className="au-skill-tags">
                    {items.map((s, i) => (
                      <span key={`${category}-${i}`} className="au-skill-tag">
                        {s.name}
                        {s.level && <span className="au-skill-level">{s.level}</span>}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Projects ──────────────────────────────────────── */}
        {normalizedProjects.length > 0 && (
          <section className="au-section" id="projects" data-au-section="projects">
            <header className="au-section-head">
              <span className="au-eyebrow">03 — Selected Work</span>
              <h2 className="au-section-title">Things I've built</h2>
            </header>

            <div className="au-projects">
              {normalizedProjects.map((p, idx) => (
                <article key={idx} className={`au-project ${p.featured ? "au-project-featured" : ""}`}>
                  <div className="au-project-media">
                    {p.image ? (
                      <Image src={p.image} alt={p.title || "Project"} fill className="au-project-img" unoptimized />
                    ) : (
                      <div className="au-project-placeholder">
                        <span>{initials(p.title) || "PR"}</span>
                      </div>
                    )}
                    <div className="au-project-overlay">
                      {p.liveUrl && (
                        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="au-project-action" aria-label="Open live site">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                        </a>
                      )}
                      {p.githubUrl && (
                        <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="au-project-action" aria-label="View source on GitHub">
                          {getTemplateIcon("github", { size: 18 })}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="au-project-body">
                    <div className="au-project-meta-row">
                      {p.featured && <span className="au-project-badge">Featured</span>}
                      {(p.startDate || p.endDate) && (
                        <span className="au-project-year">
                          {formatDate(p.startDate)}{p.startDate && p.endDate ? " — " : ""}{formatDate(p.endDate)}
                        </span>
                      )}
                    </div>
                    <h3 className="au-project-title">{p.title || "Untitled project"}</h3>
                    {p.description && <p className="au-project-desc">{p.description}</p>}
                    {p.technologies.length > 0 && (
                      <div className="au-project-tags">
                        {p.technologies.map((t: string, i: number) => (
                          <span key={i} className="au-project-tag">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ── Experience ────────────────────────────────────── */}
        {normalizedExperience.length > 0 && (
          <section className="au-section" id="experience" data-au-section="experience">
            <header className="au-section-head">
              <span className="au-eyebrow">04 — Experience</span>
              <h2 className="au-section-title">Where I've worked</h2>
            </header>

            <div className="au-timeline">
              {normalizedExperience.map((job, idx) => (
                <div key={idx} className="au-tl-item">
                  <div className="au-tl-marker">
                    <span className="au-tl-dot" />
                  </div>
                  <div className="au-tl-card">
                    <div className="au-tl-head">
                      <h3 className="au-tl-role">{job.role}</h3>
                      <span className="au-tl-date">
                        {job.period || `${formatDate(job.startDate)} — ${job.currentlyWorking ? "Present" : formatDate(job.endDate)}`}
                      </span>
                    </div>
                    <p className="au-tl-company">
                      {job.company}
                      {job.location ? ` · ${job.location}` : ""}
                    </p>
                    {job.description && <p className="au-tl-desc">{job.description}</p>}
                    {job.achievements && job.achievements.length > 0 && (
                      <ul className="au-tl-achievements">
                        {job.achievements.filter(Boolean).map((a: string, i: number) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Education + Awards ────────────────────────────── */}
        {(normalizedEducation.length > 0 || hasAwards) && (
          <section className="au-section" id="education" data-au-section="education">
            <header className="au-section-head">
              <span className="au-eyebrow">05 — Background</span>
              <h2 className="au-section-title">Education & recognition</h2>
            </header>

            <div className="au-edu-grid">
              {normalizedEducation.length > 0 && (
                <div className="au-edu-col">
                  <h3 className="au-col-title">Education</h3>
                  <div className="au-edu-list">
                    {normalizedEducation.map((edu, idx) => (
                      <div key={idx} className="au-edu-item">
                        <span className="au-edu-date">
                          {edu.period || `${formatDate(edu.startDate)} — ${formatDate(edu.endDate)}`}
                        </span>
                        <h4 className="au-edu-degree">{edu.degree}{edu.field ? ` in ${edu.field}` : ""}</h4>
                        <p className="au-edu-school">{edu.institution}</p>
                        {edu.grade && <p className="au-edu-meta">Grade: {edu.grade}</p>}
                        {edu.description && <p className="au-edu-desc">{edu.description}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasAwards && (
                <div className="au-edu-col">
                  <h3 className="au-col-title">Awards & Certifications</h3>
                  <div className="au-awards-list">
                    {certifications.map((cert: any, i: number) => (
                      <div key={`cert-${i}`} className="au-award-item">
                        <span className="au-award-icon">★</span>
                        <div>
                          <h4 className="au-award-title">{cert.title}</h4>
                          {cert.issuer && <p className="au-award-meta">{cert.issuer}</p>}
                        </div>
                      </div>
                    ))}
                    {achievements.map((ach: any, i: number) => (
                      <div key={`ach-${i}`} className="au-award-item">
                        <span className="au-award-icon">✦</span>
                        <div>
                          <h4 className="au-award-title">{ach.title}</h4>
                          {ach.organization && <p className="au-award-meta">{ach.organization}</p>}
                          {ach.description && <p className="au-award-desc">{ach.description}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── Testimonials ──────────────────────────────────── */}
        {hasTestimonials && (
          <section className="au-section" id="testimonials" data-au-section="testimonials">
            <header className="au-section-head">
              <span className="au-eyebrow">06 — Voices</span>
              <h2 className="au-section-title">Kind words</h2>
            </header>

            <div className="au-testimonials">
              {testimonials.map((t: any, idx: number) => (
                <article key={idx} className="au-testimonial">
                  <span className="au-quote-mark">"</span>
                  <p className="au-testimonial-msg">{t.message}</p>
                  <footer className="au-testimonial-foot">
                    {t.avatar ? (
                      <Image src={t.avatar} alt={t.name || "Reviewer"} width={44} height={44} className="au-testimonial-avatar" unoptimized />
                    ) : (
                      <div className="au-testimonial-avatar au-testimonial-avatar-fallback">{initials(t.name || "U")}</div>
                    )}
                    <div>
                      <p className="au-testimonial-name">{t.name}</p>
                      <p className="au-testimonial-role">
                        {t.role || ""}{t.company ? `, ${t.company}` : ""}
                      </p>
                    </div>
                  </footer>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ── Contact ───────────────────────────────────────── */}
        <section className="au-section au-contact" id="contact" data-au-section="contact">
          <div className="au-contact-card">
            <span className="au-eyebrow au-eyebrow-light">07 — Contact</span>
            <h2 className="au-contact-title">
              Let's create something <span className="au-grad-text">extraordinary</span> together.
            </h2>
            <p className="au-contact-sub">
              I'm currently {profile.availability ? profile.availability.toLowerCase() : "open to work"}. The fastest way to reach me is by email — I'll get back within a day.
            </p>

            <div className="au-contact-actions">
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="au-btn au-btn-primary au-btn-lg">
                  {profile.email}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </a>
              )}
              {profile.phone && (
                <a href={`tel:${profile.phone}`} className="au-btn au-btn-ghost au-btn-lg">
                  {profile.phone}
                </a>
              )}
            </div>

            {(hasSocial || hasCustomLinks) && (
              <div className="au-contact-socials">
                {SOCIAL_ORDER.map((key) =>
                  (socialLinks as any)[key] ? (
                    <a
                      key={key}
                      href={(socialLinks as any)[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="au-contact-social"
                    >
                      {getTemplateIcon(key, { size: 18 })}
                      <span>{key}</span>
                    </a>
                  ) : null
                )}
                {hasCustomLinks &&
                  socialLinks.customLinks.map((link: any, idx: number) =>
                    link?.url ? (
                      <a key={`custom-${idx}`} href={link.url} target="_blank" rel="noopener noreferrer" className="au-contact-social">
                        <span>{link.label || "Link"}</span>
                      </a>
                    ) : null
                  )}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="au-footer">
        <div className="au-shell au-footer-row">
          <p className="au-footer-name">© {new Date().getFullYear()} {profile.name || "Portfolio"}.</p>
          <p className="au-footer-meta">Crafted with care · Aurora template</p>
        </div>
      </footer>
    </div>
  );
}

/* ══════════════════════════ SCOPED CSS ══════════════════════════ */

const AURORA_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700;800&display=swap');

  .au-root {
    font-family: var(--au-font-b);
    font-size: var(--au-font-size);
    color: var(--au-ink);
    background: var(--au-bg);
    line-height: 1.6;
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
    position: relative;
    overflow-x: hidden;
  }
  .au-root *, .au-root *::before, .au-root *::after { box-sizing: border-box; }
  .au-root h1, .au-root h2, .au-root h3, .au-root h4 {
    font-family: var(--au-font-h);
    letter-spacing: -0.02em;
    line-height: 1.1;
    margin: 0;
    font-weight: 700;
  }
  .au-root p { margin: 0; }
  .au-root a { color: inherit; text-decoration: none; transition: all .2s ease; }
  .au-root ul { margin: 0; padding: 0; list-style: none; }

  .au-shell { width: min(1180px, 92vw); margin: 0 auto; }

  /* ─────────── NAV ─────────── */
  .au-nav {
    position: sticky; top: 0; z-index: 100;
    background: transparent;
    transition: background .4s ease, backdrop-filter .4s ease, border-color .4s ease;
    border-bottom: 1px solid transparent;
  }
  .au-nav-scrolled {
    background: color-mix(in oklab, var(--au-bg) 78%, transparent);
    backdrop-filter: saturate(180%) blur(16px);
    -webkit-backdrop-filter: saturate(180%) blur(16px);
    border-bottom: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
  }
  .au-nav-progress {
    position: absolute; left: 0; right: 0; bottom: 0;
    height: 2px;
    background: linear-gradient(90deg, var(--au-primary), var(--au-secondary));
    transform-origin: left center;
    transform: scaleX(0);
    transition: transform .15s linear;
  }
  .au-nav-shell {
    width: min(1180px, 92vw);
    margin: 0 auto;
    height: 72px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 1.5rem;
  }
  .au-brand {
    display: inline-flex; align-items: center; gap: .65rem;
    font-family: var(--au-font-h);
    font-weight: 700;
    font-size: 1.05rem;
    color: var(--au-ink);
  }
  .au-brand-logo { width: 36px; height: 36px; border-radius: 10px; object-fit: cover; }
  .au-brand-mark {
    width: 32px; height: 32px; border-radius: 10px;
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    box-shadow: 0 6px 16px -6px color-mix(in oklab, var(--au-primary) 60%, transparent);
    position: relative;
  }
  .au-brand-mark::after {
    content: ""; position: absolute; inset: 4px;
    background: var(--au-bg); border-radius: 6px;
  }
  .au-brand-name { letter-spacing: -0.01em; }
  .au-nav-links {
    display: flex; gap: 2rem;
  }
  .au-nav-link {
    font-size: .92rem;
    font-weight: 500;
    color: var(--au-ink-soft);
    position: relative;
    padding: .25rem 0;
  }
  .au-nav-link::after {
    content: ""; position: absolute; left: 0; right: 0; bottom: -4px;
    height: 2px; border-radius: 2px;
    background: linear-gradient(90deg, var(--au-primary), var(--au-secondary));
    transform: scaleX(0); transform-origin: left center;
    transition: transform .25s ease;
  }
  .au-nav-link:hover, .au-nav-link.au-active { color: var(--au-ink); }
  .au-nav-link.au-active::after { transform: scaleX(1); }
  .au-nav-cta-wrap { display: flex; align-items: center; gap: .75rem; }
  .au-nav-cta {
    display: inline-flex; align-items: center; gap: .5rem;
    padding: .6rem 1.05rem; border-radius: 99px;
    background: var(--au-ink); color: var(--au-bg);
    font-size: .88rem; font-weight: 600;
    transition: transform .25s ease, box-shadow .25s ease, background .25s ease;
  }
  .au-nav-cta:hover {
    transform: translateY(-1px);
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    color: #fff;
    box-shadow: 0 10px 24px -10px color-mix(in oklab, var(--au-primary) 60%, transparent);
  }

  .au-burger {
    display: none;
    align-items: center; justify-content: center;
    width: 40px; height: 40px;
    background: transparent;
    border: 1px solid color-mix(in oklab, var(--au-ink) 12%, transparent);
    border-radius: 10px;
    position: relative;
    cursor: pointer;
    flex-shrink: 0;
  }
  .au-burger span {
    position: absolute; left: 9px;
    width: 20px; height: 2px;
    background: var(--au-ink);
    border-radius: 2px;
    transition: .35s ease;
  }
  .au-burger span:nth-child(1) { top: 13px; }
  .au-burger span:nth-child(2) { top: 19px; }
  .au-burger span:nth-child(3) { top: 25px; }
  .au-burger-open span:nth-child(1) { transform: translateY(6px) rotate(45deg); }
  .au-burger-open span:nth-child(2) { opacity: 0; }
  .au-burger-open span:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }

  @keyframes au-fade-in { from { opacity: 0; } to { opacity: 1; } }

  /* ─────────── HERO ─────────── */
  .au-hero { position: relative; padding: 4rem 0 0; overflow: hidden; }
  .au-aurora-bg { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
  .au-aurora-blob {
    position: absolute; border-radius: 50%; filter: blur(120px); opacity: .35;
    animation: au-float 18s ease-in-out infinite alternate;
  }
  .au-blob-1 { width: 540px; height: 540px; background: var(--au-primary); top: -180px; right: -120px; }
  .au-blob-2 { width: 460px; height: 460px; background: var(--au-secondary); bottom: -200px; left: -120px; animation-delay: -6s; }
  .au-blob-3 { width: 360px; height: 360px; background: color-mix(in oklab, var(--au-primary) 60%, var(--au-secondary)); top: 30%; left: 35%; opacity: .2; animation-delay: -10s; }
  @keyframes au-float {
    0% { transform: translate(0,0) scale(1); }
    50% { transform: translate(30px,40px) scale(1.05); }
    100% { transform: translate(-20px,20px) scale(0.95); }
  }
  .au-grid-overlay {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(color-mix(in oklab, var(--au-ink) 4%, transparent) 1px, transparent 1px),
      linear-gradient(90deg, color-mix(in oklab, var(--au-ink) 4%, transparent) 1px, transparent 1px);
    background-size: 64px 64px;
    mask-image: radial-gradient(ellipse at center, #000 30%, transparent 75%);
    -webkit-mask-image: radial-gradient(ellipse at center, #000 30%, transparent 75%);
  }

  .au-hero-grid {
    position: relative; z-index: 1;
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    gap: 4rem;
    align-items: center;
    padding: 4rem 0 5rem;
  }

  .au-status-pill {
    display: inline-flex; align-items: center; gap: .55rem;
    padding: .4rem .9rem; border-radius: 99px;
    background: color-mix(in oklab, var(--au-ink) 5%, transparent);
    border: 1px solid color-mix(in oklab, var(--au-ink) 10%, transparent);
    font-size: .82rem; font-weight: 500;
    color: var(--au-ink);
  }
  .au-status-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 0 4px color-mix(in oklab, #10b981 25%, transparent);
    animation: au-pulse 2s ease-in-out infinite;
  }
  @keyframes au-pulse {
    0%, 100% { box-shadow: 0 0 0 4px color-mix(in oklab, #10b981 25%, transparent); }
    50% { box-shadow: 0 0 0 8px color-mix(in oklab, #10b981 5%, transparent); }
  }

  .au-hero-title { margin: 1.4rem 0 1.25rem; }
  .au-hero-greeting {
    display: block;
    font-size: 1.05rem;
    font-weight: 500;
    color: var(--au-ink-soft);
    font-family: var(--au-font-b);
    letter-spacing: 0;
    margin-bottom: .85rem;
  }
  .au-hero-headline {
    display: block;
    font-size: clamp(2.4rem, 5vw, 4.2rem);
    font-weight: 800;
    line-height: 1.05;
  }
  .au-grad-text {
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .au-hero-sub {
    font-size: 1.1rem;
    color: var(--au-ink-soft);
    max-width: 540px;
    line-height: 1.65;
  }
  .au-hero-actions {
    display: flex; flex-wrap: wrap; gap: .75rem;
    margin: 2rem 0 1.75rem;
  }

  .au-btn {
    display: inline-flex; align-items: center; gap: .55rem;
    padding: .8rem 1.25rem; border-radius: 99px;
    font-size: .92rem; font-weight: 600;
    transition: transform .25s ease, box-shadow .25s ease, background .25s ease, color .25s ease, border-color .25s ease;
    border: 1px solid transparent;
    cursor: pointer;
  }
  .au-btn-lg { padding: 1rem 1.5rem; font-size: 1rem; }
  .au-btn-primary {
    background: var(--au-ink);
    color: var(--au-bg);
  }
  .au-btn-primary:hover {
    transform: translateY(-2px);
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    color: #fff;
    box-shadow: 0 16px 32px -16px color-mix(in oklab, var(--au-primary) 70%, transparent);
  }
  .au-btn-ghost {
    background: color-mix(in oklab, var(--au-ink) 5%, transparent);
    color: var(--au-ink);
    border-color: color-mix(in oklab, var(--au-ink) 10%, transparent);
  }
  .au-btn-ghost:hover {
    transform: translateY(-2px);
    background: color-mix(in oklab, var(--au-ink) 8%, transparent);
    border-color: color-mix(in oklab, var(--au-ink) 22%, transparent);
  }

  .au-hero-socials { display: flex; gap: .6rem; }
  .au-social-icon {
    width: 40px; height: 40px;
    display: inline-flex; align-items: center; justify-content: center;
    border-radius: 12px;
    background: color-mix(in oklab, var(--au-ink) 5%, transparent);
    border: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    color: var(--au-ink-soft);
  }
  .au-social-icon:hover {
    color: #fff;
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    border-color: transparent;
    transform: translateY(-2px);
  }

  /* Hero visual */
  .au-hero-visual {
    position: relative;
    display: flex; flex-direction: column; align-items: center; gap: 2rem;
  }
  .au-photo-frame {
    position: relative;
    width: min(420px, 100%);
    aspect-ratio: 4/5;
  }
  .au-photo-glow {
    position: absolute; inset: -20px;
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    filter: blur(40px);
    opacity: .35;
    border-radius: 32px;
    z-index: 0;
  }
  .au-photo-inner {
    position: relative;
    width: 100%; height: 100%;
    border-radius: 28px;
    overflow: hidden;
    background: color-mix(in oklab, var(--au-ink) 5%, transparent);
    border: 1px solid color-mix(in oklab, var(--au-ink) 10%, transparent);
    z-index: 1;
  }
  .au-photo { object-fit: cover; }
  .au-photo-fallback {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    font-family: var(--au-font-h);
    font-size: 5rem; font-weight: 800;
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    color: #fff;
  }
  .au-photo-badge {
    position: absolute; right: -10px; bottom: 24px;
    z-index: 2;
    display: inline-flex; align-items: center; gap: .45rem;
    padding: .55rem .9rem; border-radius: 99px;
    background: var(--au-bg);
    box-shadow: 0 12px 32px -10px rgba(0,0,0,.18);
    font-size: .82rem; font-weight: 600;
    border: 1px solid color-mix(in oklab, var(--au-ink) 10%, transparent);
  }
  .au-photo-badge-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 0 3px color-mix(in oklab, #10b981 25%, transparent);
  }

  .au-hero-stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: .75rem;
    width: 100%;
  }
  .au-hero-stat {
    padding: 1rem;
    border-radius: 16px;
    background: color-mix(in oklab, var(--au-ink) 4%, transparent);
    border: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    display: flex; flex-direction: column; gap: .25rem;
    text-align: center;
  }
  .au-hero-stat-num {
    font-family: var(--au-font-h);
    font-size: 1.5rem; font-weight: 800;
    color: var(--au-ink);
  }
  .au-hero-stat-label {
    font-size: .78rem;
    text-transform: uppercase;
    letter-spacing: .08em;
    color: var(--au-ink-soft);
  }

  /* Marquee */
  .au-marquee {
    overflow: hidden;
    border-top: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    border-bottom: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    padding: 1.25rem 0;
    position: relative; z-index: 1;
    background: color-mix(in oklab, var(--au-ink) 2%, transparent);
  }
  .au-marquee-track {
    display: flex; gap: 2.5rem;
    animation: au-marquee 24s linear infinite;
    width: max-content;
  }
  .au-marquee-group { display: flex; gap: 2.5rem; }
  .au-marquee span {
    font-family: var(--au-font-h);
    font-size: 1.15rem; font-weight: 600;
    color: var(--au-ink-soft);
    white-space: nowrap;
  }
  @keyframes au-marquee {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }

  /* ─────────── MAIN / SECTIONS ─────────── */
  .au-main { width: min(1180px, 92vw); margin: 0 auto; }
  .au-section { padding: 6rem 0; }
  .au-section-head { margin-bottom: 3rem; max-width: 720px; }
  .au-eyebrow {
    display: inline-block;
    font-family: var(--au-font-h);
    font-size: .82rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: .12em;
    color: var(--au-primary);
    margin-bottom: 1rem;
  }
  .au-eyebrow-light { color: color-mix(in oklab, var(--au-primary) 80%, white); }
  .au-section-title {
    font-size: clamp(2rem, 3.5vw, 3rem);
    font-weight: 700;
    color: var(--au-ink);
  }

  /* About */
  .au-about-grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 4rem;
    align-items: start;
  }
  .au-lead {
    font-size: 1.35rem; line-height: 1.5;
    color: var(--au-ink);
    margin-bottom: 1.5rem;
    font-weight: 500;
  }
  .au-soft { color: var(--au-ink-soft); line-height: 1.7; }
  .au-highlights { display: flex; flex-direction: column; gap: .85rem; }
  .au-highlight {
    display: flex; align-items: flex-start; gap: .85rem;
    padding: .85rem 1rem;
    background: color-mix(in oklab, var(--au-ink) 3%, transparent);
    border: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    border-radius: 14px;
    font-size: .95rem;
    color: var(--au-ink);
  }
  .au-highlight-check {
    width: 24px; height: 24px; flex-shrink: 0;
    display: inline-flex; align-items: center; justify-content: center;
    border-radius: 999px;
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    color: #fff;
    margin-top: 1px;
  }

  /* Skills */
  .au-skills {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1.25rem;
  }
  .au-skill-card {
    padding: 1.75rem;
    border-radius: var(--au-radius);
    background: color-mix(in oklab, var(--au-ink) 3%, transparent);
    border: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    transition: transform .3s ease, box-shadow .3s ease, border-color .3s ease;
  }
  .au-skill-card:hover {
    transform: translateY(-4px);
    border-color: color-mix(in oklab, var(--au-primary) 35%, transparent);
    box-shadow: 0 20px 40px -20px color-mix(in oklab, var(--au-primary) 25%, transparent);
  }
  .au-skill-card-title {
    font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem;
    color: var(--au-ink);
  }
  .au-skill-tags { display: flex; flex-wrap: wrap; gap: .5rem; }
  .au-skill-tag {
    display: inline-flex; align-items: center; gap: .35rem;
    padding: .4rem .8rem; border-radius: 99px;
    background: var(--au-bg);
    border: 1px solid color-mix(in oklab, var(--au-ink) 10%, transparent);
    font-size: .85rem; font-weight: 500;
    color: var(--au-ink);
  }
  .au-skill-level {
    font-size: .72rem;
    color: var(--au-ink-soft);
    text-transform: capitalize;
    opacity: .7;
  }

  /* Projects */
  .au-projects {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 1.5rem;
  }
  .au-project {
    border-radius: var(--au-radius);
    overflow: hidden;
    background: var(--au-bg);
    border: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    transition: transform .35s ease, box-shadow .35s ease, border-color .35s ease;
    display: flex; flex-direction: column;
  }
  .au-project:hover {
    transform: translateY(-6px);
    border-color: color-mix(in oklab, var(--au-primary) 30%, transparent);
    box-shadow: 0 28px 60px -20px color-mix(in oklab, var(--au-ink) 18%, transparent);
  }
  .au-project-featured {
    grid-column: span 2;
  }
  .au-project-media {
    position: relative;
    aspect-ratio: 16/10;
    background: color-mix(in oklab, var(--au-ink) 5%, transparent);
    overflow: hidden;
  }
  .au-project-img { object-fit: cover; transition: transform .6s ease; }
  .au-project:hover .au-project-img { transform: scale(1.05); }
  .au-project-placeholder {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    background: linear-gradient(135deg, color-mix(in oklab, var(--au-primary) 15%, var(--au-bg)), color-mix(in oklab, var(--au-secondary) 15%, var(--au-bg)));
    color: var(--au-ink-soft);
    font-family: var(--au-font-h);
    font-size: 3rem; font-weight: 800;
  }
  .au-project-overlay {
    position: absolute; top: 12px; right: 12px;
    display: flex; gap: .5rem;
    opacity: 0; transform: translateY(-6px);
    transition: all .3s ease;
  }
  .au-project:hover .au-project-overlay { opacity: 1; transform: translateY(0); }
  .au-project-action {
    width: 36px; height: 36px;
    display: inline-flex; align-items: center; justify-content: center;
    border-radius: 10px;
    background: rgba(255,255,255,.92);
    color: #0b1020;
    backdrop-filter: blur(6px);
  }
  .au-project-action:hover { background: #fff; transform: scale(1.05); }

  .au-project-body { padding: 1.5rem; display: flex; flex-direction: column; gap: .75rem; flex: 1; }
  .au-project-meta-row {
    display: flex; align-items: center; gap: .65rem;
    font-size: .78rem;
  }
  .au-project-badge {
    padding: .2rem .55rem; border-radius: 99px;
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    color: #fff;
    font-weight: 600;
    text-transform: uppercase; letter-spacing: .06em;
    font-size: .68rem;
  }
  .au-project-year {
    color: var(--au-ink-soft);
    font-weight: 500;
  }
  .au-project-title { font-size: 1.3rem; color: var(--au-ink); }
  .au-project-desc { color: var(--au-ink-soft); font-size: .95rem; line-height: 1.6; }
  .au-project-tags { display: flex; flex-wrap: wrap; gap: .35rem; margin-top: auto; padding-top: .5rem; }
  .au-project-tag {
    padding: .25rem .55rem; border-radius: 6px;
    background: color-mix(in oklab, var(--au-ink) 5%, transparent);
    font-size: .75rem; font-weight: 500;
    color: var(--au-ink-soft);
  }

  /* Timeline */
  .au-timeline { position: relative; padding-left: 1.5rem; }
  .au-timeline::before {
    content: ""; position: absolute; left: 8px; top: 4px; bottom: 0;
    width: 2px;
    background: linear-gradient(180deg,
      color-mix(in oklab, var(--au-primary) 50%, transparent),
      color-mix(in oklab, var(--au-secondary) 50%, transparent),
      transparent);
  }
  .au-tl-item { position: relative; padding: 0 0 2.5rem 1.75rem; }
  .au-tl-item:last-child { padding-bottom: 0; }
  .au-tl-marker { position: absolute; left: -1.5rem; top: 4px; }
  .au-tl-dot {
    display: block;
    width: 18px; height: 18px; border-radius: 50%;
    background: var(--au-bg);
    border: 3px solid var(--au-primary);
    box-shadow: 0 0 0 4px color-mix(in oklab, var(--au-primary) 12%, transparent);
  }
  .au-tl-card {
    padding: 1.5rem;
    background: color-mix(in oklab, var(--au-ink) 3%, transparent);
    border: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    border-radius: var(--au-radius);
    transition: border-color .3s ease, transform .3s ease;
  }
  .au-tl-card:hover { border-color: color-mix(in oklab, var(--au-primary) 30%, transparent); }
  .au-tl-head {
    display: flex; justify-content: space-between; align-items: baseline;
    gap: 1rem; flex-wrap: wrap; margin-bottom: .3rem;
  }
  .au-tl-role { font-size: 1.15rem; color: var(--au-ink); }
  .au-tl-date {
    font-size: .82rem; font-weight: 500;
    color: var(--au-ink-soft);
    padding: .25rem .65rem; border-radius: 6px;
    background: color-mix(in oklab, var(--au-ink) 4%, transparent);
  }
  .au-tl-company { font-weight: 600; color: var(--au-primary); margin-bottom: .75rem; font-size: .95rem; }
  .au-tl-desc { color: var(--au-ink-soft); line-height: 1.65; margin-bottom: .75rem; }
  .au-tl-achievements { display: flex; flex-direction: column; gap: .4rem; }
  .au-tl-achievements li {
    color: var(--au-ink-soft);
    font-size: .9rem;
    padding-left: 1.25rem; position: relative;
  }
  .au-tl-achievements li::before {
    content: ""; position: absolute; left: 0; top: .55rem;
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--au-primary);
  }

  /* Education + Awards */
  .au-edu-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 3rem;
  }
  .au-col-title {
    font-size: .85rem; font-weight: 700;
    text-transform: uppercase; letter-spacing: .12em;
    color: var(--au-ink-soft);
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
  }
  .au-edu-list, .au-awards-list { display: flex; flex-direction: column; gap: 1.5rem; }
  .au-edu-item {
    padding: 1.25rem;
    border-radius: 14px;
    border: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    transition: border-color .3s ease;
  }
  .au-edu-item:hover { border-color: color-mix(in oklab, var(--au-primary) 30%, transparent); }
  .au-edu-date {
    display: inline-block;
    font-size: .78rem; font-weight: 500;
    color: var(--au-ink-soft);
    margin-bottom: .5rem;
  }
  .au-edu-degree { font-size: 1.05rem; color: var(--au-ink); margin-bottom: .2rem; }
  .au-edu-school { color: var(--au-primary); font-weight: 600; font-size: .92rem; margin-bottom: .35rem; }
  .au-edu-meta { font-size: .85rem; color: var(--au-ink-soft); }
  .au-edu-desc { color: var(--au-ink-soft); font-size: .9rem; margin-top: .5rem; line-height: 1.6; }

  .au-award-item {
    display: flex; gap: .85rem;
    padding: 1rem 1.15rem;
    border-radius: 14px;
    background: color-mix(in oklab, var(--au-ink) 3%, transparent);
    border: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
  }
  .au-award-icon {
    width: 36px; height: 36px;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    border-radius: 10px;
    background: linear-gradient(135deg, color-mix(in oklab, var(--au-primary) 20%, transparent), color-mix(in oklab, var(--au-secondary) 20%, transparent));
    color: var(--au-primary);
    font-size: 1.1rem; font-weight: 700;
  }
  .au-award-title { font-size: .98rem; color: var(--au-ink); margin-bottom: .15rem; }
  .au-award-meta { color: var(--au-primary); font-weight: 500; font-size: .85rem; }
  .au-award-desc { color: var(--au-ink-soft); font-size: .85rem; margin-top: .35rem; }

  /* Testimonials */
  .au-testimonials {
    display: grid; gap: 1.5rem;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  }
  .au-testimonial {
    position: relative;
    padding: 2rem;
    border-radius: var(--au-radius);
    background: color-mix(in oklab, var(--au-ink) 3%, transparent);
    border: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    transition: transform .3s ease, border-color .3s ease;
  }
  .au-testimonial:hover {
    transform: translateY(-4px);
    border-color: color-mix(in oklab, var(--au-primary) 30%, transparent);
  }
  .au-quote-mark {
    position: absolute; top: -8px; left: 24px;
    font-family: var(--au-font-h);
    font-size: 5rem; line-height: 1;
    color: var(--au-primary);
    opacity: .25;
  }
  .au-testimonial-msg {
    position: relative; z-index: 1;
    font-size: 1rem; line-height: 1.7;
    color: var(--au-ink);
    margin-bottom: 1.5rem;
  }
  .au-testimonial-foot { display: flex; align-items: center; gap: .85rem; }
  .au-testimonial-avatar {
    width: 44px; height: 44px; border-radius: 50%;
    object-fit: cover;
  }
  .au-testimonial-avatar-fallback {
    display: inline-flex; align-items: center; justify-content: center;
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    color: #fff;
    font-weight: 700;
  }
  .au-testimonial-name { font-weight: 600; color: var(--au-ink); font-size: .95rem; }
  .au-testimonial-role { color: var(--au-ink-soft); font-size: .82rem; }

  /* Contact */
  .au-contact { padding: 6rem 0; }
  .au-contact-card {
    position: relative;
    padding: 4rem 3rem;
    border-radius: 28px;
    overflow: hidden;
    background:
      radial-gradient(circle at 20% 30%, color-mix(in oklab, var(--au-primary) 30%, transparent), transparent 50%),
      radial-gradient(circle at 80% 70%, color-mix(in oklab, var(--au-secondary) 30%, transparent), transparent 50%),
      var(--au-ink);
    color: #fff;
    text-align: center;
  }
  .au-contact-title {
    font-size: clamp(2rem, 4vw, 3.5rem);
    color: #fff;
    margin: .25rem 0 1.25rem;
    max-width: 720px;
    margin-left: auto; margin-right: auto;
  }
  .au-contact-sub {
    color: color-mix(in oklab, white 75%, transparent);
    font-size: 1.05rem;
    max-width: 560px;
    margin: 0 auto 2.25rem;
    line-height: 1.7;
  }
  .au-contact-actions {
    display: flex; flex-wrap: wrap; gap: .75rem;
    justify-content: center;
    margin-bottom: 2.5rem;
  }
  .au-contact-card .au-btn-primary {
    background: #fff; color: var(--au-ink);
  }
  .au-contact-card .au-btn-primary:hover {
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    color: #fff;
  }
  .au-contact-card .au-btn-ghost {
    background: rgba(255,255,255,.08);
    border-color: rgba(255,255,255,.15);
    color: #fff;
  }
  .au-contact-card .au-btn-ghost:hover {
    background: rgba(255,255,255,.14);
    border-color: rgba(255,255,255,.3);
  }
  .au-contact-socials {
    display: flex; flex-wrap: wrap; gap: .5rem;
    justify-content: center;
  }
  .au-contact-social {
    display: inline-flex; align-items: center; gap: .5rem;
    padding: .55rem 1rem; border-radius: 99px;
    background: rgba(255,255,255,.08);
    border: 1px solid rgba(255,255,255,.12);
    color: rgba(255,255,255,.85);
    font-size: .85rem; font-weight: 500;
    text-transform: capitalize;
  }
  .au-contact-social:hover {
    background: rgba(255,255,255,.16);
    color: #fff;
    transform: translateY(-2px);
  }

  /* Footer */
  .au-footer {
    border-top: 1px solid color-mix(in oklab, var(--au-ink) 8%, transparent);
    padding: 2rem 0;
  }
  .au-footer-row {
    display: flex; align-items: center; justify-content: space-between;
    flex-wrap: wrap; gap: 1rem;
    color: var(--au-ink-soft);
    font-size: .88rem;
  }

  /* ── Mobile backdrop ── */
  .au-mobile-backdrop {
    position: fixed; inset: 0;
    background: rgba(0, 0, 0, .45);
    z-index: 98;
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
    animation: au-fade-in .25s ease;
  }

  /* ── Mobile panel (slides in from right) ── */
  .au-mobile-panel {
    position: fixed;
    top: 0; right: 0; bottom: 0;
    width: min(320px, 85vw);
    background: var(--au-bg);
    z-index: 99;
    display: flex; flex-direction: column;
    padding: 1.5rem 1.75rem 2rem;
    box-shadow: -20px 0 60px rgba(0,0,0,.15);
    animation: au-slide-in .3s cubic-bezier(.4, 0, .2, 1);
    overflow-y: auto;
  }
  @keyframes au-slide-in {
    from { transform: translateX(100%); opacity: 0; }
    to   { transform: translateX(0);    opacity: 1; }
  }

  /* Close button inside the panel */
  .au-mobile-close {
    display: flex; align-items: center; justify-content: center;
    align-self: flex-end;
    width: 40px; height: 40px;
    border-radius: 12px;
    border: 1px solid color-mix(in oklab, var(--au-ink) 12%, transparent);
    background: color-mix(in oklab, var(--au-ink) 5%, transparent);
    color: var(--au-ink);
    cursor: pointer;
    margin-bottom: 2rem;
    flex-shrink: 0;
    transition: background .2s ease, border-color .2s ease;
  }
  .au-mobile-close:hover {
    background: color-mix(in oklab, var(--au-ink) 10%, transparent);
    border-color: color-mix(in oklab, var(--au-ink) 20%, transparent);
  }

  /* Mobile nav links */
  .au-mobile-links {
    display: flex; flex-direction: column;
    gap: .25rem;
    flex: 1;
  }
  .au-mobile-link {
    display: flex; align-items: center; gap: 1rem;
    padding: .9rem 1rem;
    border-radius: 12px;
    font-size: 1.05rem; font-weight: 600;
    color: var(--au-ink-soft);
    transition: background .2s ease, color .2s ease;
  }
  .au-mobile-link:hover {
    background: color-mix(in oklab, var(--au-ink) 5%, transparent);
    color: var(--au-ink);
  }
  .au-mobile-link.au-active {
    background: color-mix(in oklab, var(--au-primary) 8%, transparent);
    color: var(--au-primary);
  }
  .au-mobile-link-num {
    font-size: .7rem;
    font-weight: 700;
    font-family: var(--au-font-h);
    letter-spacing: .08em;
    color: var(--au-ink-soft);
    opacity: .5;
    min-width: 20px;
  }
  .au-mobile-link.au-active .au-mobile-link-num { opacity: 1; color: var(--au-primary); }

  /* CTA in mobile panel */
  .au-mobile-cta {
    display: inline-flex; align-items: center; justify-content: center; gap: .65rem;
    margin-top: 1.5rem;
    padding: 1rem 1.25rem; border-radius: 14px;
    background: linear-gradient(135deg, var(--au-primary), var(--au-secondary));
    color: #fff; font-weight: 600; font-size: .95rem;
    box-shadow: 0 12px 28px -12px color-mix(in oklab, var(--au-primary) 60%, transparent);
    transition: transform .25s ease, box-shadow .25s ease;
  }
  .au-mobile-cta:hover {
    transform: translateY(-2px);
    box-shadow: 0 18px 36px -14px color-mix(in oklab, var(--au-primary) 70%, transparent);
  }

  /* Dark mode — mobile panel */
  .au-dark .au-mobile-panel { background: #0f1323; }
  .au-dark .au-mobile-close { background: rgba(255,255,255,.06); border-color: rgba(255,255,255,.1); }

  /* ── Dark Mode ── */
  .au-dark { --au-bg: #0a0d1a; --au-ink: #f1f3fa; --au-ink-soft: #94a0b8; }
  .au-dark .au-status-pill,
  .au-dark .au-skill-tag,
  .au-dark .au-edu-item,
  .au-dark .au-award-item,
  .au-dark .au-testimonial,
  .au-dark .au-skill-card,
  .au-dark .au-tl-card,
  .au-dark .au-highlight { background: color-mix(in oklab, var(--au-ink) 4%, transparent); }
  .au-dark .au-project { background: color-mix(in oklab, var(--au-ink) 3%, transparent); }
  .au-dark .au-project-action { background: rgba(20,24,40,.92); color: #fff; }
  .au-dark .au-photo-badge { background: #131826; }
  .au-dark .au-marquee { background: color-mix(in oklab, var(--au-ink) 3%, transparent); }
  .au-dark .au-btn-primary { background: #fff; color: var(--au-bg); }
  .au-dark .au-nav-cta { background: #fff; color: var(--au-bg); }

  /* ── Preview viewports (in builder) ── */
  .au-preview-mobile .au-hero-grid,
  .au-preview-mobile .au-about-grid,
  .au-preview-mobile .au-edu-grid { grid-template-columns: 1fr !important; gap: 2rem !important; }
  .au-preview-mobile .au-nav-links,
  .au-preview-tablet .au-nav-links { display: none !important; }
  .au-preview-mobile .au-burger,
  .au-preview-tablet .au-burger { display: inline-flex !important; }
  .au-preview-mobile .au-nav-cta,
  .au-preview-tablet .au-nav-cta { display: none !important; }
  .au-preview-mobile .au-hero-visual { order: -1; }
  .au-preview-mobile .au-photo-frame { width: min(260px, 80%) !important; }
  .au-preview-mobile .au-project-featured { grid-column: span 1 !important; }
  .au-preview-mobile .au-projects { grid-template-columns: 1fr !important; }
  .au-preview-mobile .au-hero-headline { font-size: 2rem !important; }
  .au-preview-tablet .au-hero-grid { grid-template-columns: 1fr 1fr !important; gap: 2rem !important; }

  /* ── Responsive breakpoints ── */

  /* Tablet: ≤ 1024px */
  @media (max-width: 1024px) {
    .au-hero-grid { gap: 2.5rem; }
    .au-photo-frame { width: min(340px, 100%); }
    .au-skills { grid-template-columns: repeat(2, 1fr); }
  }

  /* Mobile landscape / small tablet: ≤ 860px */
  @media (max-width: 860px) {
    /* Nav */
    .au-nav-links { display: none; }
    .au-burger { display: inline-flex; }
    .au-nav-cta { display: none; }

    /* Hero */
    .au-hero-grid {
      grid-template-columns: 1fr;
      gap: 2.5rem;
      padding: 2.5rem 0 3.5rem;
      text-align: center;
    }
    .au-hero-visual { order: -1; align-items: center; }
    .au-hero-copy { display: flex; flex-direction: column; align-items: center; }
    .au-status-pill { align-self: center; }
    .au-hero-sub { text-align: center; }
    .au-hero-actions { justify-content: center; }
    .au-hero-socials { justify-content: center; }
    .au-photo-frame { width: min(280px, 70vw); aspect-ratio: 1/1; }
    .au-photo-badge { right: -8px; bottom: 16px; font-size: .75rem; }

    /* About */
    .au-about-grid { grid-template-columns: 1fr; gap: 2rem; }

    /* Education */
    .au-edu-grid { grid-template-columns: 1fr; gap: 2.5rem; }

    /* Projects */
    .au-project-featured { grid-column: span 1; }
    .au-projects { grid-template-columns: 1fr; }

    /* Skills */
    .au-skills { grid-template-columns: 1fr; }

    /* Sections */
    .au-section { padding: 4rem 0; }
    .au-section-title { font-size: clamp(1.75rem, 5vw, 2.5rem); }

    /* Contact */
    .au-contact-card { padding: 2.5rem 1.5rem; }
    .au-contact-title { font-size: clamp(1.75rem, 5vw, 2.5rem); }

    /* Timeline */
    .au-tl-head { flex-direction: column; align-items: flex-start; gap: .35rem; }
  }

  /* Mobile portrait: ≤ 480px */
  @media (max-width: 480px) {
    .au-shell, .au-main { width: 94vw; }
    .au-nav-shell { width: 94vw; height: 62px; }

    /* Hero */
    .au-hero-headline { font-size: clamp(1.9rem, 8vw, 2.6rem); }
    .au-hero-sub { font-size: .95rem; }
    .au-hero-actions { flex-direction: column; align-items: stretch; }
    .au-btn { justify-content: center; }
    .au-photo-frame { width: min(240px, 65vw); }

    /* Stats */
    .au-hero-stats { grid-template-columns: repeat(3, 1fr); gap: .4rem; }
    .au-hero-stat { padding: .6rem .4rem; }
    .au-hero-stat-num { font-size: 1.15rem; }
    .au-hero-stat-label { font-size: .68rem; }

    /* Sections */
    .au-section { padding: 3rem 0; }
    .au-section-head { margin-bottom: 2rem; }

    /* Skills */
    .au-skill-card { padding: 1.25rem; }
    .au-skill-tag { font-size: .8rem; }

    /* Projects */
    .au-project-body { padding: 1.25rem; }
    .au-project-title { font-size: 1.1rem; }

    /* Timeline */
    .au-timeline { padding-left: 1.25rem; }
    .au-tl-card { padding: 1.1rem; }

    /* Testimonials */
    .au-testimonial { padding: 1.25rem; }

    /* Contact */
    .au-contact-card { padding: 2rem 1.25rem; border-radius: 20px; }
    .au-contact-actions { flex-direction: column; align-items: stretch; }

    /* Mobile panel */
    .au-mobile-panel { width: 100vw; border-radius: 0; }
    .au-mobile-link { font-size: .98rem; }

    /* Footer */
    .au-footer-row { flex-direction: column; text-align: center; gap: .5rem; }

    /* Marquee */
    .au-marquee span { font-size: .95rem; }
  }
`;
