"use client";

import Image from "next/image";
import CareNav from "./_layout";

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
  primaryColor: "#0284c7", // teal/blue
  secondaryColor: "#0369a1",
  backgroundColor: "#f8fafc", // off-white/slate
  textColor: "#0f172a",
  textMutedColor: "#475569",
  borderRadius: "12px",
  headingFont: "",
  bodyFont: "",
  fontSize: "",
  lineHeight: "",
  letterSpacing: "",
};

export default function CareTemplate({ portfolio, customization = {}, isDarkMode = false, previewViewport = null }) {
  const {
    profile = {},
    about = {},
    skills = [],
    experience = [],
    education = [],
    certifications = [],
    socialLinks = {},
  } = portfolio;

  const c = { ...DEFAULT_CUSTOMIZATION, ...customization };
  const headingFontStack = c.headingFont ? `'${c.headingFont}', ` : "";
  const bodyFontStack    = c.bodyFont    ? `'${c.bodyFont}', `    : "";

  const customVars = `
    :root {
      --care-primary:      ${c.primaryColor};
      --care-secondary:    ${c.secondaryColor};
      --care-bg:           ${c.backgroundColor};
      --care-text:         ${c.textColor};
      --care-text-muted:   ${c.textMutedColor};
      --care-border:       ${c.textMutedColor}33;
      --care-radius:       ${c.borderRadius || "12px"};
      --care-font-heading: ${headingFontStack}ui-sans-serif, system-ui, sans-serif;
      --care-font-body:    ${bodyFontStack}ui-sans-serif, system-ui, sans-serif;
      --care-font-size:    ${c.fontSize ? c.fontSize + "px" : "16px"};
      --care-line-height:  ${c.lineHeight || "1.6"};
      --care-letter-spacing: ${c.letterSpacing ? c.letterSpacing + "px" : "0px"};
    }
  `;

  const navLinks = [
    { id: "about", label: "About" },
  ];
  if (skills.length > 0) navLinks.push({ id: "expertise", label: "Expertise" });
  if (experience.length > 0) navLinks.push({ id: "experience", label: "Experience" });
  if (education.length > 0) navLinks.push({ id: "education", label: "Education" });
  if (certifications.length > 0) navLinks.push({ id: "certifications", label: "Certifications" });

  const hasSocial = Object.entries(socialLinks).some(([k, v]) => k !== "customLinks" && v);

  return (
    <div className="care-wrapper">
      <style>{CARE_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: customVars }} />

      <CareNav navLinks={navLinks} name={profile.name?.split(" ")[0]} />

      <main className="care-main">
        {/* ── Hero ── */}
        <section className="care-hero" data-section="hero" id="hero">
          <div className="care-hero-content">
            <h1 className="care-title">{profile.name || "Dr. Your Name"}</h1>
            <h2 className="care-subtitle">{profile.headline || "Medical Professional Specialist"}</h2>
            {profile.location && <p className="care-location">📍 {profile.location}</p>}
            
            {(profile.email || hasSocial || profile.resumeUrl) && (
              <div className="care-links">
                {profile.email && <a href={`mailto:${profile.email}`} className="care-btn">Contact Clinic</a>}
                {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="care-btn-outline">View Full CV</a>}
              </div>
            )}
          </div>
          {profile.avatar && (
            <div className="care-avatar-wrap">
              <Image
                src={profile.avatar}
                alt={profile.name ?? "Avatar"}
                width={200}
                height={200}
                className="care-avatar"
                unoptimized
              />
            </div>
          )}
        </section>

        {/* ── About ── */}
        {about.summary && (
          <section className="care-section care-about" data-section="about" id="about">
            <div className="care-section-header">
              <h2 className="care-section-title">Professional Summary</h2>
              <div className="care-title-line"></div>
            </div>
            <p className="care-summary">{about.summary}</p>
          </section>
        )}

        {/* ── Expertise / Skills ── */}
        {skills.length > 0 && (
          <section className="care-section" data-section="expertise" id="expertise">
             <div className="care-section-header">
              <h2 className="care-section-title">Areas of Expertise</h2>
              <div className="care-title-line"></div>
            </div>
            <div className="care-skills">
              {skills.map((skill, i) => (
                <span key={i} className="care-skill-tag">
                  {skill.name || skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* ── Clinical Experience ── */}
        {experience.length > 0 && (
          <section className="care-section" data-section="experience" id="experience">
            <div className="care-section-header">
              <h2 className="care-section-title">Clinical Experience</h2>
              <div className="care-title-line"></div>
            </div>
            <div className="care-timeline">
              {experience.map((exp, i) => (
                <div key={exp._id || i} className="care-timeline-item">
                  <div className="care-timeline-marker"></div>
                  <div className="care-timeline-content">
                    <h3 className="care-item-title">{exp.role}</h3>
                    <div className="care-item-meta">
                      <span className="care-company">{exp.company}</span>
                      <span className="care-date">
                        {formatDate(exp.startDate)} — {formatDate(exp.endDate) || "Present"}
                      </span>
                    </div>
                    {exp.location && <p className="care-item-location">{exp.location}</p>}
                    {exp.description && <p className="care-item-desc">{exp.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Education & Training ── */}
        {education.length > 0 && (
          <section className="care-section" data-section="education" id="education">
            <div className="care-section-header">
              <h2 className="care-section-title">Education & Training</h2>
              <div className="care-title-line"></div>
            </div>
            <div className="care-grid">
              {education.map((edu, i) => (
                <div key={edu._id || i} className="care-card">
                  <h3 className="care-item-title">{edu.degree} {edu.field ? `in ${edu.field}` : ""}</h3>
                  <div className="care-item-meta">
                    <span className="care-institution">{edu.institution}</span>
                    <span className="care-date">
                      {formatDate(edu.startDate)} — {formatDate(edu.endDate) || "Present"}
                    </span>
                  </div>
                  {edu.description && <p className="care-item-desc">{edu.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Certifications & Licenses ── */}
        {certifications.length > 0 && (
          <section className="care-section" data-section="certifications" id="certifications">
            <div className="care-section-header">
              <h2 className="care-section-title">Board Certifications & Licenses</h2>
              <div className="care-title-line"></div>
            </div>
            <ul className="care-list">
              {certifications.map((cert, i) => (
                <li key={cert._id || i} className="care-list-item">
                  <div className="care-cert-icon">✓</div>
                  <div>
                    <strong className="care-cert-name">{cert.name}</strong>
                    <div className="care-cert-meta">
                      {cert.issuer && <span>{cert.issuer}</span>}
                      {cert.date && <span> • {formatDate(cert.date)}</span>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      
      <footer className="care-footer">
        <p>© {new Date().getFullYear()} {profile.name || "Dr. Your Name"}. All rights reserved.</p>
        <div className="care-footer-links">
           {socialLinks.linkedin && <a href={socialLinks.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
           {socialLinks.twitter && <a href={socialLinks.twitter} target="_blank" rel="noreferrer">Twitter</a>}
        </div>
      </footer>
    </div>
  );
}

/* ════════════════════════ CSS STYLES ════════════════════════ */

const CARE_CSS = `
  .care-wrapper {
    font-family: var(--care-font-body);
    font-size: var(--care-font-size);
    line-height: var(--care-line-height);
    letter-spacing: var(--care-letter-spacing);
    color: var(--care-text);
    background-color: var(--care-bg);
    min-height: 100vh;
    scroll-behavior: smooth;
  }
  h1, h2, h3, h4, h5, h6 {
    font-family: var(--care-font-heading);
    margin-top: 0;
    font-weight: 600;
  }
  a {
    color: var(--care-primary);
    text-decoration: none;
    transition: color 0.2s;
  }
  a:hover {
    color: var(--care-secondary);
  }
  
  /* ── Navigation ── */
  .care-nav {
    position: sticky;
    top: 0;
    z-index: 50;
    background: transparent;
    transition: all 0.3s ease;
    padding: 1rem 0;
  }
  .care-nav.scrolled {
    background: var(--care-bg);
    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
    padding: 0.75rem 0;
  }
  .care-nav-container {
    max-width: 1000px;
    margin: 0 auto;
    padding: 0 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .care-logo {
    font-family: var(--care-font-heading);
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--care-primary);
    letter-spacing: -0.025em;
  }
  .care-nav-links {
    display: flex;
    gap: 1.5rem;
  }
  .care-nav-link {
    color: var(--care-text-muted);
    font-size: 0.95rem;
    font-weight: 500;
    padding: 0.5rem 0;
    border-bottom: 2px solid transparent;
  }
  .care-nav-link:hover, .care-nav-link.active {
    color: var(--care-primary);
    border-bottom-color: var(--care-primary);
  }

  /* ── Layout & Main ── */
  .care-main {
    max-width: 900px;
    margin: 0 auto;
    padding: 2rem 2rem 6rem;
    display: flex;
    flex-direction: column;
    gap: 5rem;
  }

  /* ── Hero ── */
  .care-hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 3rem;
    padding-top: 3rem;
  }
  .care-hero-content {
    flex: 1;
  }
  .care-title {
    font-size: clamp(2rem, 5vw, 3.5rem);
    color: var(--care-primary);
    line-height: 1.1;
    margin-bottom: 0.5rem;
  }
  .care-subtitle {
    font-size: clamp(1.1rem, 2vw, 1.5rem);
    color: var(--care-text-muted);
    font-weight: 400;
    margin-bottom: 1rem;
  }
  .care-location {
    color: var(--care-text-muted);
    margin-bottom: 2rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .care-links {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .care-btn {
    background: var(--care-primary);
    color: #fff;
    padding: 0.75rem 1.5rem;
    border-radius: var(--care-radius);
    font-weight: 500;
    transition: background 0.2s;
  }
  .care-btn:hover {
    background: var(--care-secondary);
    color: #fff;
  }
  .care-btn-outline {
    background: transparent;
    color: var(--care-primary);
    padding: 0.75rem 1.5rem;
    border: 1px solid var(--care-primary);
    border-radius: var(--care-radius);
    font-weight: 500;
    transition: all 0.2s;
  }
  .care-btn-outline:hover {
    background: var(--care-primary);
    color: #fff;
  }
  .care-avatar-wrap {
    flex-shrink: 0;
  }
  .care-avatar {
    border-radius: var(--care-radius);
    object-fit: cover;
    box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04);
    border: 4px solid #fff;
  }

  /* ── Sections ── */
  .care-section-header {
    margin-bottom: 2rem;
  }
  .care-section-title {
    font-size: 1.75rem;
    color: var(--care-text);
    margin-bottom: 0.5rem;
  }
  .care-title-line {
    height: 3px;
    width: 60px;
    background: var(--care-primary);
    border-radius: 2px;
  }

  /* ── About ── */
  .care-summary {
    font-size: 1.1rem;
    color: var(--care-text-muted);
    line-height: 1.8;
  }

  /* ── Skills ── */
  .care-skills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .care-skill-tag {
    background: #fff;
    color: var(--care-primary);
    border: 1px solid var(--care-border);
    padding: 0.5rem 1rem;
    border-radius: 99px; /* Pill shape */
    font-size: 0.95rem;
    font-weight: 500;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  }

  /* ── Timeline (Experience) ── */
  .care-timeline {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    border-left: 2px solid var(--care-border);
    padding-left: 2rem;
    margin-left: 1rem;
  }
  .care-timeline-item {
    position: relative;
  }
  .care-timeline-marker {
    position: absolute;
    left: -2.4rem;
    top: 0.25rem;
    width: 1rem;
    height: 1rem;
    background: var(--care-bg);
    border: 3px solid var(--care-primary);
    border-radius: 50%;
  }
  .care-item-title {
    font-size: 1.25rem;
    margin-bottom: 0.25rem;
    color: var(--care-text);
  }
  .care-item-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    color: var(--care-primary);
    font-weight: 500;
    font-size: 0.95rem;
    margin-bottom: 0.5rem;
  }
  .care-date {
    color: var(--care-text-muted);
    font-weight: 400;
  }
  .care-item-location {
    font-size: 0.9rem;
    color: var(--care-text-muted);
    margin-bottom: 0.5rem;
  }
  .care-item-desc {
    color: var(--care-text-muted);
    line-height: 1.6;
  }

  /* ── Cards (Education) ── */
  .care-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
  }
  .care-card {
    background: #fff;
    border: 1px solid var(--care-border);
    border-radius: var(--care-radius);
    padding: 1.5rem;
    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
  }
  .care-institution {
    color: var(--care-primary);
    font-weight: 500;
  }

  /* ── Certifications List ── */
  .care-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }
  .care-list-item {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
    background: #fff;
    padding: 1rem 1.5rem;
    border-radius: var(--care-radius);
    border: 1px solid var(--care-border);
  }
  .care-cert-icon {
    background: var(--care-primary);
    color: #fff;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    font-weight: bold;
    flex-shrink: 0;
    margin-top: 0.1rem;
  }
  .care-cert-name {
    display: block;
    font-size: 1.1rem;
    margin-bottom: 0.25rem;
  }
  .care-cert-meta {
    font-size: 0.9rem;
    color: var(--care-text-muted);
  }

  /* ── Footer ── */
  .care-footer {
    border-top: 1px solid var(--care-border);
    padding: 3rem 2rem;
    text-align: center;
    color: var(--care-text-muted);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
  }
  .care-footer-links {
    display: flex;
    gap: 1.5rem;
  }

  /* ── Responsive ── */
  @media (max-width: 768px) {
    .care-hero {
      flex-direction: column-reverse;
      text-align: center;
    }
    .care-location, .care-links {
      justify-content: center;
    }
    .care-title-line {
      margin-left: auto;
      margin-right: auto;
    }
    .care-section-header {
      text-align: center;
    }
    .care-timeline {
      margin-left: 0;
      padding-left: 1.5rem;
    }
    .care-timeline-marker {
      left: -1.9rem;
    }
    .care-nav-container {
      flex-direction: column;
      gap: 1rem;
    }
  }
`;
