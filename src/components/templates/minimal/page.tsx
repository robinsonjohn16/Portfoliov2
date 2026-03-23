"use client";

import Image from "next/image";
import MinimalNav from "./_layout";

/* ─────────────────────────── helpers ─────────────────────────── */

function formatDate(str) {
  if (!str) return "";
  if (str.toLowerCase() === "present") return "Present";
  const d = new Date(str);
  if (isNaN(d.getTime())) return str;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

/* ════════════════════════ MAIN COMPONENT ════════════════════════ */

const DEFAULT_CUSTOMIZATION = {
  primaryColor: "#000000",
  secondaryColor: "#333333",
  backgroundColor: "#ffffff",
  textColor: "#1a1a1a",
  textMutedColor: "#666666",
  borderRadius: "8px",
  headingFont: "",
  bodyFont: "",
  fontSize: "",
  lineHeight: "",
  letterSpacing: "",
};

export default function MinimalTemplate({ portfolio, customization = {}, isDarkMode = false, previewViewport = null }) {
  const {
    profile = {},
    about = {},
    skills = [],
    experience = [],
    education = [],
    certifications = [],
    achievements = [],
    socialLinks = {},
  } = portfolio;

  const c = { ...DEFAULT_CUSTOMIZATION, ...customization };
  const headingFontStack = c.headingFont ? `'${c.headingFont}', ` : "";
  const bodyFontStack    = c.bodyFont    ? `'${c.bodyFont}', `    : "";
  const customVars = `
    :root {
      --min-primary:      ${c.primaryColor};
      --min-secondary:    ${c.secondaryColor};
      --min-bg:           ${c.backgroundColor};
      --min-text:         ${c.textColor};
      --min-text-muted:   ${c.textMutedColor};
      --min-border:       ${c.textMutedColor}33;
      --min-radius:       ${c.borderRadius  || "8px"};
      --min-font-heading: ${headingFontStack}ui-sans-serif, system-ui, sans-serif;
      --min-font-body:    ${bodyFontStack}ui-sans-serif, system-ui, sans-serif;
      --min-font-size:    ${c.fontSize ? c.fontSize + "px" : "16px"};
    }
  `;

  const navLinks = [
    { id: "about", label: "About" },
    { id: "experience", label: "Experience" },
    { id: "education", label: "Education" },
  ];
  if (skills.length > 0) navLinks.splice(1, 0, { id: "skills", label: "Skills" });

  const hasSocial = Object.entries(socialLinks).some(([k, v]) => k !== "customLinks" && v);

  return (
    <div className="min-wrapper">
      <style>{MINIMAL_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: customVars }} />

      <MinimalNav navLinks={navLinks} name={profile.name?.split(" ")[0]} />

      <main className="min-main">
        {/* ── Hero ── */}
        <section className="min-hero" data-section="hero" id="hero">
          {profile.avatar && (
            <div className="min-avatar-wrap">
              <Image
                src={profile.avatar}
                alt={profile.name ?? "Avatar"}
                width={80}
                height={80}
                className="min-avatar"
                unoptimized
              />
            </div>
          )}
          <h1 className="min-title">{profile.name || "Your Name"}</h1>
          <h2 className="min-subtitle">{profile.headline || "Your Professional Title"}</h2>
          {profile.location && <p className="min-location">{profile.location}</p>}
          
          {(profile.email || hasSocial || profile.resumeUrl) && (
            <div className="min-links">
              {profile.email && <a href={`mailto:${profile.email}`}>Email</a>}
              {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">Resume</a>}
              {socialLinks.github && <a href={socialLinks.github} target="_blank" rel="noopener noreferrer">GitHub</a>}
              {socialLinks.linkedin && <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
              {socialLinks.twitter && <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer">Twitter</a>}
              {socialLinks.website && <a href={socialLinks.website} target="_blank" rel="noopener noreferrer">Website</a>}
            </div>
          )}
        </section>

        {/* ── About ── */}
        {(about.summary || about.description) && (
          <section className="min-section" data-section="about" id="about">
            <h3 className="min-section-title">About</h3>
            <div className="min-text-content">
              {about.summary && <p className="min-lead">{about.summary}</p>}
              {about.description && <p>{about.description}</p>}
            </div>
          </section>
        )}

        {/* ── Skills ── */}
        {skills.length > 0 && (
          <section className="min-section" data-section="skills" id="skills">
            <h3 className="min-section-title">Skills</h3>
            <div className="min-skills">
              {skills.map((skill, i) => (
                <span key={i} className="min-skill">
                  {skill.name} {skill.level && <span className="min-skill-level">· {skill.level}</span>}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* ── Experience ── */}
        {experience.length > 0 && (
          <section className="min-section" data-section="experience" id="experience">
            <h3 className="min-section-title">Experience</h3>
            <div className="min-grid-list">
              {experience.map((job, i) => (
                <div key={i} className="min-item">
                  <div className="min-item-header">
                    <h4 className="min-item-title">{job.role || job.title}</h4>
                    <span className="min-item-meta">
                      {formatDate(job.startDate || job.period)} {job.endDate ? `— ${formatDate(job.endDate)}` : job.period ? "" : "— Present"}
                    </span>
                  </div>
                  <p className="min-item-company">{job.company}</p>
                  {job.description && <p className="min-item-desc">{job.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Education ── */}
        {education.length > 0 && (
          <section className="min-section" data-section="education" id="education">
            <h3 className="min-section-title">Education</h3>
            <div className="min-grid-list">
              {education.map((edu, i) => (
                <div key={i} className="min-item">
                  <div className="min-item-header">
                    <h4 className="min-item-title">{edu.degree} {edu.field ? `in ${edu.field}` : ""}</h4>
                    <span className="min-item-meta">
                      {formatDate(edu.startDate || edu.period)} {edu.endDate ? `— ${formatDate(edu.endDate)}` : ""}
                    </span>
                  </div>
                  <p className="min-item-company">{edu.institution || edu.school}</p>
                  {edu.details && <p className="min-item-desc">{edu.details}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Certifications & Achievements ── */}
        {(certifications.length > 0 || achievements.length > 0) && (
          <section className="min-section" id="awards">
            <h3 className="min-section-title">Awards & Certifications</h3>
            <div className="min-grid-list">
              {certifications.map((cert, i) => (
                <div key={`cert-${i}`} className="min-item">
                  <h4 className="min-item-title">{cert.title}</h4>
                  <p className="min-item-company">{cert.issuer}</p>
                </div>
              ))}
              {achievements.map((ach, i) => (
                <div key={`ach-${i}`} className="min-item">
                  <h4 className="min-item-title">{ach.title}</h4>
                  <p className="min-item-company">{ach.organization}</p>
                  {ach.description && <p className="min-item-desc">{ach.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

      </main>

      <footer className="min-footer">
        <p>
          {profile.name && <span>{profile.name} © {new Date().getFullYear()}</span>}
        </p>
      </footer>
    </div>
  );
}

/* ══════════════════════════ SCOPED CSS ══════════════════════════ */

const MINIMAL_CSS = `
  .min-wrapper {
    font-family: var(--min-font-body, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--min-font-size, 16px);
    color: var(--min-text);
    background-color: var(--min-bg);
    line-height: 1.6;
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
  }
  .min-wrapper h1, .min-wrapper h2, .min-wrapper h3, .min-wrapper h4 {
    font-family: var(--min-font-heading, ui-sans-serif, system-ui, sans-serif);
  }

  /* Typography */
  h1, h2, h3, h4, h5, h6 { margin: 0; font-weight: normal; }
  p { margin: 0 0 1rem 0; }
  a { color: var(--min-primary); text-decoration: none; transition: opacity 0.2s; }
  a:hover { opacity: 0.7; }

  /* Navigation */
  .min-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 2rem 5%;
    max-width: 768px;
    margin: 0 auto;
  }
  .min-logo {
    font-weight: 600;
    font-size: 1rem;
    color: var(--min-text);
  }
  .min-nav-links {
    display: flex;
    gap: 1.5rem;
  }
  .min-nav-link {
    font-size: 0.875rem;
    color: var(--min-text-muted);
  }
  .min-nav-link.active, .min-nav-link:hover {
    color: var(--min-primary);
  }

  /* Layout */
  .min-main {
    max-width: 768px;
    margin: 0 auto;
    padding: 2rem 5% 6rem;
  }
  
  .min-section {
    padding: 3rem 0;
    border-top: 1px solid var(--min-border);
  }
  
  .min-section-title {
    font-size: 0.875rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--min-text-muted);
    margin-bottom: 2rem;
  }

  /* Hero */
  .min-hero {
    padding-bottom: 4rem;
  }
  .min-avatar-wrap {
    margin-bottom: 2rem;
  }
  .min-avatar {
    border-radius: 9999px;
    object-fit: cover;
  }
  .min-title {
    font-size: 2.5rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--min-text);
    margin-bottom: 0.5rem;
  }
  .min-subtitle {
    font-size: 1.25rem;
    color: var(--min-text-muted);
    margin-bottom: 1rem;
  }
  .min-location {
    font-size: 0.875rem;
    color: var(--min-text-muted);
    margin-bottom: 2rem;
  }
  .min-links {
    display: flex;
    gap: 1.5rem;
    flex-wrap: wrap;
    font-size: 0.875rem;
  }
  .min-links a {
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  /* Content */
  .min-text-content p {
    font-size: 1rem;
    color: var(--min-text);
  }
  .min-lead {
    font-size: 1.125rem !important;
    margin-bottom: 1.5rem !important;
  }

  /* Skills */
  .min-skills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .min-skill {
    padding: 0.375rem 0.875rem;
    background: transparent;
    border: 1px solid var(--min-border);
    border-radius: 4px;
    font-size: 0.875rem;
    color: var(--min-text);
  }
  .min-skill-level {
    color: var(--min-text-muted);
  }

  /* Lists (Experience / Education) */
  .min-grid-list {
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
  }
  .min-item-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 1rem;
    margin-bottom: 0.25rem;
  }
  .min-item-title {
    font-weight: 600;
    font-size: 1rem;
    color: var(--min-text);
  }
  .min-item-meta {
    font-size: 0.875rem;
    color: var(--min-text-muted);
    font-feature-settings: "tnum";
    font-variant-numeric: tabular-nums;
  }
  .min-item-company {
    font-size: 0.875rem;
    color: var(--min-text-muted);
    margin-bottom: 0.75rem;
  }
  .min-item-desc {
    font-size: 0.9375rem;
    color: var(--min-text);
  }

  /* Footer */
  .min-footer {
    border-top: 1px solid var(--min-border);
    padding: 2rem 5%;
    text-align: center;
    font-size: 0.875rem;
    color: var(--min-text-muted);
  }
`;
