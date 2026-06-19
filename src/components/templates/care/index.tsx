"use client";

import Image from "next/image";
import { useEffect, useMemo } from "react";
import CareLayout from "./_layout";
import { getTemplateIcon, getPlatformLabel, SOCIAL_ORDER } from "@/lib/template-icons";

const DEFAULT_CUSTOMIZATION = {
  primaryColor: "#6366f1",
  secondaryColor: "#8b5cf6",
  backgroundColor: "#020617",
  textColor: "#e2e8f0",
  textMutedColor: "#94a3b8",
  borderRadius: "18px",
  headingFont: "",
  bodyFont: "",
  logoUrl: "",
  faviconUrl: "",
};


function formatDate(str) {
  if (!str || typeof str !== "string") return "";
  if (str.toLowerCase() === "present") return "Present";
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function formatRange(start, end, isCurrent) {
  const from = formatDate(start);
  const to = isCurrent ? "Present" : formatDate(end);
  if (!from && !to) return "";
  if (!from) return to;
  if (!to) return from;
  return `${from} - ${to}`;
}

export default function CareTemplate({
  portfolio,
  customization = {},
  isDarkMode = true,
  previewViewport = null,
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
      --care-accent: ${c.primaryColor};
      --care-accent-2: ${c.secondaryColor};
      --care-bg: ${c.backgroundColor};
      --care-ink: ${c.textColor};
      --care-ink-soft: ${c.textMutedColor};
      --care-border: color-mix(in oklab, var(--care-ink) 12%, transparent);
      --care-radius: ${c.borderRadius || "18px"};
      --care-font-heading: ${headingFontStack}"Space Grotesk", ui-sans-serif, system-ui, sans-serif;
      --care-font-body: ${bodyFontStack}"Inter", ui-sans-serif, system-ui, sans-serif;
    }
  `;

  const groupedSkills = useMemo(() => {
    return skills.reduce((acc, item) => {
      const category = (item?.category || "General").trim() || "General";
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    }, /** @type {Record<string, any[]>} */ ({}));
  }, [skills]);

  const hasSocial = Object.entries(socialLinks).some(
    ([k, v]) => k !== "customLinks" && Boolean(v)
  );
  const hasCustomLinks =
    Array.isArray(socialLinks?.customLinks) && socialLinks.customLinks.length > 0;

  const navLinks = [
    { label: "Home", href: "#home" },
    (about.summary || about.description) && { label: "About", href: "#about" },
    skills.length > 0 && { label: "Skills", href: "#skills" },
    projects.length > 0 && { label: "Projects", href: "#projects" },
    experience.length > 0 && { label: "Experience", href: "#experience" },
    (certifications.length > 0 || achievements.length > 0) && {
      label: "Certificates",
      href: "#certificates",
    },
    education.length > 0 && { label: "Education", href: "#education" },
    (profile.email || hasSocial || hasCustomLinks) && {
      label: "Contact",
      href: "#contact",
    },
  ].filter(Boolean);

  const previewClass =
    previewViewport === "mobile"
      ? " care-preview-mobile"
      : previewViewport === "tablet"
        ? " care-preview-tablet"
        : "";

  useEffect(() => {
    if (!faviconUrl || typeof document === "undefined") return;
    const rels = ["icon", "shortcut icon", "apple-touch-icon"];
    rels.forEach((rel) => {
      let node = document.head.querySelector(`link[rel="${rel}"]`);
      if (!node) {
        node = document.createElement("link");
        node.setAttribute("rel", rel);
        document.head.appendChild(node);
      }
      node.setAttribute("href", faviconUrl);
    });
  }, [faviconUrl]);

  return (
    <div className={`care-root${isDarkMode ? " care-dark" : ""}${previewClass}`}>
      <style>{CARE_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: customVars }} />
      <CareLayout
        navLinks={navLinks}
        brandName={profile.name?.split(" ")?.[0] || "Portfolio"}
        email={profile.email}
      >
        <section className="care-hero" id="home" data-section="home">
          <div className="care-shell care-hero-grid">
            <div className="care-hero-copy">
              <span className="care-pill">
                {profile.availability || "Available for freelance work"}
              </span>
              <h1>
                Creative <span className="care-gradient">Developer</span> & Designer
              </h1>
              <p>
                {profile.tagline ||
                  about.summary ||
                  "I craft interactive experiences that merge art with technology."}
              </p>
              <div className="care-cta-row">
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className="care-btn care-btn-solid">
                    Let's Talk
                  </a>
                )}
                {profile.resumeUrl && (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="care-btn care-btn-ghost"
                  >
                    Download CV
                  </a>
                )}
              </div>
              {(hasSocial || hasCustomLinks) && (
                <div className="care-socials">
                  {SOCIAL_ORDER.map((key) =>
                    socialLinks[key] ? (
                      <a key={key} href={socialLinks[key]} target="_blank" rel="noopener noreferrer" aria-label={getPlatformLabel(key)}>
                        {getTemplateIcon(key, { size: 16 })}
                        {getPlatformLabel(key)}
                      </a>
                    ) : null
                  )}
                  {hasCustomLinks &&
                    socialLinks.customLinks.map((link, idx) =>
                      link?.url ? (
                        <a key={`${link.url}-${idx}`} href={link.url} target="_blank" rel="noopener noreferrer">
                          {link.label || "Link"}
                        </a>
                      ) : null
                    )}
                </div>
              )}
            </div>
            <div className="care-hero-card">
              {profile.avatar ? (
                <div className="care-hero-photo">
                  <Image src={profile.avatar} alt={profile.name || "Profile"} fill unoptimized />
                </div>
              ) : (
                <div className="care-hero-photo care-hero-photo-fallback" />
              )}
              <div className="care-stats">
                <div>
                  <strong>{about?.yearsOfExperience ? `${about.yearsOfExperience}+` : "0+"}</strong>
                  <span>Years Experience</span>
                </div>
                <div>
                  <strong>{projects.length}+</strong>
                  <span>Projects</span>
                </div>
                <div>
                  <strong>{experience.length}+</strong>
                  <span>Roles</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {(about.summary || about.description) && (
          <section className="care-section" id="about" data-section="about">
            <div className="care-shell">
              <p className="care-kicker">About Me</p>
              <h2>Building Digital Experiences That Matter</h2>
              {about.summary && <p className="care-lead">{about.summary}</p>}
              {about.description && <p className="care-copy">{about.description}</p>}
              {Array.isArray(about.highlights) && about.highlights.length > 0 && (
                <div className="care-highlight-grid">
                  {about.highlights.filter(Boolean).map((item, idx) => (
                    <article key={`${item}-${idx}`} className="care-card">
                      {item}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {skills.length > 0 && (
          <section className="care-section" id="skills" data-section="skills">
            <div className="care-shell">
              <p className="care-kicker">My Arsenal</p>
              <h2>Technical Skills</h2>
              <div className="care-skill-groups">
                {Object.entries(groupedSkills).map(([category, categorySkills]) => (
                  <article key={category} className="care-card">
                    <h3>{category}</h3>
                    <div className="care-skills">
                      {(Array.isArray(categorySkills) ? categorySkills : []).map((skill, idx) => (
                        <div key={`${category}-${skill?.name}-${idx}`} className="care-skill-row">
                          <div className="care-skill-head">
                            <span>{skill?.name || "Skill"}</span>
                            {typeof skill?.level === "number" && <span>{skill.level}%</span>}
                          </div>
                          {typeof skill?.level === "number" && (
                            <div className="care-progress">
                              <span style={{ width: `${Math.max(0, Math.min(100, skill.level))}%` }} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className="care-section" id="projects" data-section="projects">
            <div className="care-shell">
              <p className="care-kicker">Portfolio</p>
              <h2>Featured Projects</h2>
              <div className="care-project-grid">
                {projects.map((project, idx) => (
                  <article key={`${project?.title}-${idx}`} className="care-card care-project">
                    {project?.thumbnail || project?.image ? (
                      <div className="care-project-thumb">
                        <Image
                          src={project.thumbnail || project.image}
                          alt={project?.title || "Project"}
                          fill
                          unoptimized
                        />
                      </div>
                    ) : (
                      <div className="care-project-thumb care-project-thumb-fallback" />
                    )}
                    <h3>{project?.title || "Project"}</h3>
                    {project?.description && <p className="care-copy">{project.description}</p>}
                    {Array.isArray(project?.technologies) && project.technologies.length > 0 && (
                      <div className="care-tags">
                        {project.technologies.slice(0, 4).map((tech, tIdx) => (
                          <span key={`${tech}-${tIdx}`}>{tech}</span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {experience.length > 0 && (
          <section className="care-section" id="experience" data-section="experience">
            <div className="care-shell">
              <p className="care-kicker">Career Path</p>
              <h2>Work Experience</h2>
              <div className="care-timeline">
                {experience.map((item, idx) => (
                  <article key={`${item?.company}-${idx}`} className="care-card">
                    <div className="care-item-head">
                      <h3>
                        {item?.role || item?.title || "Role"}
                        {item?.company ? ` @ ${item.company}` : ""}
                      </h3>
                      <span>{formatRange(item?.startDate, item?.endDate, item?.currentlyWorking)}</span>
                    </div>
                    {(item?.location || item?.type) && (
                      <p className="care-meta">
                        {item.location}
                        {item.location && item.type ? " - " : ""}
                        {item.type}
                      </p>
                    )}
                    {item?.description && <p className="care-copy">{item.description}</p>}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {(certifications.length > 0 || achievements.length > 0) && (
          <section className="care-section" id="certificates" data-section="certificates">
            <div className="care-shell">
              <p className="care-kicker">Credentials</p>
              <h2>Certificates & Achievements</h2>
              <div className="care-cert-grid">
                {certifications.map((cert, idx) => (
                  <article key={`cert-${idx}`} className="care-card">
                    <h3>{cert?.title || "Certification"}</h3>
                    {cert?.issuer && <p className="care-copy">{cert.issuer}</p>}
                    {(cert?.issueDate || cert?.expiryDate) && (
                      <p className="care-meta">
                        {formatDate(cert.issueDate)}
                        {cert.expiryDate ? ` - ${formatDate(cert.expiryDate)}` : ""}
                      </p>
                    )}
                  </article>
                ))}
                {achievements.map((ach, idx) => (
                  <article key={`ach-${idx}`} className="care-card">
                    <h3>{ach?.title || "Achievement"}</h3>
                    {ach?.organization && <p className="care-copy">{ach.organization}</p>}
                    {ach?.description && <p className="care-copy">{ach.description}</p>}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="care-section" id="education" data-section="education">
            <div className="care-shell">
              <p className="care-kicker">Learning</p>
              <h2>Education</h2>
              <div className="care-cert-grid">
                {education.map((ed, idx) => (
                  <article key={`${ed?.institution}-${idx}`} className="care-card">
                    <h3>{ed?.institution || ed?.school || "Institution"}</h3>
                    <p className="care-copy">
                      {ed?.degree || ""}
                      {ed?.degree && ed?.field ? " in " : ""}
                      {ed?.field || ""}
                    </p>
                    <p className="care-meta">{formatRange(ed?.startDate, ed?.endDate, false)}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {(testimonials || []).length > 0 && (
          <section className="care-section" id="testimonials" data-section="testimonials">
            <div className="care-shell">
              <p className="care-kicker">Voices</p>
              <h2>Testimonials</h2>
              <div className="care-cert-grid">
                {testimonials.map((item, idx) => (
                  <article key={`${item?.name}-${idx}`} className="care-card">
                    <p className="care-copy">"{item?.message || ""}"</p>
                    <h3>{item?.name || "Client"}</h3>
                    <p className="care-meta">
                      {item?.role || ""}
                      {item?.role && item?.company ? ", " : ""}
                      {item?.company || ""}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {(profile.email || hasSocial || hasCustomLinks) && (
          <section className="care-section" id="contact" data-section="contact">
            <div className="care-shell">
              <p className="care-kicker">Get In Touch</p>
              <h2>Let's Work Together</h2>
              <div className="care-contact-grid">
                <article className="care-card">
                  {profile.email && (
                    <a className="care-contact-link" href={`mailto:${profile.email}`}>
                      {profile.email}
                    </a>
                  )}
                  {profile.phone && (
                    <a className="care-contact-link" href={`tel:${profile.phone}`}>
                      {profile.phone}
                    </a>
                  )}
                  {profile.location && <p className="care-copy">{profile.location}</p>}
                  {profile.website && (
                    <a
                      className="care-contact-link"
                      href={profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {profile.website}
                    </a>
                  )}
                </article>
                <article className="care-card">
                  <h3>Follow Me</h3>
                  <div className="care-socials">
                    {SOCIAL_ORDER.map((key) =>
                      socialLinks[key] ? (
                        <a key={`contact-${key}`} href={socialLinks[key]} target="_blank" rel="noopener noreferrer" aria-label={getPlatformLabel(key)}>
                          {getTemplateIcon(key, { size: 16 })}
                          {getPlatformLabel(key)}
                        </a>
                      ) : null
                    )}
                    {hasCustomLinks &&
                      socialLinks.customLinks.map((link, idx) =>
                        link?.url ? (
                          <a
                            key={`contact-${link.url}-${idx}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {link.label || "Link"}
                          </a>
                        ) : null
                      )}
                  </div>
                </article>
              </div>
            </div>
          </section>
        )}

        <footer className="care-footer">
          <div className="care-shell care-footer-row">
            <p>{`<${profile.name || "Portfolio"} />`}</p>
            <span>© {new Date().getFullYear()} {profile.name || "Portfolio"}. All rights reserved.</span>
          </div>
        </footer>
      </CareLayout>
    </div>
  );
}

