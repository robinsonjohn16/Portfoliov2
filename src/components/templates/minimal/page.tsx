"use client";

import Image from "next/image";
import MinimalNav from "./_layout";
import { getTemplateIcon, SOCIAL_ORDER } from "@/lib/template-icons";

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
  secondaryColor: "#4b5563",
  backgroundColor: "#ffffff",
  textColor: "#111827",
  textMutedColor: "#6b7280",
  borderRadius: "12px",
  headingFont: "",
  bodyFont: "",
  fontSize: "",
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
      --min-border:       color-mix(in oklab, var(--min-text) 8%, transparent);
      --min-radius:       ${c.borderRadius  || "12px"};
      --min-font-heading: ${headingFontStack}"Inter", ui-sans-serif, system-ui, sans-serif;
      --min-font-body:    ${bodyFontStack}"Inter", ui-sans-serif, system-ui, sans-serif;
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
    <div className={`min-wrapper ${isDarkMode ? "min-dark" : ""}`}>
      <style>{MINIMAL_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: customVars }} />

      <MinimalNav navLinks={navLinks} name={profile.name?.split(" ")[0]} />

      <main className="min-main">
        {/* ── Hero ── */}
        <section className="min-hero" data-section="hero" id="hero">
          <div className="min-hero-content">
            {profile.avatar && (
              <div className="min-avatar-wrap">
                <Image
                  src={profile.avatar}
                  alt={profile.name ?? "Avatar"}
                  width={100}
                  height={100}
                  className="min-avatar"
                  unoptimized
                />
              </div>
            )}
            <div className="min-hero-text">
              <h1 className="min-title">{profile.name || "Your Name"}</h1>
              <h2 className="min-subtitle">{profile.headline || "Your Professional Title"}</h2>
              {profile.location && <p className="min-location">{profile.location}</p>}
              
              {(profile.email || hasSocial || profile.resumeUrl) && (
                <div className="min-links">
                  {profile.email && <a href={`mailto:${profile.email}`} className="min-link-btn">Email</a>}
                  {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="min-link-btn">Resume</a>}
                  {SOCIAL_ORDER.map((key) =>
                    socialLinks[key] ? (
                      <a key={key} href={socialLinks[key]} target="_blank" rel="noopener noreferrer" className="min-link-btn">
                        {getTemplateIcon(key, { size: 14 })}
                      </a>
                    ) : null
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── About ── */}
        {(about.summary || about.description) && (
          <section className="min-section" data-section="about" id="about">
            <h3 className="min-section-title">About</h3>
            <div className="min-text-content">
              {about.summary && <p className="min-lead">{about.summary}</p>}
              {about.description && <p className="min-desc">{about.description}</p>}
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
                  {skill.name} {skill.level && <span className="min-skill-level">{skill.level}</span>}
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
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .min-wrapper {
    font-family: var(--min-font-body);
    font-size: var(--min-font-size);
    color: var(--min-text);
    background-color: var(--min-bg);
    line-height: 1.6;
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
    transition: background-color 0.3s ease, color 0.3s ease;
  }
  .min-wrapper h1, .min-wrapper h2, .min-wrapper h3, .min-wrapper h4 {
    font-family: var(--min-font-heading);
    letter-spacing: -0.02em;
  }

  /* Typography */
  h1, h2, h3, h4, h5, h6 { margin: 0; font-weight: 600; }
  p { margin: 0; }
  a { color: inherit; text-decoration: none; transition: all 0.2s ease; }

  /* Navigation */
  .min-nav {
    position: sticky;
    top: 0;
    z-index: 50;
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--min-border);
  }
  .min-nav-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 0;
    max-width: 800px;
    margin: 0 auto;
    width: 90%;
  }
  .min-logo {
    font-weight: 700;
    font-size: 1.1rem;
    color: var(--min-text);
  }
  .min-nav-links {
    display: flex;
    gap: 2rem;
  }
  .min-nav-link {
    font-size: 0.9rem;
    font-weight: 500;
    color: var(--min-text-muted);
  }
  .min-nav-link.active, .min-nav-link:hover {
    color: var(--min-primary);
  }

  /* Layout */
  .min-main {
    max-width: 800px;
    margin: 0 auto;
    padding: 4rem 5% 8rem;
  }
  
  .min-section {
    padding: 4rem 0;
    border-top: 1px solid var(--min-border);
  }
  
  .min-section-title {
    font-size: 0.8rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--min-text-muted);
    margin-bottom: 2.5rem;
  }

  /* Hero */
  .min-hero {
    padding-bottom: 6rem;
  }
  .min-hero-content {
    display: flex;
    align-items: center;
    gap: 3rem;
  }
  .min-avatar-wrap {
    flex-shrink: 0;
  }
  .min-avatar {
    border-radius: 24px;
    object-fit: cover;
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05);
  }
  .min-title {
    font-size: 3.5rem;
    font-weight: 800;
    line-height: 1;
    margin-bottom: 0.75rem;
    color: var(--min-text);
  }
  .min-subtitle {
    font-size: 1.5rem;
    font-weight: 500;
    color: var(--min-text-muted);
    margin-bottom: 1.5rem;
  }
  .min-location {
    font-size: 0.95rem;
    color: var(--min-text-muted);
    margin-bottom: 2rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .min-links {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .min-link-btn {
    font-size: 0.9rem;
    font-weight: 600;
    padding: 0.5rem 1rem;
    border-radius: 8px;
    background: color-mix(in oklab, var(--min-text) 5%, transparent);
    color: var(--min-text);
  }
  .min-link-btn:hover {
    background: var(--min-primary);
    color: #fff;
    transform: translateY(-2px);
  }

  /* Content */
  .min-text-content {
    max-width: 65ch;
  }
  .min-lead {
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.5;
    margin-bottom: 2rem;
    color: var(--min-text);
  }
  .min-desc {
    color: var(--min-text-muted);
    line-height: 1.7;
  }

  /* Skills */
  .min-skills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .min-skill {
    padding: 0.5rem 1rem;
    background: #fff;
    border: 1px solid var(--min-border);
    border-radius: 12px;
    font-size: 0.9rem;
    font-weight: 500;
    color: var(--min-text);
    transition: all 0.2s ease;
  }
  .min-skill:hover {
    border-color: var(--min-primary);
    transform: translateY(-2px);
  }
  .min-skill-level {
    font-size: 0.8rem;
    color: var(--min-text-muted);
    margin-left: 0.5rem;
    opacity: 0.7;
  }

  /* Lists (Experience / Education) */
  .min-grid-list {
    display: flex;
    flex-direction: column;
    gap: 3.5rem;
  }
  .min-item {
    position: relative;
  }
  .min-item-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1.5rem;
    margin-bottom: 0.5rem;
  }
  .min-item-title {
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--min-text);
  }
  .min-item-meta {
    font-size: 0.9rem;
    font-weight: 500;
    color: var(--min-text-muted);
    white-space: nowrap;
  }
  .min-item-company {
    font-size: 1rem;
    font-weight: 600;
    color: var(--min-primary);
    margin-bottom: 1rem;
  }
  .min-item-desc {
    font-size: 1rem;
    color: var(--min-text-muted);
    line-height: 1.6;
  }

  /* Footer */
  .min-footer {
    border-top: 1px solid var(--min-border);
    padding: 4rem 0;
    text-align: center;
    font-size: 0.9rem;
    color: var(--min-text-muted);
  }

  /* Dark Mode */
  .min-dark {
    --min-bg: #0a0a0a;
    --min-text: #f3f4f6;
    --min-text-muted: #9ca3af;
  }
  .min-dark .min-nav {
    background: rgba(10, 10, 10, 0.8);
  }
  .min-dark .min-skill, .min-dark .min-link-btn {
    background: #1a1a1a;
  }

  @media (max-width: 768px) {
    .min-hero-content { flex-direction: column; text-align: center; gap: 2rem; }
    .min-title { font-size: 2.5rem; }
    .min-links { justify-content: center; }
    .min-item-header { flex-direction: column; gap: 0.25rem; }
    .min-nav-links { display: none; }
  }
`;
