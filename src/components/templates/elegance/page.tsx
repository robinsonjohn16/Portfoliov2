"use client";

import Image from "next/image";
import EleganceNav from "./_layout";

/* ─────────────────────────── helpers ─────────────────────────── */

function initials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDate(str) {
  if (!str) return "";
  if (str.toLowerCase() === "present") return "Present";
  const d = new Date(str);
  if (isNaN(d)) return str;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function SectionTitle({ children }) {
  return (
    <div className="eg-section-title">
      <h2>{children}</h2>
      <span className="eg-section-line" aria-hidden="true" />
    </div>
  );
}

/* ─────────────────────── Social icon map ────────────────────── */

const SOCIAL_ICONS = {
  github: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.2 11.38.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.6-4.04-1.6-.54-1.38-1.33-1.75-1.33-1.75-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.48 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.9 1.24 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.3c0 .32.21.7.83.58C20.57 22.3 24 17.8 24 12.5 24 5.87 18.63.5 12 .5z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.38V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.26 2.37 4.26 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zm1.78 13.02H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  ),
  twitter: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.54 3.5 12 3.5 12 3.5s-7.54 0-9.38.55A3.02 3.02 0 0 0 .5 6.19C0 8.04 0 12 0 12s0 3.96.5 5.81a3.02 3.02 0 0 0 2.12 2.14C4.46 20.5 12 20.5 12 20.5s7.54 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14C24 15.96 24 12 24 12s0-3.96-.5-5.81zM9.75 15.5v-7l6.5 3.5-6.5 3.5z" />
    </svg>
  ),
  dribbble: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm7.92 5.54a10.06 10.06 0 0 1 2.3 5.63c-.33-.07-3.67-.74-7.03-.32-.07-.17-.14-.34-.22-.51-.2-.47-.42-.94-.65-1.39 3.38-1.38 4.92-3.36 5.6-4.41zM12 1.98a10 10 0 0 1 6.88 2.74c-.58.97-2.03 2.77-5.26 3.99A45.16 45.16 0 0 0 9.4 2.2 10.1 10.1 0 0 1 12 1.98zM7.21 2.96a44.9 44.9 0 0 1 4.18 6.44c-4.17 1.11-7.85 1.08-8.22 1.08A10.04 10.04 0 0 1 7.21 2.96zM1.98 12.01v-.26c.36.01 4.68.06 9.11-1.27.26.5.5 1.01.72 1.53l-.42.12C7.05 13.6 4.49 17.18 3.65 18.52A10.01 10.01 0 0 1 1.98 12zm10.02 10.02c-2.5 0-4.8-.86-6.6-2.28.68-1.27 2.92-4.61 7.36-5.98l.08-.02a42.8 42.8 0 0 1 2.19 7.76 9.98 9.98 0 0 1-3.03.52zm5-1.26a44.8 44.8 0 0 0-2.05-7.27c3.12-.5 5.85.32 6.18.42a10.04 10.04 0 0 1-4.13 6.85z" />
    </svg>
  ),
  medium: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zm7.42 0c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
    </svg>
  ),
  behance: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M22 7h-7V5h7v2zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029H23.7zM15.951 14h4.764c-.15-1.78-1.269-2.437-2.464-2.437-1.227 0-2.13.655-2.3 2.437zM3 17h5.03c.57 0 2.25-.109 2.25-1.827 0-1.827-1.485-1.827-2.067-1.827H3v3.654zM3 10.64h4.717c.459 0 1.783-.128 1.783-1.623 0-1.623-1.284-1.623-1.82-1.623H3v3.246zM0 5v14h8.207c.89 0 4.455-.413 4.455-4.195 0-2.414-1.697-3.31-2.48-3.654C11.034 10.678 11.5 9.6 11.5 8.16 11.5 4.853 9.21 5 8.207 5H0z" />
    </svg>
  ),
};

function SkillLevel({ level }) {
  const levels = { beginner: 1, intermediate: 2, advanced: 3, expert: 4 };
  const dots = levels[level?.toLowerCase()] ?? 0;
  return (
    <span className="eg-skill-level" aria-label={`Level: ${level}`}>
      {[1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={`eg-skill-dot${i <= dots ? " filled" : ""}`}
        />
      ))}
    </span>
  );
}

/* ════════════════════════ MAIN COMPONENT ════════════════════════ */

