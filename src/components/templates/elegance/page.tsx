"use client";

import Image from "next/image";
import { useEffect } from "react";
import EleganceNav from "./_layout";
import { getTemplateIcon, SOCIAL_ORDER } from "@/lib/template-icons";

function initials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDate(str) {
  if (!str || typeof str !== "string") return "";
  if (str.toLowerCase() === "present") return "Present";
  const d = new Date(str);
  if (isNaN(d.getTime())) return str;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function SectionTitle({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return (
    <div className="eg-section-head">
      {eyebrow && <p className="eg-eyebrow">{eyebrow}</p>}
      <h2 className="eg-title">{title}</h2>
      {description && <p className="eg-section-desc">{description}</p>}
    </div>
  );
}

const DEFAULT_CUSTOMIZATION = {
  primaryColor: "#6366f1",
  secondaryColor: "#4f46e5",
  backgroundColor: "#ffffff",
  textColor: "#0f172a",
  textMutedColor: "#64748b",
  borderRadius: "24px",
  headingFont: "",
  bodyFont: "",
  logoUrl: "",
  faviconUrl: "",
  ogImageUrl: "",
};

function normalizeExperience(item) {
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

function normalizeEducation(item) {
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

function normalizeProject(item) {
  return {
    title: item?.title || "",
    slug: item?.slug || "",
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

export default function EleganceTemplate({
  portfolio,
  customization = {},
  isDarkMode = false,
  previewViewport = null,
}) {
  const {
    profile = {},
    about = {},
    skills = [],
    experience = [],
    education = [],
    projects = [],
    socialLinks = {},
  } = portfolio || {};

  const c = { ...DEFAULT_CUSTOMIZATION, ...customization };
  const faviconUrl = c.faviconUrl || c.logoUrl || profile?.avatar || "";
  const headingFontStack = c.headingFont ? `'${c.headingFont}', ` : "";
  const bodyFontStack = c.bodyFont ? `'${c.bodyFont}', ` : "";

  const customVars = `
    :root {
      --eg-accent: ${c.primaryColor};
      --eg-accent-strong: ${c.secondaryColor};
      --eg-bg: ${c.backgroundColor};
      --eg-ink: ${c.textColor};
      --eg-ink-soft: ${c.textMutedColor};
      --eg-border: color-mix(in oklab, var(--eg-ink) 8%, transparent);
      --eg-radius: ${c.borderRadius || "24px"};
      --eg-font-heading: ${headingFontStack}"Space Grotesk", ui-sans-serif, system-ui, sans-serif;
      --eg-font-body: ${bodyFontStack}"Inter", ui-sans-serif, system-ui, sans-serif;
    }
  `;

  const normalizedExperience = experience.map(normalizeExperience);
  const normalizedEducation = education.map(normalizeEducation);
  const normalizedProjects = projects.map(normalizeProject);
  const skillsByCategory: Record<string, Array<{ name?: string; level?: string; category?: string }>> = skills.reduce((acc, skill) => {
    const category = (skill?.category || "General").trim() || "General";
    if (!acc[category]) acc[category] = [];
    acc[category].push(skill);
    return acc;
  }, {} as Record<string, Array<{ name?: string; level?: string; category?: string }>>);
  const hasSocial = Object.entries(socialLinks).some(
    ([k, v]) => k !== "customLinks" && Boolean(v)
  );
  const hasCustomLinks = Array.isArray(socialLinks?.customLinks) && socialLinks.customLinks.length > 0;
  const hasTestimonials = Array.isArray(portfolio?.testimonials) && portfolio.testimonials.length > 0;

  const navLinks = [
    { id: "about", label: "About" },
    ...(skills.length ? [{ id: "skills", label: "Skills" }] : []),
    ...(normalizedProjects.length ? [{ id: "projects", label: "Projects" }] : []),
    ...(normalizedExperience.length ? [{ id: "experience", label: "Experience" }] : []),
    ...(normalizedEducation.length ? [{ id: "education", label: "Education" }] : []),
    ...(hasTestimonials ? [{ id: "testimonials", label: "Testimonials" }] : []),
    ...(hasSocial || hasCustomLinks ? [{ id: "contact", label: "Contact" }] : []),
  ];

  const previewClass =
    previewViewport === "mobile"
      ? " eg-preview-mobile"
      : previewViewport === "tablet"
        ? " eg-preview-tablet"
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

  return (
    <div className={`eg-root${isDarkMode ? " eg-dark" : ""}${previewClass}`}>
      <style>{ELEGANCE_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: customVars }} />

      <EleganceNav
        navLinks={navLinks}
        logoName={profile.name?.split(" ")?.[0] || "Portfolio"}
        logoUrl={c.logoUrl}
        email={profile.email}
      />

      <div className="eg-ambient-blobs">
        <div className="eg-blob eg-blob-1" />
        <div className="eg-blob eg-blob-2" />
      </div>

      <section className="eg-hero" id="hero" data-section="hero">
        <div className="eg-shell">
          <div className="eg-hero-copy">
            <div className="eg-badge-wrap">
              <span className="eg-badge">{profile.availability || "Available for projects"}</span>
            </div>
            <h1>
              I design & build <span className="eg-text-gradient">digital products</span> that scale.
            </h1>
            <p className="eg-summary">
              I'm <span className="eg-text-bold">{profile.name || "Your Name"}</span>, a {profile.headline || "Product Designer"}. {profile.tagline || about.summary || about.bio || "Crafting thoughtful digital experiences."}
            </p>
            <div className="eg-cta-row">
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="eg-btn eg-btn-solid">
                  Let's Talk <span className="eg-btn-icon">→</span>
                </a>
              )}
              <a href="#projects" className="eg-btn eg-btn-ghost">
                View Work
              </a>
              {profile.resumeUrl && (
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="eg-btn eg-btn-ghost">
                  Resume
                </a>
              )}
            </div>
            {(profile.location || profile.phone || profile.website) && (
              <div className="eg-contact-chips">
                {profile.location && <span className="eg-chip">{profile.location}</span>}
                {profile.phone && <span className="eg-chip">{profile.phone}</span>}
                {profile.website && (
                  <a className="eg-chip eg-chip-link" href={profile.website} target="_blank" rel="noopener noreferrer">
                    Website
                  </a>
                )}
              </div>
            )}
            {hasSocial && (
              <div className="eg-socials">
                {SOCIAL_ORDER.map((key) =>
                  socialLinks[key] ? (
                    <a
                      key={key}
                      href={socialLinks[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="eg-social-link"
                      aria-label={key}
                    >
                      {getTemplateIcon(key, { size: 20 })}
                    </a>
                  ) : null
                )}
              </div>
            )}
          </div>
          <div className="eg-hero-photo-wrap">
            <div className="eg-hero-photo">
              {profile.avatar ? (
                <Image
                  src={profile.avatar}
                  alt={profile.name || "Profile"}
                  fill
                  className="eg-avatar"
                  unoptimized
                />
              ) : (
                <div className="eg-avatar-fallback">{initials(profile.name || "YN")}</div>
              )}
            </div>
            <div className="eg-photo-decoration" />
          </div>
        </div>
      </section>

      <main className="eg-main">
        {(about.summary || about.description || about.bio) && (
          <section className="eg-section" id="about" data-section="about">
            <SectionTitle eyebrow="About" title="The Story So Far" />
            <div className="eg-about-grid">
              <div className="eg-about-content">
                <p className="eg-text-large">{about.summary || about.bio}</p>
                {about.description && <p className="eg-soft">{about.description}</p>}
              </div>
              <div className="eg-about-stats">
                <div className="eg-stat-card">
                  <span className="eg-stat-num">{about.yearsOfExperience ? `${about.yearsOfExperience}+` : "0+"}</span>
                  <span className="eg-stat-label">Years Exp.</span>
                </div>
                <div className="eg-stat-card">
                  <span className="eg-stat-num">{normalizedProjects.length}+</span>
                  <span className="eg-stat-label">Projects</span>
                </div>
              </div>
            </div>
            {Array.isArray(about.highlights) && about.highlights.length > 0 && (
              <div className="eg-highlight-list">
                {about.highlights.filter(Boolean).map((highlight, idx) => (
                  <span key={`${highlight}-${idx}`} className="eg-highlight-pill">{highlight}</span>
                ))}
              </div>
            )}
          </section>
        )}

        {skills.length > 0 && (
          <section className="eg-section" id="skills" data-section="skills">
            <SectionTitle eyebrow="Expertise" title="Skills & Tools" />
            <div className="eg-skills-groups">
              {Object.entries(skillsByCategory).map(([category, categorySkills]) => (
                <div key={category} className="eg-skill-group">
                  <h3 className="eg-skill-group-title">{category}</h3>
                  <div className="eg-skills-bento">
                    {categorySkills.map((skill, idx) => (
                      <div key={`${category}-${skill.name}-${idx}`} className="eg-skill-pill">
                        <span className="eg-skill-dot" />
                        <span className="eg-skill-name">{skill.name}</span>
                        {skill.level && <span className="eg-skill-level">{skill.level}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {normalizedProjects.length > 0 && (
          <section className="eg-section" id="projects" data-section="projects">
            <SectionTitle eyebrow="Work" title="Featured Projects" description="A collection of products I've built from the ground up." />
            <div className="eg-projects-list">
              {normalizedProjects.map((project, idx) => (
                <article key={`${project.title}-${idx}`} className="eg-project-item">
                  <div className="eg-project-image-area">
                    {project.image ? (
                      <Image src={project.image} alt={project.title || "Project"} fill unoptimized />
                    ) : (
                      <div className="eg-project-placeholder" />
                    )}
                  </div>
                  <div className="eg-project-info">
                    <div className="eg-project-header">
                      <h3>{project.title || "Project"}</h3>
                      {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="eg-external-link">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                        </a>
                      )}
                    </div>
                    <div className="eg-project-meta">
                      {project.featured && <span className="eg-project-badge">Featured</span>}
                      {(project.startDate || project.endDate) && (
                        <span className="eg-project-date">
                          {formatDate(project.startDate)}{project.startDate || project.endDate ? " - " : ""}{formatDate(project.endDate)}
                        </span>
                      )}
                    </div>
                    <p>{project.description || "Project details go here."}</p>
                    {project.technologies.length > 0 && (
                      <div className="eg-project-tags">
                        {project.technologies.map((tech, tIdx) => (
                          <span key={`${tech}-${tIdx}`}>{tech}</span>
                        ))}
                      </div>
                    )}
                    {(project.liveUrl || project.githubUrl) && (
                      <div className="eg-project-links">
                        {project.liveUrl && (
                          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live</a>
                        )}
                        {project.githubUrl && (
                          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {(normalizedExperience.length > 0 || normalizedEducation.length > 0) && (
          <div className="eg-resume-grid">
            {normalizedExperience.length > 0 && (
              <section className="eg-section" id="experience" data-section="experience">
                <SectionTitle eyebrow="Career" title="Experience" />
                <div className="eg-timeline-modern">
                  {normalizedExperience.map((job, idx) => (
                    <div key={`${job.role}-${idx}`} className="eg-timeline-node">
                      <div className="eg-node-dot" />
                      <div className="eg-node-content">
                        <span className="eg-node-date">{job.period || `${formatDate(job.startDate)} - ${job.currentlyWorking ? "Present" : formatDate(job.endDate)}`}</span>
                        <h3>{job.role}</h3>
                        <p className="eg-node-company">
                          {job.company}
                          {job.location ? ` • ${job.location}` : ""}
                          {job.type ? ` • ${job.type}` : ""}
                        </p>
                        {job.description && <p className="eg-node-desc">{job.description}</p>}
                        {Array.isArray(job.achievements) && job.achievements.length > 0 && (
                          <ul className="eg-node-achievements">
                            {job.achievements.filter(Boolean).map((item, achIdx) => (
                              <li key={`${item}-${achIdx}`}>{item}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {normalizedEducation.length > 0 && (
              <section className="eg-section" id="education" data-section="education">
                <SectionTitle eyebrow="Learning" title="Education" />
                <div className="eg-edu-list">
                  {normalizedEducation.map((edu, idx) => (
                    <div key={`${edu.institution}-${idx}`} className="eg-edu-item">
                      <h3>{edu.degree}{edu.field ? ` in ${edu.field}` : ""}</h3>
                      <p className="eg-edu-school">{edu.institution}</p>
                      <span className="eg-edu-date">{edu.period || `${formatDate(edu.startDate)} - ${formatDate(edu.endDate)}`}</span>
                      {edu.location && <p className="eg-edu-meta">{edu.location}</p>}
                      {edu.grade && <p className="eg-edu-meta">Grade: {edu.grade}</p>}
                      {edu.description && <p className="eg-edu-desc">{edu.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {hasTestimonials && (
          <section className="eg-section" id="testimonials" data-section="testimonials">
            <SectionTitle eyebrow="Voices" title="Testimonials" />
            <div className="eg-testimonials-grid">
              {portfolio.testimonials.map((item, idx) => (
                <article key={`${item.name}-${idx}`} className="eg-testimonial-card">
                  <p className="eg-testimonial-message">"{item.message}"</p>
                  <div className="eg-testimonial-author">
                    {item.avatar ? (
                      <Image src={item.avatar} alt={item.name || "Reviewer"} width={44} height={44} className="eg-testimonial-avatar" unoptimized />
                    ) : (
                      <div className="eg-testimonial-avatar-fallback">{initials(item.name || "U")}</div>
                    )}
                    <div>
                      <p className="eg-testimonial-name">{item.name}</p>
                      <p className="eg-testimonial-role">
                        {item.role || ""}{item.company ? `, ${item.company}` : ""}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {(hasSocial || hasCustomLinks) && (
          <section className="eg-section" id="contact" data-section="contact">
            <SectionTitle eyebrow="Connect" title="Find Me Online" />
            <div className="eg-connect-links">
              {SOCIAL_ORDER.map((key) =>
                socialLinks[key] ? (
                  <a key={key} href={socialLinks[key]} target="_blank" rel="noopener noreferrer" className="eg-connect-item">
                    {getTemplateIcon(key, { size: 20 })}
                    <span>{key}</span>
                  </a>
                ) : null
              )}
              {hasCustomLinks &&
                socialLinks.customLinks.map((link, idx) =>
                  link?.url ? (
                    <a key={`${link.url}-${idx}`} href={link.url} target="_blank" rel="noopener noreferrer" className="eg-connect-item">
                      <span>{link.label || "Link"}</span>
                    </a>
                  ) : null
                )}
            </div>
          </section>
        )}
      </main>

      <footer className="eg-footer">
        <div className="eg-shell">
          <div className="eg-footer-cta">
            <h2>Ready to start a project?</h2>
            <p>Let's build something extraordinary together.</p>
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="eg-footer-btn">
                Get in touch <span className="eg-btn-icon">→</span>
              </a>
            )}
          </div>
          <div className="eg-footer-bottom">
            <p>© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
            <div className="eg-footer-links">
              <a href="#hero">Back to top</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

const ELEGANCE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap');

  .eg-root {
    background-color: var(--eg-bg);
    color: var(--eg-ink);
    font-family: var(--eg-font-body);
    min-height: 100vh;
    overflow-x: hidden;
    position: relative;
    -webkit-font-smoothing: antialiased;
  }
  .eg-root *, .eg-root *::before, .eg-root *::after { box-sizing: border-box; }
  .eg-root h1, .eg-root h2, .eg-root h3 { font-family: var(--eg-font-heading); line-height: 1.1; letter-spacing: -0.02em; }
  
  .eg-shell { width: min(1200px, 90vw); margin: 0 auto; }
  .eg-main { width: min(1200px, 90vw); margin: 0 auto; }

  /* Ambient Background */
  .eg-ambient-blobs {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
  }
  .eg-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(120px);
    opacity: 0.15;
    animation: blob-float 20s infinite alternate;
  }
  .eg-blob-1 {
    width: 600px; height: 600px;
    background: var(--eg-accent);
    top: -200px; right: -100px;
  }
  .eg-blob-2 {
    width: 400px; height: 400px;
    background: var(--eg-accent-strong);
    bottom: 10%; left: -100px;
    animation-delay: -5s;
  }
  @keyframes blob-float {
    0% { transform: translate(0, 0) scale(1); }
    100% { transform: translate(40px, 60px) scale(1.1); }
  }

  /* Nav */
  .eg-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    background: transparent;
    border-bottom: 1px solid transparent;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-nav.scrolled {
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--eg-border);
    height: 72px;
  }
  .eg-nav-container {
    width: min(1200px, 90vw);
    height: 80px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: height 0.4s ease;
  }
  .eg-nav.scrolled .eg-nav-container { height: 72px; }
  .eg-nav-logo {
    font-family: var(--eg-font-heading);
    font-weight: 700;
    font-size: 1.25rem;
    color: var(--eg-ink);
    text-decoration: none;
    display: inline-flex;
    align-items: center;
  }
  .eg-nav-logo-image { width: 40px; height: 40px; object-fit: contain; border-radius: 10px; }
  .eg-nav-links { display: flex; gap: 2.5rem; }
  .eg-nav-link {
    text-decoration: none;
    color: var(--eg-ink-soft);
    font-size: 0.95rem;
    font-weight: 500;
    transition: color 0.2s;
  }
  .eg-nav-link:hover, .eg-nav-link.active { color: var(--eg-accent); }
  .eg-nav-actions { display: flex; align-items: center; gap: 1.5rem; }
  .eg-nav-cta {
    background: var(--eg-ink);
    color: #fff;
    padding: 0.75rem 1.5rem;
    border-radius: 99px;
    text-decoration: none;
    font-weight: 600;
    font-size: 0.9rem;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-nav-cta:hover { transform: translateY(-2px); background: var(--eg-accent); box-shadow: 0 10px 20px -5px color-mix(in oklab, var(--eg-accent) 40%, transparent); }

  /* Mobile Nav */
  .eg-nav-mobile-toggle {
    display: none;
    width: 40px; height: 40px;
    border: none; background: transparent;
    cursor: pointer;
    position: relative;
    z-index: 110;
  }
  .eg-nav-mobile-toggle span {
    position: absolute;
    left: 8px;
    width: 24px; height: 2px;
    background: var(--eg-ink);
    border-radius: 2px;
    transition: 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-nav-mobile-toggle span:nth-child(1) { top: 14px; }
  .eg-nav-mobile-toggle span:nth-child(2) { top: 19px; }
  .eg-nav-mobile-toggle span:nth-child(3) { top: 24px; }
  
  .eg-nav-mobile-toggle.open span:nth-child(1) { transform: translateY(5px) rotate(45deg); }
  .eg-nav-mobile-toggle.open span:nth-child(2) { opacity: 0; transform: translateX(10px); }
  .eg-nav-mobile-toggle.open span:nth-child(3) { transform: translateY(-5px) rotate(-45deg); }

  .eg-nav-mobile-panel {
    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    background: var(--eg-bg);
    z-index: 105;
    padding: 100px 2rem 2rem;
    display: flex; flex-direction: column;
    animation: mobile-panel-in 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }
  @keyframes mobile-panel-in {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .eg-nav-mobile-links { display: flex; flex-direction: column; gap: 2rem; }
  .eg-nav-mobile-link { font-size: 1.75rem; font-weight: 600; text-decoration: none; color: var(--eg-ink); transition: 0.2s; }
  .eg-nav-mobile-link:hover { color: var(--eg-accent); padding-left: 10px; }
  .eg-nav-mobile-cta { background: var(--eg-accent); color: #fff; padding: 1.25rem; border-radius: 16px; text-align: center; text-decoration: none; font-weight: 600; font-size: 1.1rem; margin-top: 1rem; }

  /* Hero */
  .eg-hero { padding: 120px 0 100px; position: relative; z-index: 1; }
  .eg-hero .eg-shell { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 4rem; align-items: center; }
  .eg-badge-wrap { margin-bottom: 1.5rem; }
  .eg-badge {
    background: color-mix(in oklab, var(--eg-accent) 10%, transparent);
    color: var(--eg-accent);
    padding: 0.5rem 1rem;
    border-radius: 99px;
    font-size: 0.85rem;
    font-weight: 600;
    border: 1px solid color-mix(in oklab, var(--eg-accent) 20%, transparent);
  }
  .eg-hero-copy h1 { font-size: clamp(2.5rem, 6vw, 4.5rem); margin-bottom: 1.5rem; }
  .eg-text-gradient {
    background: linear-gradient(135deg, var(--eg-accent), var(--eg-accent-strong));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .eg-summary { font-size: 1.25rem; line-height: 1.6; color: var(--eg-ink-soft); margin-bottom: 2.5rem; }
  .eg-text-bold { color: var(--eg-ink); font-weight: 600; }
  .eg-cta-row { display: flex; gap: 1.5rem; align-items: center; margin-bottom: 3rem; }
  .eg-btn-solid {
    background: var(--eg-accent);
    color: #fff;
    padding: 1rem 2rem;
    border-radius: 99px;
    text-decoration: none;
    font-weight: 600;
    display: flex; align-items: center; gap: 0.75rem;
    transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 10px 30px -5px color-mix(in oklab, var(--eg-accent) 40%, transparent);
  }
  .eg-btn-solid:hover { transform: translateY(-4px); box-shadow: 0 20px 40px -10px color-mix(in oklab, var(--eg-accent) 50%, transparent); }
  .eg-btn-ghost {
    color: var(--eg-ink);
    font-weight: 600;
    text-decoration: none;
    border-bottom: 2px solid var(--eg-border);
    padding-bottom: 4px;
    transition: 0.2s;
  }
  .eg-btn-ghost:hover { border-color: var(--eg-accent); color: var(--eg-accent); }
  .eg-socials { display: flex; gap: 1rem; }
  .eg-social-link {
    width: 44px; height: 44px;
    display: flex; align-items: center; justify-content: center;
    border-radius: 12px;
    background: #fff;
    border: 1px solid var(--eg-border);
    color: var(--eg-ink-soft);
    transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-social-link:hover { border-color: var(--eg-accent); color: var(--eg-accent); transform: translateY(-4px); box-shadow: 0 10px 20px -5px rgba(0,0,0,0.05); }
  .eg-contact-chips { display: flex; gap: 0.75rem; flex-wrap: wrap; }
  .eg-chip {
    font-size: 0.85rem;
    border: 1px solid var(--eg-border);
    border-radius: 999px;
    padding: 0.45rem 0.85rem;
    color: var(--eg-ink-soft);
    background: #fff;
  }
  .eg-chip-link { text-decoration: none; }

  .eg-hero-photo-wrap { position: relative; }
  .eg-hero-photo {
    aspect-ratio: 1;
    border-radius: var(--eg-radius);
    overflow: hidden;
    position: relative;
    z-index: 2;
    box-shadow: 0 30px 60px -20px rgba(0,0,0,0.15);
  }
  .eg-avatar { object-fit: cover; }
  .eg-avatar-fallback {
    width: 100%; height: 100%;
    background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
    display: flex; align-items: center; justify-content: center;
    font-size: 4rem; font-weight: 700; color: var(--eg-ink-soft);
  }
  .eg-photo-decoration {
    position: absolute;
    top: -20px; right: -20px; bottom: -20px; left: -20px;
    border: 2px solid var(--eg-accent);
    border-radius: var(--eg-radius);
    z-index: 1;
    opacity: 0.2;
  }

  /* Sections */
  .eg-section { padding: 120px 0; border-top: 1px solid var(--eg-border); }
  .eg-section-head { margin-bottom: 4rem; max-width: 600px; }
  .eg-eyebrow { color: var(--eg-accent); font-weight: 700; text-transform: uppercase; font-size: 0.85rem; letter-spacing: 0.1em; margin-bottom: 1rem; }
  .eg-title { font-size: 3.5rem; margin-bottom: 1.5rem; }
  .eg-section-desc { font-size: 1.25rem; color: var(--eg-ink-soft); line-height: 1.6; }

  /* About */
  .eg-about-grid { display: grid; grid-template-columns: 1fr 300px; gap: 5rem; align-items: start; }
  .eg-text-large { font-size: 1.75rem; line-height: 1.4; color: var(--eg-ink); margin-bottom: 2rem; font-weight: 500; }
  .eg-about-stats { display: grid; gap: 1.5rem; }
  .eg-stat-card {
    background: #fff;
    padding: 2.5rem 2rem;
    border-radius: 24px;
    border: 1px solid var(--eg-border);
    text-align: center;
    transition: 0.3s ease;
  }
  .eg-stat-card:hover { border-color: var(--eg-accent); transform: translateY(-5px); }
  .eg-stat-num { display: block; font-size: 3rem; font-weight: 700; color: var(--eg-accent); margin-bottom: 0.5rem; }
  .eg-stat-label { font-size: 0.9rem; font-weight: 600; color: var(--eg-ink-soft); text-transform: uppercase; letter-spacing: 0.05em; }
  .eg-highlight-list { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.5rem; }
  .eg-highlight-pill {
    border-radius: 999px;
    padding: 0.5rem 1rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--eg-accent);
    background: color-mix(in oklab, var(--eg-accent) 12%, transparent);
    border: 1px solid color-mix(in oklab, var(--eg-accent) 25%, transparent);
  }

  /* Skills */
  .eg-skills-bento { display: flex; flex-wrap: wrap; gap: 1rem; }
  .eg-skills-groups { display: grid; gap: 1.5rem; }
  .eg-skill-group { border: 1px solid var(--eg-border); border-radius: 18px; padding: 1rem; background: #fff; }
  .eg-skill-group-title {
    margin: 0 0 0.75rem;
    font-size: 0.95rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--eg-accent);
  }
  .eg-skill-pill {
    background: #fff;
    border: 1px solid var(--eg-border);
    padding: 0.85rem 1.75rem;
    border-radius: 99px;
    display: flex; align-items: center; gap: 0.85rem;
    transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: default;
  }
  .eg-skill-pill:hover { border-color: var(--eg-accent); transform: translateY(-4px); box-shadow: 0 10px 20px -10px rgba(0,0,0,0.1); }
  .eg-skill-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--eg-accent); }
  .eg-skill-name { font-weight: 600; color: var(--eg-ink); }
  .eg-skill-level { font-size: 0.8rem; color: var(--eg-ink-soft); background: #f1f5f9; padding: 0.25rem 0.75rem; border-radius: 99px; }

  /* Projects */
  .eg-projects-list { display: grid; gap: 4rem; }
  .eg-project-item {
    display: grid; grid-template-columns: 1fr 1fr; gap: 0;
    background: #fff;
    border: 1px solid var(--eg-border);
    border-radius: 40px;
    overflow: hidden;
    transition: 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-project-item:hover { transform: translateY(-12px); border-color: var(--eg-accent); box-shadow: 0 40px 80px -20px rgba(0,0,0,0.12); }
  .eg-project-image-area { position: relative; aspect-ratio: 4/3; overflow: hidden; }
  .eg-project-image-area img { object-fit: cover; transition: 0.6s ease; }
  .eg-project-item:hover .eg-project-image-area img { transform: scale(1.05); }
  .eg-project-info { padding: 4rem; display: flex; flex-direction: column; justify-content: center; }
  .eg-project-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
  .eg-project-header h3 { font-size: 2.5rem; margin: 0; }
  .eg-external-link { color: var(--eg-ink-soft); transition: 0.3s; }
  .eg-external-link:hover { color: var(--eg-accent); transform: translate(2px, -2px); }
  .eg-project-info p { font-size: 1.15rem; line-height: 1.6; color: var(--eg-ink-soft); margin-bottom: 2.5rem; }
  .eg-project-meta { display: flex; gap: 0.75rem; align-items: center; margin-bottom: 1rem; }
  .eg-project-badge {
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    color: #fff;
    background: var(--eg-accent);
    border-radius: 999px;
    padding: 0.3rem 0.7rem;
    letter-spacing: 0.04em;
  }
  .eg-project-date { font-size: 0.85rem; color: var(--eg-ink-soft); }
  .eg-project-tags { display: flex; flex-wrap: wrap; gap: 0.75rem; }
  .eg-project-tags span {
    font-size: 0.85rem; font-weight: 600;
    color: var(--eg-ink-soft);
    background: #f1f5f9;
    padding: 0.6rem 1.25rem;
    border-radius: 99px;
  }
  .eg-project-links { display: flex; gap: 1rem; margin-top: 1rem; }
  .eg-project-links a {
    text-decoration: none;
    font-weight: 600;
    font-size: 0.9rem;
    color: var(--eg-accent);
  }

  /* Resume Grid */
  .eg-resume-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 6rem; }
  .eg-timeline-modern { display: grid; gap: 4rem; position: relative; padding-left: 2.5rem; }
  .eg-timeline-modern::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0;
    width: 2px; background: var(--eg-border);
  }
  .eg-timeline-node { position: relative; }
  .eg-node-dot {
    position: absolute; left: -2.5rem; top: 10px;
    width: 14px; height: 14px; border-radius: 50%;
    background: var(--eg-bg); border: 3px solid var(--eg-accent);
    transform: translateX(-50%);
    transition: 0.3s;
  }
  .eg-timeline-node:hover .eg-node-dot { background: var(--eg-accent); transform: translateX(-50%) scale(1.3); }
  .eg-node-date { font-size: 0.95rem; font-weight: 700; color: var(--eg-accent); margin-bottom: 0.75rem; display: block; letter-spacing: 0.02em; }
  .eg-node-content h3 { font-size: 1.75rem; margin-bottom: 0.5rem; }
  .eg-node-company { font-weight: 600; color: var(--eg-ink); margin-bottom: 1.25rem; font-size: 1.1rem; }
  .eg-node-desc { color: var(--eg-ink-soft); line-height: 1.7; font-size: 1.05rem; }
  .eg-node-achievements { margin-top: 1rem; padding-left: 1.1rem; color: var(--eg-ink-soft); line-height: 1.6; }

  .eg-edu-list { display: grid; gap: 2.5rem; }
  .eg-edu-item { background: #f8fafc; padding: 2.5rem; border-radius: 24px; border: 1px solid var(--eg-border); transition: 0.3s; }
  .eg-edu-item:hover { border-color: var(--eg-accent); background: #fff; }
  .eg-edu-item h3 { font-size: 1.4rem; margin-bottom: 0.5rem; }
  .eg-edu-school { font-weight: 600; color: var(--eg-ink); margin-bottom: 0.75rem; font-size: 1.05rem; }
  .eg-edu-date { font-size: 0.9rem; color: var(--eg-ink-soft); font-weight: 500; }
  .eg-edu-meta { margin-top: 0.4rem; color: var(--eg-ink-soft); font-size: 0.9rem; }
  .eg-edu-desc { margin-top: 0.7rem; color: var(--eg-ink-soft); line-height: 1.6; font-size: 0.95rem; }

  /* Testimonials */
  .eg-testimonials-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; }
  .eg-testimonial-card { background: #fff; border: 1px solid var(--eg-border); border-radius: 24px; padding: 1.5rem; }
  .eg-testimonial-message { color: var(--eg-ink); line-height: 1.7; margin-bottom: 1.25rem; }
  .eg-testimonial-author { display: flex; gap: 0.75rem; align-items: center; }
  .eg-testimonial-avatar { width: 44px; height: 44px; border-radius: 999px; object-fit: cover; }
  .eg-testimonial-avatar-fallback {
    width: 44px; height: 44px; border-radius: 999px;
    display: flex; align-items: center; justify-content: center;
    background: #e2e8f0; color: var(--eg-ink-soft); font-weight: 700;
  }
  .eg-testimonial-name { font-weight: 700; color: var(--eg-ink); }
  .eg-testimonial-role { font-size: 0.85rem; color: var(--eg-ink-soft); }

  /* Connect */
  .eg-connect-links { display: flex; flex-wrap: wrap; gap: 0.9rem; }
  .eg-connect-item {
    display: inline-flex; gap: 0.55rem; align-items: center;
    border: 1px solid var(--eg-border); border-radius: 12px;
    padding: 0.7rem 0.9rem; background: #fff;
    text-decoration: none; color: var(--eg-ink);
    transition: 0.2s ease;
  }
  .eg-connect-item:hover { border-color: var(--eg-accent); color: var(--eg-accent); transform: translateY(-2px); }

  /* Footer */
  .eg-footer { padding: 120px 0 60px; background: #0f172a; color: #fff; border-radius: 60px 60px 0 0; position: relative; z-index: 2; }
  .eg-footer-cta { text-align: center; margin-bottom: 100px; }
  .eg-footer-cta h2 { font-size: 5rem; margin-bottom: 1.5rem; }
  .eg-footer-cta p { font-size: 1.75rem; color: #94a3b8; margin-bottom: 3.5rem; }
  .eg-footer-btn {
    display: inline-flex; align-items: center; gap: 1.25rem;
    background: #fff; color: #0f172a;
    padding: 1.5rem 3rem; border-radius: 99px;
    font-weight: 700; text-decoration: none;
    font-size: 1.2rem;
    transition: 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-footer-btn:hover { transform: scale(1.05) translateY(-5px); background: var(--eg-accent); color: #fff; box-shadow: 0 20px 40px -10px color-mix(in oklab, var(--eg-accent) 50%, transparent); }
  .eg-footer-bottom { border-top: 1px solid rgba(255,255,255,0.1); padding-top: 50px; display: flex; justify-content: space-between; align-items: center; }
  .eg-footer-bottom p { color: #64748b; font-size: 1rem; }
  .eg-footer-links a { color: #94a3b8; text-decoration: none; transition: 0.2s; font-weight: 500; }
  .eg-footer-links a:hover { color: #fff; }

  /* Responsive */
  @media (max-width: 1024px) {
    .eg-hero .eg-shell { grid-template-columns: 1fr; text-align: center; gap: 3rem; }
    .eg-hero-photo-wrap { max-width: 400px; margin: 0 auto; order: -1; }
    .eg-cta-row, .eg-socials { justify-content: center; }
    .eg-about-grid { grid-template-columns: 1fr; gap: 3rem; }
    .eg-about-stats { grid-template-columns: 1fr 1fr; }
    .eg-project-item { grid-template-columns: 1fr; }
    .eg-project-info { padding: 3rem; }
    .eg-resume-grid { grid-template-columns: 1fr; gap: 4rem; }
    .eg-testimonials-grid { grid-template-columns: 1fr; }
    .eg-footer-cta h2 { font-size: 3.5rem; }
    .eg-footer-cta p { font-size: 1.25rem; }
  }

  @media (max-width: 768px) {
    .eg-nav-links, .eg-nav-actions .eg-nav-cta { display: none; }
    .eg-nav-mobile-toggle { display: block; }
    .eg-title { font-size: 2.75rem; }
    .eg-text-large { font-size: 1.4rem; }
    .eg-footer-bottom { flex-direction: column; gap: 2rem; text-align: center; }
  }

  /* Dark Mode */
  .eg-root.eg-dark {
    --eg-bg: #020617;
    --eg-ink: #f8fafc;
    --eg-ink-soft: #94a3b8;
    --eg-border: rgba(255, 255, 255, 0.1);
  }
  .eg-root.eg-dark .eg-nav.scrolled { background: rgba(2, 6, 23, 0.8); }
  .eg-root.eg-dark .eg-stat-card,
  .eg-root.eg-dark .eg-skill-pill,
  .eg-root.eg-dark .eg-project-item,
  .eg-root.eg-dark .eg-social-link { background: #0f172a; }
  .eg-root.eg-dark .eg-edu-item { background: #0f172a; }
  .eg-root.eg-dark .eg-project-tags span { background: #1e293b; color: #cbd5e1; }
  .eg-root.eg-dark .eg-nav-mobile-panel { background: #020617; }
  .eg-root.eg-dark .eg-chip,
  .eg-root.eg-dark .eg-testimonial-card,
  .eg-root.eg-dark .eg-connect-item,
  .eg-root.eg-dark .eg-skill-group { background: #0f172a; }
`;