const CARE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap');
  .care-root {
    --care-bg-surface: rgba(15, 23, 42, 0.72);
    --care-bg-card: rgba(15, 23, 42, 0.8);
    background:
      radial-gradient(1200px 600px at -10% -10%, color-mix(in oklab, var(--care-accent) 18%, transparent), transparent 60%),
      radial-gradient(1200px 700px at 110% -10%, color-mix(in oklab, var(--care-accent-2) 14%, transparent), transparent 64%),
      var(--care-bg);
    color: var(--care-ink);
    font-family: var(--care-font-body);
    min-height: 100vh;
  }
  .care-root *, .care-root *::before, .care-root *::after { box-sizing: border-box; }
  .care-root h1, .care-root h2, .care-root h3 {
    font-family: var(--care-font-heading);
    letter-spacing: -0.02em;
    margin: 0;
  }
  .care-shell { width: min(1200px, 90vw); margin: 0 auto; }
  .care-hero { min-height: 100vh; display: flex; align-items: center; padding: 120px 0 72px; }
  .care-hero-grid { display: grid; gap: 2rem; grid-template-columns: 1.15fr 0.85fr; align-items: center; }
  .care-pill {
    display: inline-flex;
    margin-bottom: 1rem;
    padding: 0.45rem 0.9rem;
    border-radius: 999px;
    background: color-mix(in oklab, var(--care-accent) 16%, transparent);
    border: 1px solid color-mix(in oklab, var(--care-accent) 28%, transparent);
    color: color-mix(in oklab, var(--care-accent) 75%, #fff);
    font-size: 0.8rem;
    font-weight: 600;
  }
  .care-hero-copy h1 { font-size: clamp(2.5rem, 7vw, 5rem); line-height: 1.02; margin-bottom: 1rem; }
  .care-gradient {
    background: linear-gradient(130deg, var(--care-accent), var(--care-accent-2), #06b6d4);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .care-hero-copy p { margin: 0 0 1.25rem; color: var(--care-ink-soft); line-height: 1.75; max-width: 62ch; }
  .care-cta-row { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.2rem; }
  .care-btn {
    text-decoration: none;
    border-radius: 999px;
    padding: 0.72rem 1.2rem;
    font-size: 0.9rem;
    font-weight: 700;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .care-btn:hover { transform: translateY(-2px); }
  .care-btn-solid {
    color: #fff;
    background: linear-gradient(130deg, var(--care-accent), var(--care-accent-2));
    box-shadow: 0 16px 34px -15px color-mix(in oklab, var(--care-accent) 52%, transparent);
  }
  .care-btn-ghost {
    color: var(--care-ink);
    border: 1px solid var(--care-border);
    background: color-mix(in oklab, var(--care-bg-surface) 90%, transparent);
  }
  .care-socials { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .care-socials a {
    text-decoration: none;
    color: var(--care-ink-soft);
    border: 1px solid var(--care-border);
    background: var(--care-bg-surface);
    border-radius: 999px;
    padding: 0.42rem 0.75rem;
    font-size: 0.78rem;
    font-weight: 600;
    transition: all 0.2s ease;
  }
  .care-socials a:hover { color: #fff; border-color: color-mix(in oklab, var(--care-accent) 60%, transparent); }
  .care-hero-card {
    border: 1px solid var(--care-border);
    border-radius: var(--care-radius);
    padding: 1rem;
    background: var(--care-bg-card);
    backdrop-filter: blur(10px);
  }
  .care-hero-photo { width: 100%; aspect-ratio: 1; border-radius: calc(var(--care-radius) - 6px); overflow: hidden; position: relative; }
  .care-hero-photo img { object-fit: cover; }
  .care-hero-photo-fallback {
    background: linear-gradient(130deg, color-mix(in oklab, var(--care-accent) 30%, transparent), color-mix(in oklab, var(--care-accent-2) 28%, transparent));
  }
  .care-stats {
    margin-top: 0.75rem;
    display: grid;
    gap: 0.6rem;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .care-stats div {
    border: 1px solid var(--care-border);
    background: rgba(2, 6, 23, 0.7);
    border-radius: 12px;
    padding: 0.7rem;
  }
  .care-stats strong { display: block; font-size: 1.2rem; color: #fff; }
  .care-stats span { color: var(--care-ink-soft); font-size: 0.72rem; font-weight: 500; }
  .care-section { padding: 88px 0; border-top: 1px solid var(--care-border); }
  .care-kicker {
    display: inline-flex;
    margin-bottom: 0.8rem;
    padding: 0.4rem 0.7rem;
    border-radius: 999px;
    font-size: 0.74rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--care-accent);
    border: 1px solid color-mix(in oklab, var(--care-accent) 35%, transparent);
    background: color-mix(in oklab, var(--care-accent) 10%, transparent);
  }
  .care-section h2 { font-size: clamp(2rem, 5vw, 3.25rem); margin-bottom: 1rem; }
  .care-lead { font-size: 1.1rem; color: color-mix(in oklab, var(--care-ink) 88%, #fff); line-height: 1.8; margin: 0 0 0.75rem; max-width: 72ch; }
  .care-copy { margin: 0; color: var(--care-ink-soft); line-height: 1.7; }
  .care-highlight-grid, .care-skill-groups, .care-project-grid, .care-cert-grid { display: grid; gap: 1rem; margin-top: 1rem; }
  .care-highlight-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .care-skill-groups { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .care-project-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .care-cert-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .care-card {
    border: 1px solid var(--care-border);
    border-radius: calc(var(--care-radius) - 2px);
    background: var(--care-bg-card);
    padding: 1rem;
    backdrop-filter: blur(10px);
  }
  .care-card h3 { margin-bottom: 0.45rem; font-size: 1.1rem; }
  .care-meta { margin: 0; color: color-mix(in oklab, var(--care-ink-soft) 86%, #fff); font-size: 0.85rem; }
  .care-skills { display: grid; gap: 0.85rem; }
  .care-skill-head { display: flex; justify-content: space-between; align-items: center; font-size: 0.9rem; margin-bottom: 0.35rem; }
  .care-progress {
    width: 100%;
    height: 7px;
    border-radius: 999px;
    overflow: hidden;
    background: rgba(51, 65, 85, 0.85);
  }
  .care-progress span {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--care-accent), var(--care-accent-2));
  }
  .care-project { display: flex; flex-direction: column; }
  .care-project-thumb {
    width: 100%;
    aspect-ratio: 16 / 10;
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 0.8rem;
    position: relative;
  }
  .care-project-thumb img { object-fit: cover; }
  .care-project-thumb-fallback {
    background: linear-gradient(145deg, color-mix(in oklab, var(--care-accent) 22%, transparent), color-mix(in oklab, var(--care-accent-2) 20%, transparent));
  }
  .care-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.75rem; }
  .care-tags span {
    font-size: 0.72rem;
    color: color-mix(in oklab, var(--care-accent) 75%, #fff);
    border: 1px solid color-mix(in oklab, var(--care-accent) 32%, transparent);
    background: color-mix(in oklab, var(--care-accent) 10%, transparent);
    border-radius: 999px;
    padding: 0.3rem 0.55rem;
  }
  .care-timeline { display: grid; gap: 0.9rem; }
  .care-item-head { display: flex; justify-content: space-between; align-items: baseline; gap: 0.8rem; margin-bottom: 0.5rem; }
  .care-item-head span { color: var(--care-ink-soft); font-size: 0.8rem; }
  .care-contact-grid { display: grid; gap: 1rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .care-contact-link {
    text-decoration: none;
    color: #fff;
    margin: 0 0 0.45rem;
    display: block;
    font-weight: 600;
  }
  .care-footer { border-top: 1px solid var(--care-border); padding: 38px 0 52px; }
  .care-footer-row { display: flex; justify-content: space-between; align-items: center; gap: 0.8rem; flex-wrap: wrap; }
  .care-footer-row p { margin: 0; font-family: var(--care-font-heading); font-weight: 700; }
  .care-footer-row span { color: var(--care-ink-soft); font-size: 0.88rem; }

  .care-root.care-dark {
    --care-bg: #020617;
    --care-ink: #e2e8f0;
    --care-ink-soft: #94a3b8;
    --care-border: rgba(148, 163, 184, 0.24);
    --care-bg-surface: rgba(15, 23, 42, 0.72);
    --care-bg-card: rgba(15, 23, 42, 0.8);
  }

  @media (max-width: 1024px) {
    .care-hero-grid { grid-template-columns: 1fr; }
    .care-hero-card { max-width: 500px; width: 100%; }
    .care-project-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @media (max-width: 768px) {
    .care-highlight-grid,
    .care-skill-groups,
    .care-project-grid,
    .care-cert-grid,
    .care-contact-grid {
      grid-template-columns: 1fr;
    }
    .care-item-head { flex-direction: column; align-items: flex-start; }
  }
`;