const DEFAULT_CUSTOMIZATION = {
  primaryColor: "#d97706",
  secondaryColor: "#b45309",
  backgroundColor: "#faf9f6",
  textColor: "#1c1917",
  textMutedColor: "#78716c",
  borderRadius: "12px",
  headingFont: "",
  bodyFont: "",
  fontSize: "",
  lineHeight: "",
  letterSpacing: "",
};

export default function EleganceTemplate({ portfolio, customization = {}, isDarkMode = false, previewViewport = null }) {
  const {
    profile = {},
    about = {},
    skills = [],
    experience = [],
    education = [],
    certifications = [],
    achievements = [],
    testimonials = [],
    socialLinks = {},
  } = portfolio;

  const c = { ...DEFAULT_CUSTOMIZATION, ...customization };
  const headingFontStack = c.headingFont ? `'${c.headingFont}', ` : "";
  const bodyFontStack    = c.bodyFont    ? `'${c.bodyFont}', `    : "";
  const customVars = `
    :root {
      --eg-accent:       ${c.primaryColor};
      --eg-accent-hover: ${c.secondaryColor};
      --eg-bg:           ${c.backgroundColor};
      --eg-bg-alt:       ${c.backgroundColor};
      --eg-ink:          ${c.textColor};
      --eg-ink-muted:    ${c.textMutedColor};
      --eg-border:       ${c.textMutedColor}20;
      --eg-radius:       ${c.borderRadius  || "12px"};
      --eg-shadow:       0 2px 16px rgba(0,0,0,.07);
      --eg-font-heading: ${headingFontStack}ui-sans-serif, system-ui, sans-serif;
      --eg-font-body:    ${bodyFontStack}ui-sans-serif, system-ui, sans-serif;
      --eg-font-size:    ${c.fontSize ? c.fontSize + "px" : "16px"};
    }
  `;

  /* Group skills by category */
  const skillGroups = skills.reduce((acc, skill) => {
    const cat = skill.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  const navLinks = [
    { id: "about", label: "About" },
    { id: "skills", label: "Skills" },
    { id: "experience", label: "Experience" },
    { id: "education", label: "Education" },
    ...(certifications.length ? [{ id: "certifications", label: "Certs" }] : []),
    ...(achievements.length ? [{ id: "achievements", label: "Awards" }] : []),
    ...(testimonials.length ? [{ id: "testimonials", label: "Words" }] : []),
  ];

  const hasSocial = Object.entries(socialLinks).some(
    ([k, v]) => k !== "customLinks" && v
  );

  const previewClass = previewViewport === "mobile" ? " eg-preview-mobile" : previewViewport === "tablet" ? " eg-preview-tablet" : "";
  return (
    <div className={`eg-root${isDarkMode ? " eg-dark" : ""}${previewClass}`}>
      <style>{ELEGANCE_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: customVars }} />

      <EleganceNav
        navLinks={navLinks}
        logoName={profile.name?.split(" ")[0]}
        email={profile.email}
      />

      {/* ── Hero ── */}
      <section className="eg-hero" data-section="hero" id="hero">
        <div className="eg-hero-inner">
          {/* Avatar */}
          <div className="eg-avatar-wrap">
            {profile.avatar ? (
              <Image
                src={profile.avatar}
                alt={profile.name ?? "Avatar"}
                width={128}
                height={128}
                className="eg-avatar"
                unoptimized
              />
            ) : (
              <div className="eg-avatar-placeholder">{initials(profile.name)}</div>
            )}
            {profile.availability && (
              <span className="eg-availability">{profile.availability}</span>
            )}
          </div>

          {/* Text */}
          <div className="eg-hero-text">
            <p className="eg-hero-eyebrow">{profile.location}</p>
            <h1 className="eg-hero-name">{profile.name || "Your Name"}</h1>
            <p className="eg-hero-headline">{profile.headline}</p>
            {profile.tagline && (
              <p className="eg-hero-tagline">&ldquo;{profile.tagline}&rdquo;</p>
            )}

            {/* CTAs */}
            <div className="eg-hero-ctas">
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="eg-btn-primary">
                  Get in touch
                </a>
              )}
              {profile.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eg-btn-outline"
                >
                  Download CV
                </a>
              )}
            </div>

            {/* Social strip */}
            {hasSocial && (
              <div className="eg-social-strip">
                {Object.entries(SOCIAL_ICONS).map(([key, icon]) =>
                  socialLinks[key] ? (
                    <a
                      key={key}
                      href={socialLinks[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="eg-social-icon"
                      aria-label={key}
                    >
                      {icon}
                    </a>
                  ) : null
                )}
              </div>
            )}
          </div>
        </div>

        {/* Decorative background elements */}
        <div className="eg-hero-blob eg-hero-blob-1" aria-hidden="true" />
        <div className="eg-hero-blob eg-hero-blob-2" aria-hidden="true" />
      </section>

      <div className="eg-content">
        {/* ── About ── */}
        {(about.summary || about.description || about.highlights?.length) && (
          <section className="eg-section" data-section="about" id="about">
            <SectionTitle>About me</SectionTitle>
            <div className="eg-about-grid">
              <div className="eg-about-text">
                {about.summary && <p className="eg-lead">{about.summary}</p>}
                {about.description && (
                  <p className="eg-body">{about.description}</p>
                )}
              </div>
              {(about.highlights?.length || about.yearsOfExperience) && (
                <div className="eg-about-sidebar">
                  {about.yearsOfExperience && (
                    <div className="eg-stat-card">
                      <span className="eg-stat-number">
                        {about.yearsOfExperience}+
                      </span>
                      <span className="eg-stat-label">Years of Experience</span>
                    </div>
                  )}
                  {about.highlights?.map((h, i) => (
                    <div key={i} className="eg-highlight-item">
                      <span className="eg-highlight-dot" />
                      {h}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── Skills ── */}
        {skills.length > 0 && (
          <section className="eg-section eg-section-alt" data-section="skills" id="skills">
            <SectionTitle>Skills &amp; Expertise</SectionTitle>
            <div className="eg-skills-groups">
              {Object.entries(skillGroups).map(([cat, items]) => (
                <div key={cat} className="eg-skill-group">
                  <h3 className="eg-skill-category">{cat}</h3>
                  <div className="eg-skill-pills">
                    {items.map((skill, i) => (
                      <span key={i} className="eg-skill-pill">
                        {skill.name}
                        {skill.level && <SkillLevel level={skill.level} />}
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
          <section className="eg-section" data-section="experience" id="experience">
            <SectionTitle>Work Experience</SectionTitle>
            <div className="eg-timeline">
              {experience.map((job, i) => (
                <div key={i} className="eg-timeline-item">
                  <div className="eg-timeline-dot" />
                  <div className="eg-timeline-body">
                    <div className="eg-timeline-header">
                      <div>
                        <h3 className="eg-job-role">{job.role}</h3>
                        <p className="eg-job-company">{job.company}</p>
                        {job.location && (
                          <p className="eg-job-meta">{job.location}</p>
                        )}
                      </div>
                      <div className="eg-timeline-dates">
                        <span>{formatDate(job.startDate)}</span>
                        <span className="eg-date-sep">—</span>
                        <span>
                          {job.currentlyWorking
                            ? "Present"
                            : formatDate(job.endDate)}
                        </span>
                      </div>
                    </div>
                    {job.description && (
                      <p className="eg-body eg-mt-2">{job.description}</p>
                    )}
                    {job.achievements?.filter(Boolean).length > 0 && (
                      <ul className="eg-achievement-list">
                        {job.achievements.filter(Boolean).map((a, j) => (
                          <li key={j}>{a}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Education ── */}
        {education.length > 0 && (
          <section className="eg-section eg-section-alt" data-section="education" id="education">
            <SectionTitle>Education</SectionTitle>
            <div className="eg-edu-grid">
              {education.map((edu, i) => (
                <div key={i} className="eg-edu-card">
                  <div className="eg-edu-icon" aria-hidden="true">🎓</div>
                  <div>
                    <h3 className="eg-edu-degree">
                      {edu.degree}
                      {edu.field ? ` in ${edu.field}` : ""}
                    </h3>
                    <p className="eg-edu-institution">{edu.institution}</p>
                    {(edu.startDate || edu.endDate) && (
                      <p className="eg-edu-dates">
                        {formatDate(edu.startDate)}
                        {edu.endDate ? ` – ${formatDate(edu.endDate)}` : ""}
                      </p>
                    )}
                    {edu.grade && (
                      <p className="eg-edu-grade">Grade: {edu.grade}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Certifications ── */}
        {certifications.length > 0 && (
          <section className="eg-section" data-section="certifications" id="certifications">
            <SectionTitle>Certifications</SectionTitle>
            <div className="eg-cert-list">
              {certifications.map((cert, i) => (
                <div key={i} className="eg-cert-card">
                  <div>
                    <h3 className="eg-cert-title">{cert.title}</h3>
                    <p className="eg-cert-issuer">
                      {cert.issuer}
                      {cert.issueDate && ` · ${formatDate(cert.issueDate)}`}
                    </p>
                  </div>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="eg-cert-link"
                    >
                      View ↗
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Achievements ── */}
        {achievements.length > 0 && (
          <section className="eg-section eg-section-alt" data-section="achievements" id="achievements">
            <SectionTitle>Awards &amp; Achievements</SectionTitle>
            <div className="eg-ach-list">
              {achievements.map((ach, i) => (
                <div key={i} className="eg-ach-item">
                  <span className="eg-ach-icon" aria-hidden="true">🏆</span>
                  <div>
                    <h3 className="eg-ach-title">{ach.title}</h3>
                    {ach.organization && (
                      <p className="eg-ach-org">
                        {ach.organization}
                        {ach.date ? ` · ${formatDate(ach.date)}` : ""}
                      </p>
                    )}
                    {ach.description && (
                      <p className="eg-body eg-mt-1">{ach.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Testimonials ── */}
        {testimonials.length > 0 && (
          <section className="eg-section" data-section="testimonials" id="testimonials">
            <SectionTitle>Kind Words</SectionTitle>
            <div className="eg-testimonials-grid">
              {testimonials.map((t, i) => (
                <div key={i} className="eg-testimonial-card">
                  <p className="eg-testimonial-msg">&ldquo;{t.message}&rdquo;</p>
                  <div className="eg-testimonial-author">
                    {t.avatar ? (
                      <Image
                        src={t.avatar}
                        alt={t.name}
                        width={40}
                        height={40}
                        className="eg-testimonial-avatar"
                        unoptimized
                      />
                    ) : (
                      <div className="eg-testimonial-avatar-placeholder">
                        {initials(t.name)}
                      </div>
                    )}
                    <div>
                      <p className="eg-testimonial-name">{t.name}</p>
                      <p className="eg-testimonial-role">
                        {t.role}
                        {t.company ? `, ${t.company}` : ""}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Contact CTA ── */}
        {profile.email && (
          <section className="eg-cta-section">
            <h2 className="eg-cta-title">Let&apos;s work together</h2>
            <p className="eg-cta-sub">
              Have a project in mind or just want to say hello?
            </p>
            <a href={`mailto:${profile.email}`} className="eg-btn-primary eg-btn-lg">
              {profile.email}
            </a>
          </section>
        )}
      </div>

      {/* ── Footer ── */}
      <footer className="eg-footer">
        <p>
          {profile.name && (
            <>
              <span className="eg-footer-name">{profile.name}</span>
              {" · "}
            </>
          )}
          Built with{" "}
          <a
            href="https://foliocraft.com"
            target="_blank"
            rel="noopener noreferrer"
            className="eg-footer-link"
          >
            FolioCraft
          </a>
        </p>
      </footer>
    </div>
  );
}

/* ══════════════════════════ SCOPED CSS ══════════════════════════ */

const ELEGANCE_CSS = `
  /* ─── Reset & base ─────────────────────────────── */
  .eg-root {
    background: var(--eg-bg);
    min-height: 100%;
    font-family: var(--eg-font-body);
    font-size: var(--eg-font-size);
  }
  .eg-root h1, .eg-root h2, .eg-root h3, .eg-root h4, .eg-root h5 {
    font-family: var(--eg-font-heading);
  }
  .eg-nav, .eg-hero, .eg-content, .eg-footer,
  .eg-section, .eg-cta-section {
    box-sizing: border-box;
  }

  /* ─── Nav ─────────────────────────────────────── */
  .eg-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    gap: 2rem;
    padding: 0 2rem;
    height: 60px;
    background: rgba(250,249,246,.85);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--eg-border);
  }
  .eg-nav-logo {
    font-weight: 700;
    font-size: 1.1rem;
    color: var(--eg-ink);
    text-decoration: none;
    letter-spacing: -0.02em;
    margin-right: auto;
  }
  .eg-nav-links {
    display: flex;
    gap: 1.5rem;
  }
  .eg-nav-link {
    font-size: .875rem;
    color: var(--eg-ink-muted);
    text-decoration: none;
    transition: color .2s;
  }
  .eg-nav-link:hover, .eg-nav-link.active {
    color: var(--eg-ink);
    font-weight: 500;
  }
  .eg-nav-cta {
    background: var(--eg-accent);
    color: #fff;
    font-size: .825rem;
    font-weight: 600;
    padding: .4rem 1rem;
    border-radius: 999px;
    text-decoration: none;
    transition: background .2s;
    white-space: nowrap;
  }
  .eg-nav-cta:hover { background: var(--eg-accent-hover); }

  /* ─── Hero ─────────────────────────────────────── */
  .eg-hero {
    position: relative;
    overflow: hidden;
    background: var(--eg-bg);
    padding: 6rem 2rem 5rem;
    display: flex;
    justify-content: center;
  }
  .eg-hero-inner {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 3.5rem;
    max-width: 900px;
    width: 100%;
  }
  .eg-avatar-wrap {
    position: relative;
    flex-shrink: 0;
  }
  .eg-avatar {
    width: 160px;
    height: 160px;
    border-radius: 50%;
    object-fit: cover;
    border: 4px solid var(--eg-border);
    box-shadow: var(--eg-shadow);
  }
  .eg-avatar-placeholder {
    width: 160px;
    height: 160px;
    border-radius: 50%;
    background: linear-gradient(135deg, #f59e0b, #d97706);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2.5rem;
    font-weight: 700;
    border: 4px solid var(--eg-border);
    box-shadow: var(--eg-shadow);
    letter-spacing: -.02em;
  }
  .eg-availability {
    position: absolute;
    bottom: 4px;
    right: 0;
    background: #22c55e;
    color: #fff;
    font-size: .7rem;
    font-weight: 600;
    padding: .2rem .55rem;
    border-radius: 999px;
    white-space: nowrap;
  }
  .eg-hero-text { flex: 1; min-width: 0; }
  .eg-hero-eyebrow {
    font-size: .8rem;
    font-weight: 600;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: var(--eg-accent);
    margin: 0 0 .5rem;
  }
  .eg-hero-name {
    font-size: clamp(2.2rem, 5vw, 3.2rem);
    font-weight: 800;
    letter-spacing: -.04em;
    color: var(--eg-ink);
    line-height: 1.1;
    margin: 0 0 .6rem;
  }
  .eg-hero-headline {
    font-size: 1.15rem;
    color: var(--eg-ink-muted);
    margin: 0 0 .75rem;
    font-weight: 400;
  }
  .eg-hero-tagline {
    font-size: .95rem;
    color: var(--eg-ink-muted);
    font-style: italic;
    margin: 0 0 1.5rem;
    border-left: 3px solid var(--eg-accent);
    padding-left: .75rem;
  }
  .eg-hero-ctas {
    display: flex;
    gap: .75rem;
    flex-wrap: wrap;
    margin-bottom: 1.25rem;
  }
  .eg-btn-primary {
    display: inline-block;
    background: var(--eg-accent);
    color: #fff;
    font-weight: 600;
    font-size: .9rem;
    padding: .65rem 1.5rem;
    border-radius: 999px;
    text-decoration: none;
    transition: background .2s, transform .15s;
  }
  .eg-btn-primary:hover {
    background: var(--eg-accent-hover);
    transform: translateY(-1px);
  }
  .eg-btn-outline {
    display: inline-block;
    background: transparent;
    border: 1.5px solid var(--eg-border);
    color: var(--eg-ink);
    font-weight: 600;
    font-size: .9rem;
    padding: .65rem 1.5rem;
    border-radius: 999px;
    text-decoration: none;
    transition: border-color .2s, background .2s;
  }
  .eg-btn-outline:hover {
    border-color: var(--eg-accent);
    background: #fef3c7;
  }
  .eg-btn-lg { padding: .85rem 2rem; font-size: 1rem; }
  .eg-social-strip {
    display: flex;
    gap: .75rem;
    flex-wrap: wrap;
  }
  .eg-social-icon {
    width: 36px; height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--eg-border);
    border-radius: 50%;
    color: var(--eg-ink-muted);
    text-decoration: none;
    transition: color .2s, border-color .2s, background .2s;
  }
  .eg-social-icon:hover {
    color: var(--eg-accent);
    border-color: var(--eg-accent);
    background: #fef3c7;
  }

  /* Blob decorations */
  .eg-hero-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: .4;
    pointer-events: none;
  }
  .eg-hero-blob-1 {
    width: 500px; height: 500px;
    background: radial-gradient(circle, #fde68a 0%, transparent 70%);
    top: -200px; right: -100px;
  }
  .eg-hero-blob-2 {
    width: 300px; height: 300px;
    background: radial-gradient(circle, #fcd34d 0%, transparent 70%);
    bottom: -100px; left: -80px;
  }

  /* ─── Content wrapper ───────────────────────────── */
  .eg-content {
    max-width: 900px;
    margin: 0 auto;
    padding: 0 2rem 4rem;
  }

  /* ─── Section ───────────────────────────────────── */
  .eg-section {
    padding: 4rem 0;
    border-top: 1px solid var(--eg-border);
  }
  .eg-section:first-child { border-top: none; }
  .eg-section-alt { background: transparent; }

  /* Section title */
  .eg-section-title {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 2.5rem;
  }
  .eg-section-title h2 {
    font-size: 1.4rem;
    font-weight: 700;
    letter-spacing: -.03em;
    color: var(--eg-ink);
    white-space: nowrap;
    margin: 0;
  }
  .eg-section-line {
    flex: 1;
    height: 1px;
    background: linear-gradient(to right, var(--eg-border), transparent);
  }

  /* ─── About ─────────────────────────────────────── */
  .eg-about-grid {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 3rem;
    align-items: start;
  }
  @media (max-width: 640px) { .eg-about-grid { grid-template-columns: 1fr; } }
  .eg-lead {
    font-size: 1.1rem;
    line-height: 1.7;
    color: var(--eg-ink);
    margin: 0 0 1rem;
  }
  .eg-body {
    font-size: .95rem;
    line-height: 1.7;
    color: var(--eg-ink-muted);
    margin: 0;
  }
  .eg-mt-1 { margin-top: .4rem; }
  .eg-mt-2 { margin-top: .75rem; }
  .eg-about-sidebar { display: flex; flex-direction: column; gap: .75rem; }
  .eg-stat-card {
    background: var(--eg-bg-alt);
    border: 1px solid var(--eg-border);
    border-radius: var(--eg-radius);
    padding: 1rem 1.25rem;
    text-align: center;
    min-width: 120px;
  }
  .eg-stat-number { display: block; font-size: 2rem; font-weight: 800; color: var(--eg-accent); }
  .eg-stat-label { font-size: .75rem; color: var(--eg-ink-muted); text-transform: uppercase; letter-spacing: .06em; }
  .eg-highlight-item {
    display: flex;
    align-items: flex-start;
    gap: .5rem;
    font-size: .875rem;
    color: var(--eg-ink-muted);
  }
  .eg-highlight-dot {
    flex-shrink: 0;
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--eg-accent);
    margin-top: .45rem;
  }

  /* ─── Skills ─────────────────────────────────────── */
  .eg-skills-groups { display: flex; flex-direction: column; gap: 2rem; }
  .eg-skill-category {
    font-size: .75rem;
    font-weight: 700;
    letter-spacing: .1em;
    text-transform: uppercase;
    color: var(--eg-ink-muted);
    margin: 0 0 .75rem;
  }
  .eg-skill-pills { display: flex; flex-wrap: wrap; gap: .5rem; }
  .eg-skill-pill {
    display: inline-flex;
    align-items: center;
    gap: .4rem;
    background: var(--eg-bg-alt);
    border: 1px solid var(--eg-border);
    color: var(--eg-ink);
    font-size: .825rem;
    font-weight: 500;
    padding: .35rem .85rem;
    border-radius: 999px;
    transition: border-color .2s, background .2s;
  }
  .eg-skill-pill:hover { border-color: var(--eg-accent); background: #fef3c7; }
  .eg-skill-level { display: flex; gap: 3px; }
  .eg-skill-dot {
    width: 5px; height: 5px;
    border-radius: 50%;
    background: var(--eg-border);
    border: 1px solid var(--eg-border);
  }
  .eg-skill-dot.filled { background: var(--eg-accent); border-color: var(--eg-accent); }

  /* ─── Experience timeline ─────────────────────────── */
  .eg-timeline { display: flex; flex-direction: column; gap: 0; }
  .eg-timeline-item {
    display: flex;
    gap: 1.5rem;
    position: relative;
    padding-bottom: 2.5rem;
  }
  .eg-timeline-item:last-child { padding-bottom: 0; }
  .eg-timeline-item::before {
    content: '';
    position: absolute;
    left: 7px;
    top: 16px;
    bottom: 0;
    width: 1px;
    background: var(--eg-border);
  }
  .eg-timeline-item:last-child::before { display: none; }
  .eg-timeline-dot {
    flex-shrink: 0;
    width: 15px; height: 15px;
    border-radius: 50%;
    background: var(--eg-accent);
    border: 3px solid var(--eg-bg);
    box-shadow: 0 0 0 1px var(--eg-accent);
    margin-top: 4px;
  }
  .eg-timeline-body { flex: 1; min-width: 0; }
  .eg-timeline-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .eg-job-role { font-size: 1.05rem; font-weight: 700; color: var(--eg-ink); margin: 0 0 .15rem; }
  .eg-job-company { font-size: .9rem; color: var(--eg-accent); font-weight: 600; margin: 0 0 .1rem; }
  .eg-job-meta { font-size: .8rem; color: var(--eg-ink-muted); margin: 0; }
  .eg-timeline-dates {
    font-size: .78rem;
    color: var(--eg-ink-muted);
    display: flex;
    align-items: center;
    gap: .3rem;
    white-space: nowrap;
    background: var(--eg-bg-alt);
    padding: .25rem .6rem;
    border-radius: 999px;
    border: 1px solid var(--eg-border);
    flex-shrink: 0;
  }
  .eg-date-sep { color: var(--eg-border); }
  .eg-achievement-list {
    margin: .75rem 0 0;
    padding-left: 1.1rem;
    display: flex;
    flex-direction: column;
    gap: .3rem;
  }
  .eg-achievement-list li {
    font-size: .875rem;
    color: var(--eg-ink-muted);
    line-height: 1.5;
  }

  /* ─── Education ─────────────────────────────────── */
  .eg-edu-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 1.25rem;
  }
  .eg-edu-card {
    display: flex;
    gap: 1rem;
    background: var(--eg-bg-alt);
    border: 1px solid var(--eg-border);
    border-radius: var(--eg-radius);
    padding: 1.25rem;
    transition: box-shadow .2s;
  }
  .eg-edu-card:hover { box-shadow: var(--eg-shadow); }
  .eg-edu-icon { font-size: 1.5rem; flex-shrink: 0; }
  .eg-edu-degree { font-size: .95rem; font-weight: 700; color: var(--eg-ink); margin: 0 0 .25rem; }
  .eg-edu-institution { font-size: .85rem; color: var(--eg-accent); font-weight: 600; margin: 0 0 .2rem; }
  .eg-edu-dates, .eg-edu-grade { font-size: .78rem; color: var(--eg-ink-muted); margin: 0 0 .15rem; }

  /* ─── Certifications ─────────────────────────────── */
  .eg-cert-list { display: flex; flex-direction: column; gap: .75rem; }
  .eg-cert-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    background: var(--eg-bg-alt);
    border: 1px solid var(--eg-border);
    border-radius: var(--eg-radius);
    padding: 1rem 1.25rem;
  }
  .eg-cert-title { font-size: .95rem; font-weight: 600; color: var(--eg-ink); margin: 0 0 .2rem; }
  .eg-cert-issuer { font-size: .8rem; color: var(--eg-ink-muted); margin: 0; }
  .eg-cert-link {
    font-size: .8rem;
    font-weight: 600;
    color: var(--eg-accent);
    text-decoration: none;
    white-space: nowrap;
  }
  .eg-cert-link:hover { text-decoration: underline; }

  /* ─── Achievements ───────────────────────────────── */
  .eg-ach-list { display: flex; flex-direction: column; gap: 1.25rem; }
  .eg-ach-item { display: flex; gap: 1rem; align-items: flex-start; }
  .eg-ach-icon { font-size: 1.5rem; flex-shrink: 0; margin-top: .1rem; }
  .eg-ach-title { font-size: .95rem; font-weight: 700; color: var(--eg-ink); margin: 0 0 .2rem; }
  .eg-ach-org { font-size: .8rem; color: var(--eg-ink-muted); margin: 0; }

  /* ─── Testimonials ───────────────────────────────── */
  .eg-testimonials-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.25rem;
  }
  .eg-testimonial-card {
    background: var(--eg-bg-alt);
    border: 1px solid var(--eg-border);
    border-radius: var(--eg-radius);
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }
  .eg-testimonial-msg {
    font-size: .9rem;
    line-height: 1.6;
    color: var(--eg-ink);
    font-style: italic;
    margin: 0;
  }
  .eg-testimonial-author { display: flex; align-items: center; gap: .75rem; }
  .eg-testimonial-avatar {
    width: 40px; height: 40px;
    border-radius: 50%;
    object-fit: cover;
  }
  .eg-testimonial-avatar-placeholder {
    width: 40px; height: 40px;
    border-radius: 50%;
    background: var(--eg-accent);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: .75rem;
    font-weight: 700;
    flex-shrink: 0;
  }
  .eg-testimonial-name { font-size: .875rem; font-weight: 700; color: var(--eg-ink); margin: 0 0 .1rem; }
  .eg-testimonial-role { font-size: .75rem; color: var(--eg-ink-muted); margin: 0; }

  /* ─── CTA strip ─────────────────────────────────── */
  .eg-cta-section {
    margin-top: 4rem;
    padding: 4rem 3rem;
    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    border-radius: 1.5rem;
    text-align: center;
    border: 1px solid #fcd34d;
  }
  .eg-cta-title {
    font-size: 2rem;
    font-weight: 800;
    letter-spacing: -.04em;
    color: #92400e;
    margin: 0 0 .5rem;
  }
  .eg-cta-sub {
    font-size: 1rem;
    color: #a16207;
    margin: 0 0 2rem;
  }

  /* ─── Footer ────────────────────────────────────── */
  .eg-footer {
    border-top: 1px solid var(--eg-border);
    padding: 1.5rem 2rem;
    text-align: center;
    font-size: .8rem;
    color: var(--eg-ink-muted);
  }
  .eg-footer-name { font-weight: 600; color: var(--eg-ink); }
  .eg-footer-link { color: var(--eg-accent); text-decoration: none; }
  .eg-footer-link:hover { text-decoration: underline; }

  /* ─── Responsive ─────────────────────────────────── */
  @media (max-width: 768px) {
    .eg-nav-links { display: none; }
    .eg-hero { padding: 4rem 1.25rem 3rem; }
    .eg-hero-inner { flex-direction: column; align-items: flex-start; gap: 2rem; }
    .eg-avatar, .eg-avatar-placeholder { width: 100px; height: 100px; font-size: 1.8rem; }
    .eg-content { padding: 0 1.25rem 3rem; }
    .eg-section { padding: 3rem 0; }
    .eg-cta-section { padding: 2.5rem 1.5rem; }
    .eg-cta-title { font-size: 1.5rem; }
  }
  /* Editor preview: apply mobile/tablet layout when inside narrow viewport */
  .eg-root.eg-preview-mobile,
  .eg-root.eg-preview-tablet {
    min-width: 0;
  }
  .eg-root.eg-preview-mobile .eg-nav-links,
  .eg-root.eg-preview-tablet .eg-nav-links { display: none; }
  .eg-root.eg-preview-mobile .eg-hero,
  .eg-root.eg-preview-tablet .eg-hero { padding: 4rem 1.25rem 3rem; }
  .eg-root.eg-preview-mobile .eg-hero-inner,
  .eg-root.eg-preview-tablet .eg-hero-inner { flex-direction: column; align-items: flex-start; gap: 2rem; }
  .eg-root.eg-preview-mobile .eg-avatar,
  .eg-root.eg-preview-mobile .eg-avatar-placeholder,
  .eg-root.eg-preview-tablet .eg-avatar,
  .eg-root.eg-preview-tablet .eg-avatar-placeholder { width: 100px; height: 100px; font-size: 1.8rem; }
  .eg-root.eg-preview-mobile .eg-content,
  .eg-root.eg-preview-tablet .eg-content { padding: 0 1.25rem 3rem; }
  .eg-root.eg-preview-mobile .eg-section,
  .eg-root.eg-preview-tablet .eg-section { padding: 3rem 0; }
  .eg-root.eg-preview-mobile .eg-cta-section,
  .eg-root.eg-preview-tablet .eg-cta-section { padding: 2.5rem 1.5rem; }
  .eg-root.eg-preview-mobile .eg-cta-title,
  .eg-root.eg-preview-tablet .eg-cta-title { font-size: 1.5rem; }
  .eg-root.eg-preview-mobile .eg-about-grid,
  .eg-root.eg-preview-tablet .eg-about-grid { grid-template-columns: 1fr; }

  /* ─── Dark mode (only when template isDarkMode is true) ───────────────────── */
  .eg-root.eg-dark {
    --eg-bg: #1c1917;
    --eg-bg-alt: #292524;
    --eg-ink: #fafaf9;
    --eg-ink-muted: #a8a29e;
    --eg-border: #44403c;
  }
  .eg-root.eg-dark .eg-nav {
    background: rgba(28, 25, 23, 0.9);
  }
  .eg-root.eg-dark .eg-btn-outline:hover {
    background: rgba(251, 191, 36, 0.15);
  }
  .eg-root.eg-dark .eg-social-icon:hover {
    background: rgba(251, 191, 36, 0.15);
  }
  .eg-root.eg-dark .eg-cta-section {
    background: linear-gradient(135deg, #422006 0%, #78350f 100%);
    border-color: #92400e;
  }
  .eg-root.eg-dark .eg-cta-title { color: #fef3c7; }
  .eg-root.eg-dark .eg-cta-sub { color: #fcd34d; }
`;
