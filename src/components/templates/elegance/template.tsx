import Image from "next/image";
import EleganceNavigation from "./Navigation.client";
import IconifyIcon from "./IconifyIcon.client";
import OrgLogo from "./OrgLogo.client";
import CustomLinkIcon from "./CustomLinkIcon.client";
import { getTemplateIcon, SOCIAL_ORDER } from "@/lib/template-icons";
import { resolveIconFromLabelSync } from "@/lib/icon-suggest";
import { isSectionVisible, getSectionTitle } from "@/lib/portfolio-sections";
import { buildAutoNavLinks, resolveNavbar } from "@/lib/navbar";
import { getPortfolioBrandAssets, resolvePortfolioLogo } from "@/lib/portfolio-brand-assets";
import { ELEGANCE_DEFAULT_CUSTOMIZATION } from "@/lib/template-customization";

function initials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDate(value?: string) {
  if (!value || typeof value !== "string") return "";
  if (value.toLowerCase() === "present") return "Present";

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function buildRange(start?: string, end?: string, current = false) {
  const from = formatDate(start);
  const to = current ? "Present" : formatDate(end);

  if (from && to) return `${from} - ${to}`;
  return from || to || "";
}

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="eg-section-head">
      {eyebrow ? <p className="eg-eyebrow">{eyebrow}</p> : null}
      <h2 className="eg-title">{title}</h2>
      {description ? <p className="eg-section-desc">{description}</p> : null}
    </div>
  );
}

function SkillIcon({ icon, name }: { icon?: string; name?: string }) {
  return (
    <IconifyIcon
      icon={icon}
      label={name}
      size={18}
      className="eg-skill-icon"
      fallback={<span aria-hidden="true" className="eg-skill-dot" />}
    />
  );
}

export function getEleganceAssets(portfolio: any) {
  return getPortfolioBrandAssets(portfolio);
}

export function EleganceTemplateView({
  portfolio,
  customization = {},
  isDarkMode = false,
  previewViewport = null,
}: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  const {
    profile = {},
    about = {},
    skills = [],
    experience = [],
    education = [],
    projects = [],
    socialLinks = {},
    testimonials = [],
    certifications = [],
    achievements = [],
    publications = [],
    services = [],
    sectionVisibility = {},
    sectionTitles = {},
    navbar: navbarConfig = {},
    title = "",
  } = portfolio || {};

  const portfolioLogo = resolvePortfolioLogo(portfolio);
  const showSection = (id: string) => isSectionVisible(sectionVisibility, id);
  const heading = (id: string, fallback: string) =>
    getSectionTitle(sectionTitles, id, fallback);

  const mergedCustomization = {
    ...ELEGANCE_DEFAULT_CUSTOMIZATION,
    ...(customization && typeof customization === "object" ? customization : {}),
  };

  const experienceItems = Array.isArray(experience)
    ? experience.filter((item) => item?.role || item?.title || item?.company || item?.description)
    : [];
  const educationItems = Array.isArray(education)
    ? education.filter((item) => item?.degree || item?.institution || item?.school || item?.description || item?.details)
    : [];
  const projectItems = Array.isArray(projects)
    ? projects.filter((item) => item?.title || item?.description || item?.liveUrl || item?.link || item?.url || item?.githubUrl)
    : [];
  const testimonialItems = Array.isArray(testimonials)
    ? testimonials.filter((item) => item?.message || item?.name)
    : [];
  const certificationItems = Array.isArray(certifications)
    ? certifications.filter((item) => item?.title)
    : [];
  const achievementItems = Array.isArray(achievements)
    ? achievements.filter((item) => item?.title)
    : [];
  const publicationItems = Array.isArray(publications)
    ? publications.filter((item) => item?.title)
    : [];
  const serviceItems = Array.isArray(services)
    ? services.filter((item) => item?.title)
    : [];
  const languageItems = Array.isArray(profile?.languages)
    ? profile.languages.filter((item) => item?.name)
    : [];
  const customLinks = Array.isArray(socialLinks?.customLinks)
    ? socialLinks.customLinks.filter((link) => link?.url)
    : [];

  const skillItems = Array.isArray(skills)
    ? skills.filter((skill) => skill?.name)
    : [];

  type SkillItem = { name?: string; level?: string; category?: string; icon?: string };

  const skillsByCategory = skillItems.reduce<Record<string, SkillItem[]>>(
    (groups, skill) => {
      const category = (skill?.category || "General").trim() || "General";
      if (!groups[category]) groups[category] = [];
      groups[category].push(skill);
      return groups;
    },
    {}
  );

  const aboutHighlights = Array.isArray(about?.highlights)
    ? about.highlights.filter(Boolean)
    : [];
  const hasSocial = Object.entries(socialLinks).some(
    ([key, value]) => key !== "customLinks" && Boolean(value)
  );
  const hasContact = Boolean(
    hasSocial || customLinks.length || profile?.email || profile?.phone || profile?.website
  );

  const autoNavLinks = buildAutoNavLinks(portfolio);
  const resolvedNavbar = resolveNavbar(navbarConfig, portfolio, autoNavLinks);
  const navLinks = resolvedNavbar.navLinks;

  const previewClass =
    previewViewport === "mobile"
      ? " eg-preview-mobile"
      : previewViewport === "tablet"
        ? " eg-preview-tablet"
        : "";

  const headingFontStack = mergedCustomization.headingFont
    ? `'${mergedCustomization.headingFont}', `
    : "";
  const bodyFontStack = mergedCustomization.bodyFont
    ? `'${mergedCustomization.bodyFont}', `
    : "";

  const customVars = `
    .eg-root {
      --eg-accent: ${mergedCustomization.primaryColor};
      --eg-accent-strong: ${mergedCustomization.secondaryColor};
      --eg-bg: ${mergedCustomization.backgroundColor};
      --eg-ink: ${mergedCustomization.textColor};
      --eg-ink-soft: ${mergedCustomization.textMutedColor};
      --eg-border: color-mix(in oklab, var(--eg-ink) 8%, transparent);
      --eg-radius: ${mergedCustomization.borderRadius || "24px"};
      --eg-font-heading: ${headingFontStack}"Space Grotesk", ui-sans-serif, system-ui, sans-serif;
      --eg-font-body: ${bodyFontStack}"Inter", ui-sans-serif, system-ui, sans-serif;
    }
  `;

  const heroSummaryParts = [];
  if (profile?.name && profile?.headline) {
    heroSummaryParts.push(`I'm ${profile.name}, a ${profile.headline}.`);
  } else if (profile?.name) {
    heroSummaryParts.push(`I'm ${profile.name}.`);
  } else if (profile?.headline) {
    heroSummaryParts.push(profile.headline);
  }
  if (profile?.tagline) {
    heroSummaryParts.push(profile.tagline);
  } else if (about?.summary) {
    heroSummaryParts.push(about.summary);
  } else if (about?.description) {
    heroSummaryParts.push(about.description);
  }
  const heroSummary = heroSummaryParts.join(" ");

  const aboutStats = [
    about?.yearsOfExperience
      ? {
          value: `${about.yearsOfExperience}+`,
          label: "Years Exp.",
        }
      : null,
    projectItems.length
      ? {
          value: `${projectItems.length}+`,
          label: "Projects",
        }
      : null,
  ].filter(Boolean) as Array<{ value: string; label: string }>;

  const logoName = profile?.name?.split(" ")?.[0] || title || "Portfolio";

  return (
    <div className={`eg-root${isDarkMode ? " eg-dark" : ""}${previewClass}`}>
      <style>{ELEGANCE_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: customVars }} />

      <EleganceNavigation
        navLinks={navLinks}
        logoName={logoName}
        logoUrl={portfolioLogo}
        navbar={resolvedNavbar}
      />

      <div className="eg-ambient-blobs" aria-hidden="true">
        <div className="eg-blob eg-blob-1" />
        <div className="eg-blob eg-blob-2" />
      </div>

      {showSection("hero") ? (
      <section className="eg-hero" id="hero" data-section="hero">
        <div className="eg-shell">
          <div className="eg-hero-copy">
            {profile?.availability ? (
              <div className="eg-badge-wrap">
                <span className="eg-badge">{profile.availability}</span>
              </div>
            ) : null}

            <h1>
              I design and build{" "}
              <span className="eg-text-gradient">digital products</span> that scale.
            </h1>

            {heroSummary ? <p className="eg-summary">{heroSummary}</p> : null}

            <div className="eg-cta-row">
              {profile?.email ? (
                <a href={`mailto:${profile.email}`} className="eg-btn eg-btn-solid">
                  Let&apos;s Talk <span className="eg-btn-icon">-&gt;</span>
                </a>
              ) : null}
              {projectItems.length ? (
                <a href="#projects" className="eg-btn eg-btn-ghost">
                  View Work
                </a>
              ) : null}
              {profile?.resumeUrl ? (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eg-btn eg-btn-ghost"
                >
                  Resume
                </a>
              ) : null}
            </div>

            {(profile?.location || profile?.phone || profile?.website) ? (
              <div className="eg-contact-chips">
                {profile.location ? <span className="eg-chip">{profile.location}</span> : null}
                {profile.phone ? <span className="eg-chip">{profile.phone}</span> : null}
                {profile.website ? (
                  <a
                    className="eg-chip eg-chip-link"
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Website
                  </a>
                ) : null}
              </div>
            ) : null}

            {hasSocial ? (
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
            ) : null}
          </div>

          {(profile?.avatar || profile?.name) ? (
            <div className="eg-hero-photo-wrap">
              <div className="eg-hero-photo">
                {profile?.avatar ? (
                  <Image
                    src={profile.avatar}
                    alt={profile?.name || "Profile photo"}
                    fill
                    className="eg-avatar"
                    unoptimized
                  />
                ) : (
                  <div className="eg-avatar-fallback">{initials(profile?.name || title || "P")}</div>
                )}
              </div>
              <div className="eg-photo-decoration" />
            </div>
          ) : null}
        </div>
      </section>
      ) : null}

      <main className="eg-main">
        {showSection("about") && (about?.summary || about?.description || about?.aboutImage || aboutHighlights.length || aboutStats.length || languageItems.length) ? (
          <section className="eg-section" id="about" data-section="about">
            <SectionTitle eyebrow="About" title={heading("about", "The Story So Far")} />
            <div className="eg-about-grid">
              <div className="eg-about-content">
                {about?.summary ? <p className="eg-text-large">{about.summary}</p> : null}
                {about?.description ? <p className="eg-soft">{about.description}</p> : null}
              </div>
              {about?.aboutImage ? (
                <div className="eg-about-photo">
                  <Image
                    src={about.aboutImage}
                    alt={profile?.name ? `${profile.name} portrait` : "About"}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ) : aboutStats.length ? (
                <div className="eg-about-stats">
                  {aboutStats.map((item) => (
                    <div key={item.label} className="eg-stat-card">
                      <span className="eg-stat-num">{item.value}</span>
                      <span className="eg-stat-label">{item.label}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
            {aboutHighlights.length ? (
              <div className="eg-highlight-list">
                {aboutHighlights.map((highlight, index) => {
                  const text =
                    (typeof highlight === "string" ? highlight : highlight?.text) || "";
                  const icon =
                    typeof highlight === "object" && highlight?.icon
                      ? highlight.icon
                      : resolveIconFromLabelSync(text);
                  if (!text.trim()) return null;
                  return (
                    <span key={`${text}-${index}`} className="eg-highlight-pill">
                      {icon ? <IconifyIcon icon={icon} size={14} className="eg-highlight-icon" /> : null}
                      {text}
                    </span>
                  );
                })}
              </div>
            ) : null}
            {languageItems.length ? (
              <div className="eg-language-list">
                {languageItems.map((lang, index) => (
                  <span key={`${lang.name}-${index}`} className="eg-language-pill">
                    {lang.name}
                    {lang.level ? <span className="eg-language-level">{lang.level}</span> : null}
                  </span>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        {showSection("skills") && skillItems.length ? (
          <section className="eg-section" id="skills" data-section="skills">
            <SectionTitle eyebrow="Expertise" title={heading("skills", "Skills and Tools")} />
            <div className="eg-skills-groups">
              {Object.entries(skillsByCategory).map(([category, categorySkills]) => (
                <div key={category} className="eg-skill-group">
                  <h3 className="eg-skill-group-title">{category}</h3>
                  <div className="eg-skills-bento">
                    {categorySkills.map((skill, index) => (
                      <div key={`${category}-${skill.name}-${index}`} className="eg-skill-pill">
                        <SkillIcon icon={skill.icon} name={skill.name} />
                        <span className="eg-skill-name">{skill.name}</span>
                        {skill.level ? (
                          <span className="eg-skill-level">{skill.level}</span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {showSection("projects") && projectItems.length ? (
          <section className="eg-section" id="projects" data-section="projects">
            <SectionTitle
              eyebrow="Work"
              title={heading("projects", "Featured Projects")}
              description="A collection of products built from the ground up."
            />
            <div className="eg-projects-list">
              {projectItems.map((project, index) => {
                const projectTitle = project?.title || "";
                const gallery = Array.isArray(project?.images)
                  ? project.images.filter(Boolean)
                  : [];
                const projectImage =
                  project?.image || project?.thumbnail || gallery[0] || "";
                const projectLiveUrl =
                  project?.liveUrl || project?.externalUrl || project?.link || project?.url || "";
                const projectTechnologies = Array.isArray(project?.technologies)
                  ? project.technologies.filter(Boolean)
                  : [];
                const fallbackIcon = resolveIconFromLabelSync(projectTitle);

                return (
                <article key={`${projectTitle || "project"}-${index}`} className="eg-project-item">
                  <div className="eg-project-image-area">
                    {projectImage ? (
                      <Image src={projectImage} alt={projectTitle || "Project"} fill unoptimized />
                    ) : fallbackIcon ? (
                      <div className="eg-project-icon-fallback">
                        <IconifyIcon icon={fallbackIcon} size={56} />
                      </div>
                    ) : (
                      <div className="eg-project-placeholder" />
                    )}
                  </div>
                  <div className="eg-project-info">
                    <div className="eg-project-header">
                      {projectTitle ? <h3>{projectTitle}</h3> : <span />}
                      {projectLiveUrl ? (
                        <a
                          href={projectLiveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="eg-external-link"
                          aria-label={`Open ${projectTitle || "project"}`}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-5 h-5"
                          >
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                        </a>
                      ) : null}
                    </div>

                    {(project?.featured || project?.startDate || project?.endDate || project?.category || project?.client || project?.role) ? (
                      <div className="eg-project-meta">
                        {project?.featured ? (
                          <span className="eg-project-badge">Featured</span>
                        ) : null}
                        {project?.category ? (
                          <span className="eg-project-badge eg-project-badge-muted">{project.category}</span>
                        ) : null}
                        {buildRange(project?.startDate, project?.endDate) ? (
                          <span className="eg-project-date">
                            {buildRange(project?.startDate, project?.endDate)}
                          </span>
                        ) : null}
                      </div>
                    ) : null}

                    {(project?.client || project?.role) ? (
                      <p className="eg-project-role">
                        {[project.role, project.client ? `for ${project.client}` : ""].filter(Boolean).join(" ")}
                      </p>
                    ) : null}

                    {project?.mediaType === "video" && project?.videoUrl ? (
                      <div className="eg-project-video">
                        <a href={project.videoUrl} target="_blank" rel="noopener noreferrer" className="eg-project-video-link">
                          Watch video
                        </a>
                      </div>
                    ) : null}

                    {project?.description ? <p>{project.description}</p> : null}

                    {gallery.length > 1 ? (
                      <div className="eg-project-gallery">
                        {gallery.slice(1, 5).map((img, galleryIndex) => (
                          <div key={`${img}-${galleryIndex}`} className="eg-project-gallery-thumb">
                            <Image src={img} alt="" fill unoptimized className="object-cover" />
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {projectTechnologies.length ? (
                      <div className="eg-project-tags">
                        {projectTechnologies.map((technology, techIndex) => {
                          const technologyName =
                            (typeof technology === "string" ? technology : technology?.name) || "";
                          const technologyIcon =
                            typeof technology === "object" && technology?.icon
                              ? technology.icon
                              : resolveIconFromLabelSync(technologyName);
                          if (!technologyName) return null;
                          return (
                            <span
                              key={`${technologyName}-${techIndex}`}
                              className="eg-project-tag"
                            >
                              {technologyIcon ? (
                                <IconifyIcon icon={technologyIcon} size={14} className="eg-project-tag-icon" />
                              ) : null}
                              {technologyName}
                            </span>
                          );
                        })}
                      </div>
                    ) : null}

                    {(projectLiveUrl || project?.githubUrl) ? (
                      <div className="eg-project-links">
                        {projectLiveUrl ? (
                          <a
                            href={projectLiveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Live
                          </a>
                        ) : null}
                        {project?.githubUrl ? (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            GitHub
                          </a>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {showSection("publications") && publicationItems.length ? (
          <section className="eg-section" id="publications" data-section="publications">
            <SectionTitle eyebrow="Writing" title={heading("publications", "Publications")} description="Articles, papers, and published work." />
            <div className="eg-publications-grid">
              {publicationItems.map((pub, index) => (
                <article key={`${pub?.title}-${index}`} className="eg-publication-card">
                  {pub?.thumbnail ? (
                    <div className="eg-publication-thumb">
                      <Image src={pub.thumbnail} alt="" fill unoptimized className="object-cover" />
                    </div>
                  ) : null}
                  <div className="eg-publication-body">
                    {pub?.title ? <h3>{pub.title}</h3> : null}
                    {(pub?.publisher || pub?.author) ? (
                      <p className="eg-soft">
                        {[pub.publisher, pub.author ? `by ${pub.author}` : ""].filter(Boolean).join(" · ")}
                      </p>
                    ) : null}
                    {pub?.date ? <span className="eg-credential-date">{formatDate(pub.date)}</span> : null}
                    {pub?.description ? <p className="eg-soft">{pub.description}</p> : null}
                    {pub?.url ? (
                      <a href={pub.url} target="_blank" rel="noopener noreferrer" className="eg-credential-link">
                        Read article
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {showSection("services") && serviceItems.length ? (
          <section className="eg-section" id="services" data-section="services">
            <SectionTitle eyebrow="Offerings" title={heading("services", "Services")} description="How I can help you." />
            <div className="eg-services-grid">
              {serviceItems.map((service, index) => {
                const serviceIcon = service?.icon || resolveIconFromLabelSync(service?.title || "");
                return (
                  <article key={`${service?.title}-${index}`} className="eg-service-card">
                    {serviceIcon ? (
                      <div className="eg-service-icon">
                        <IconifyIcon icon={serviceIcon} size={24} />
                      </div>
                    ) : null}
                    <div>
                      {service?.title ? <h3>{service.title}</h3> : null}
                      {service?.description ? <p className="eg-soft">{service.description}</p> : null}
                      {(service?.price || service?.priceUnit) ? (
                        <p className="eg-service-price">
                          {service.price}
                          {service.priceUnit ? ` / ${service.priceUnit}` : ""}
                        </p>
                      ) : null}
                      {service?.ctaUrl ? (
                        <a href={service.ctaUrl} target="_blank" rel="noopener noreferrer" className="eg-credential-link">
                          Learn more
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {((showSection("experience") && experienceItems.length) || (showSection("education") && educationItems.length)) ? (
          <div className="eg-resume-grid">
            {showSection("experience") && experienceItems.length ? (
              <section className="eg-section" id="experience" data-section="experience">
                <SectionTitle eyebrow="Career" title={heading("experience", "Experience")} />
                <div className="eg-timeline-modern">
                  {experienceItems.map((job, index) => {
                    const jobRole = job?.role || job?.title || "";
                    const jobAchievements = Array.isArray(job?.achievements)
                      ? job.achievements.filter(Boolean)
                      : [];

                    return (
                    <div key={`${jobRole || job?.company}-${index}`} className="eg-timeline-node">
                      <div className="eg-node-dot" />
                      <div className="eg-node-content">
                        <div className="eg-node-header">
                          <OrgLogo logo={job?.logo} label={job?.company} size={48} className="eg-node-logo" fallbackClassName="eg-node-logo eg-node-logo-fallback" />
                          <div className="eg-node-heading">
                        {job?.period || buildRange(job?.startDate, job?.endDate, Boolean(job?.currentlyWorking)) ? (
                          <span className="eg-node-date">
                            {job.period || buildRange(job?.startDate, job?.endDate, Boolean(job?.currentlyWorking))}
                          </span>
                        ) : null}
                        {jobRole ? <h3>{jobRole}</h3> : null}
                        {(job?.company || job?.location || job?.type) ? (
                          <p className="eg-node-company">
                            {[job.company, job.location, job.type].filter(Boolean).join(" • ")}
                          </p>
                        ) : null}
                          </div>
                        </div>
                        {job?.description ? <p className="eg-node-desc">{job.description}</p> : null}
                        {jobAchievements.length ? (
                          <ul className="eg-node-achievements">
                            {jobAchievements.map((item, achievementIndex) => {
                              const text =
                                (typeof item === "string" ? item : item?.text || item?.description) || "";
                              if (!text) return null;
                              return <li key={`${text}-${achievementIndex}`}>{text}</li>;
                            })}
                          </ul>
                        ) : null}
                      </div>
                    </div>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {showSection("education") && educationItems.length ? (
              <section className="eg-section" id="education" data-section="education">
                <SectionTitle eyebrow="Learning" title={heading("education", "Education")} />
                <div className="eg-edu-list">
                  {educationItems.map((entry, index) => {
                    const institution = entry?.institution || entry?.school || "";
                    const description = entry?.description || entry?.details || "";

                    return (
                    <div key={`${institution || entry?.degree}-${index}`} className="eg-edu-item">
                      <OrgLogo
                        logo={entry?.logo}
                        label={institution}
                        size={44}
                        className="eg-edu-logo"
                        fallbackClassName="eg-edu-logo eg-edu-logo-fallback"
                      />
                      <div className="eg-edu-body">
                      {(entry?.degree || entry?.field) ? (
                        <h3>
                          {entry.degree}
                          {entry.field ? ` in ${entry.field}` : ""}
                        </h3>
                      ) : null}
                      {institution ? (
                        <p className="eg-edu-school">{institution}</p>
                      ) : null}
                      {entry?.period || buildRange(entry?.startDate, entry?.endDate) ? (
                        <span className="eg-edu-date">
                          {entry.period || buildRange(entry?.startDate, entry?.endDate)}
                        </span>
                      ) : null}
                      {entry?.location ? <p className="eg-edu-meta">{entry.location}</p> : null}
                      {entry?.grade ? <p className="eg-edu-meta">Grade: {entry.grade}</p> : null}
                      {description ? (
                        <p className="eg-edu-desc">{description}</p>
                      ) : null}
                      </div>
                    </div>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </div>
        ) : null}

        {showSection("credentials") && (certificationItems.length || achievementItems.length) ? (
          <section className="eg-section" id="credentials" data-section="credentials">
            <SectionTitle eyebrow="Recognition" title={heading("credentials", "Certifications & Achievements")} />
            <div className="eg-credentials-grid">
              {certificationItems.map((cert, index) => (
                <article key={`${cert?.title}-${index}`} className="eg-credential-card">
                  <OrgLogo
                    logo={cert?.logo}
                    label={cert?.issuer || cert?.title}
                    size={48}
                    className="eg-credential-logo"
                    fallbackClassName="eg-credential-logo eg-credential-logo-fallback"
                  />
                  <div>
                    {cert?.title ? <h3>{cert.title}</h3> : null}
                    {cert?.issuer ? <p className="eg-credential-meta">{cert.issuer}</p> : null}
                    {cert?.issueDate ? (
                      <span className="eg-credential-date">Issued {formatDate(cert.issueDate)}</span>
                    ) : null}
                    {cert?.credentialUrl ? (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="eg-credential-link"
                      >
                        Verify
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
              {achievementItems.map((item, index) => (
                <article key={`${item?.title}-${index}`} className="eg-credential-card eg-achievement-card">
                  <div className="eg-achievement-icon" aria-hidden>
                    {getTemplateIcon("award", { size: 22 })}
                  </div>
                  <div>
                    {item?.title ? <h3>{item.title}</h3> : null}
                    {item?.organization ? (
                      <p className="eg-credential-meta">{item.organization}</p>
                    ) : null}
                    {item?.date ? (
                      <span className="eg-credential-date">{formatDate(item.date)}</span>
                    ) : null}
                    {item?.description ? <p className="eg-soft">{item.description}</p> : null}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {showSection("testimonials") && testimonialItems.length ? (
          <section className="eg-section" id="testimonials" data-section="testimonials">
            <SectionTitle eyebrow="Voices" title={heading("testimonials", "Testimonials")} />
            <div className="eg-testimonials-grid">
              {testimonialItems.map((item, index) => (
                <article key={`${item?.name || "testimonial"}-${index}`} className="eg-testimonial-card">
                  {item?.message ? (
                    <p className="eg-testimonial-message">
                      &ldquo;{item.message}&rdquo;
                    </p>
                  ) : null}
                  <div className="eg-testimonial-author">
                    {item?.avatar ? (
                      <Image
                        src={item.avatar}
                        alt={item?.name || "Reviewer"}
                        width={44}
                        height={44}
                        className="eg-testimonial-avatar"
                        unoptimized
                      />
                    ) : (
                      <div className="eg-testimonial-avatar-fallback">
                        {initials(item?.name || "T")}
                      </div>
                    )}
                    <div>
                      {item?.name ? <p className="eg-testimonial-name">{item.name}</p> : null}
                      {(item?.role || item?.company) ? (
                        <p className="eg-testimonial-role">
                          {[item?.role, item?.company].filter(Boolean).join(", ")}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {showSection("contact") && hasContact ? (
          <section className="eg-section" id="contact" data-section="contact">
            <SectionTitle eyebrow="Connect" title={heading("contact", "Find Me Online")} />
            <div className="eg-connect-links">
              {profile?.email ? (
                <a href={`mailto:${profile.email}`} className="eg-connect-item">
                  {getTemplateIcon("email", { size: 20 })}
                  <span>Email</span>
                </a>
              ) : null}
              {profile?.website ? (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eg-connect-item"
                >
                  {getTemplateIcon("website", { size: 20 })}
                  <span>Website</span>
                </a>
              ) : null}
              {SOCIAL_ORDER.map((key) =>
                socialLinks[key] ? (
                  <a
                    key={key}
                    href={socialLinks[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="eg-connect-item"
                  >
                    {getTemplateIcon(key, { size: 20 })}
                    <span>{key}</span>
                  </a>
                ) : null
              )}
              {customLinks.map((link, index) => (
                <a
                  key={`${link.url}-${index}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eg-connect-item"
                >
                  <CustomLinkIcon
                    label={link?.label}
                    url={link?.url}
                    icon={link?.icon}
                    size={20}
                  />
                  <span>{link?.label || link?.url}</span>
                </a>
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <footer className="eg-footer">
        <div className="eg-shell">
          <div className="eg-footer-cta">
            <h2>Ready to start a project?</h2>
            <p>Let&apos;s build something thoughtful together.</p>
            {profile?.email ? (
              <a href={`mailto:${profile.email}`} className="eg-footer-btn">
                Get in touch <span className="eg-btn-icon">-&gt;</span>
              </a>
            ) : null}
          </div>
          <div className="eg-footer-bottom">
            <p>
              &copy; {new Date().getFullYear()} {profile?.name || title || "Portfolio"}.
            </p>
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
  .eg-root *,
  .eg-root *::before,
  .eg-root *::after { box-sizing: border-box; }
  .eg-root h1,
  .eg-root h2,
  .eg-root h3 { font-family: var(--eg-font-heading); line-height: 1.1; letter-spacing: -0.02em; }

  .eg-shell { width: min(1200px, 90vw); margin: 0 auto; }
  .eg-main { width: min(1200px, 90vw); margin: 0 auto; }
  .eg-soft { color: var(--eg-ink-soft); line-height: 1.7; font-size: 1.05rem; }

  .eg-ambient-blobs {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
  }
  .eg-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(120px);
    opacity: 0.15;
    animation: eg-blob-float 20s infinite alternate;
  }
  .eg-blob-1 {
    width: 600px;
    height: 600px;
    background: var(--eg-accent);
    top: -200px;
    right: -100px;
  }
  .eg-blob-2 {
    width: 400px;
    height: 400px;
    background: var(--eg-accent-strong);
    bottom: 10%;
    left: -100px;
    animation-delay: -5s;
  }
  @keyframes eg-blob-float {
    0% { transform: translate(0, 0) scale(1); }
    100% { transform: translate(40px, 60px) scale(1.1); }
  }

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
  .eg-nav-link:hover,
  .eg-nav-link.active { color: var(--eg-accent); }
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
  .eg-nav-cta:hover {
    transform: translateY(-2px);
    background: var(--eg-accent);
    box-shadow: 0 10px 20px -5px color-mix(in oklab, var(--eg-accent) 40%, transparent);
  }

  .eg-nav-mobile-toggle {
    display: none;
    width: 40px;
    height: 40px;
    border: none;
    background: transparent;
    cursor: pointer;
    position: relative;
    z-index: 110;
  }
  .eg-nav-mobile-toggle span {
    position: absolute;
    left: 8px;
    width: 24px;
    height: 2px;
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
    position: fixed;
    inset: 0;
    background: var(--eg-bg);
    z-index: 105;
    padding: 100px 2rem 2rem;
    display: flex;
    flex-direction: column;
    animation: eg-mobile-panel-in 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }
  @keyframes eg-mobile-panel-in {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .eg-nav-mobile-links { display: flex; flex-direction: column; gap: 2rem; }
  .eg-nav-mobile-link {
    font-size: 1.75rem;
    font-weight: 600;
    text-decoration: none;
    color: var(--eg-ink);
    transition: 0.2s;
  }
  .eg-nav-mobile-link:hover,
  .eg-nav-mobile-link.active { color: var(--eg-accent); padding-left: 10px; }
  .eg-nav-mobile-cta {
    background: var(--eg-accent);
    color: #fff;
    padding: 1.25rem;
    border-radius: 16px;
    text-align: center;
    text-decoration: none;
    font-weight: 600;
    font-size: 1.1rem;
    margin-top: 1rem;
  }

  .eg-hero { padding: 120px 0 100px; position: relative; z-index: 1; overflow: hidden; }
  .eg-hero-cover { position: absolute; inset: 0; z-index: 0; }
  .eg-hero-cover img { object-fit: cover; }
  .eg-hero-cover-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, color-mix(in srgb, var(--eg-bg) 88%, transparent), color-mix(in srgb, var(--eg-bg) 72%, transparent));
  }
  .eg-hero > .eg-shell { position: relative; z-index: 1; }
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
  .eg-cta-row { display: flex; gap: 1.5rem; align-items: center; margin-bottom: 3rem; flex-wrap: wrap; }
  .eg-btn { display: inline-flex; align-items: center; gap: 0.75rem; }
  .eg-btn-solid {
    background: var(--eg-accent);
    color: #fff;
    padding: 1rem 2rem;
    border-radius: 99px;
    text-decoration: none;
    font-weight: 600;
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
  .eg-socials { display: flex; gap: 1rem; flex-wrap: wrap; }
  .eg-social-link {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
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
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 4rem;
    font-weight: 700;
    color: var(--eg-ink-soft);
  }
  .eg-photo-decoration {
    position: absolute;
    top: -20px;
    right: -20px;
    bottom: -20px;
    left: -20px;
    border: 2px solid var(--eg-accent);
    border-radius: var(--eg-radius);
    z-index: 1;
    opacity: 0.2;
  }

  .eg-section { padding: 120px 0; border-top: 1px solid var(--eg-border); }
  .eg-section-head { margin-bottom: 4rem; max-width: 600px; }
  .eg-eyebrow { color: var(--eg-accent); font-weight: 700; text-transform: uppercase; font-size: 0.85rem; letter-spacing: 0.1em; margin-bottom: 1rem; }
  .eg-title { font-size: 3.5rem; margin-bottom: 1.5rem; }
  .eg-section-desc { font-size: 1.25rem; color: var(--eg-ink-soft); line-height: 1.6; }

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
  .eg-language-list { display: flex; flex-wrap: wrap; gap: 0.65rem; margin-top: 1.5rem; }
  .eg-language-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.45rem 0.85rem;
    border-radius: 999px;
    border: 1px solid var(--eg-border);
    background: #fff;
    font-size: 0.88rem;
    font-weight: 600;
  }
  .eg-language-level { font-size: 0.75rem; font-weight: 500; color: var(--eg-ink-soft); }
  .eg-project-role { color: var(--eg-ink-soft); font-size: 0.95rem; margin: 0.35rem 0 0.75rem; }
  .eg-project-badge-muted { background: color-mix(in oklab, var(--eg-ink) 8%, transparent); color: var(--eg-ink-soft); }
  .eg-project-video-link { font-weight: 600; color: var(--eg-accent); font-size: 0.92rem; }
  .eg-publications-grid, .eg-services-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.25rem;
  }
  .eg-publication-card, .eg-service-card {
    border: 1px solid var(--eg-border);
    border-radius: 20px;
    overflow: hidden;
    background: #fff;
    transition: 0.3s ease;
  }
  .eg-publication-card:hover, .eg-service-card:hover { border-color: var(--eg-accent); transform: translateY(-3px); }
  .eg-publication-thumb { position: relative; height: 140px; background: #f1f5f9; }
  .eg-publication-body { padding: 1.25rem; }
  .eg-service-card { display: flex; gap: 1rem; align-items: flex-start; padding: 1.25rem; }
  .eg-service-icon {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: var(--eg-accent);
    background: color-mix(in oklab, var(--eg-accent) 12%, transparent);
  }
  .eg-service-price { font-weight: 700; color: var(--eg-accent); margin: 0.5rem 0; }
  .eg-highlight-pill {
    border-radius: 999px;
    padding: 0.5rem 1rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--eg-accent);
    background: color-mix(in oklab, var(--eg-accent) 12%, transparent);
    border: 1px solid color-mix(in oklab, var(--eg-accent) 25%, transparent);
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
  }
  .eg-highlight-icon { flex-shrink: 0; }
  .eg-about-photo {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 5;
    border-radius: 28px;
    overflow: hidden;
    border: 1px solid var(--eg-border);
  }
  .eg-about-photo img { object-fit: cover; }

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
    padding: 0.85rem 1.25rem;
    border-radius: 99px;
    display: flex;
    align-items: center;
    gap: 0.85rem;
    transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-skill-pill:hover { border-color: var(--eg-accent); transform: translateY(-4px); box-shadow: 0 10px 20px -10px rgba(0,0,0,0.1); }
  .eg-skill-dot {
    width: 9px;
    height: 9px;
    border-radius: 999px;
    background: var(--eg-accent);
    flex-shrink: 0;
  }
  .eg-skill-icon { flex-shrink: 0; color: var(--eg-accent); }
  .eg-skill-name { font-weight: 600; color: var(--eg-ink); }
  .eg-skill-level { font-size: 0.8rem; color: var(--eg-ink-soft); background: #f1f5f9; padding: 0.25rem 0.75rem; border-radius: 99px; }

  .eg-projects-list { display: grid; gap: 4rem; }
  .eg-project-item {
    display: grid;
    grid-template-columns: 1fr 1fr;
    background: #fff;
    border: 1px solid var(--eg-border);
    border-radius: 40px;
    overflow: hidden;
    transition: 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-project-item:hover { transform: translateY(-12px); border-color: var(--eg-accent); box-shadow: 0 40px 80px -20px rgba(0,0,0,0.12); }
  .eg-project-image-area { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: linear-gradient(135deg, color-mix(in srgb, var(--eg-accent) 14%, #fff), color-mix(in srgb, var(--eg-accent-strong) 10%, #fff)); }
  .eg-project-image-area img { object-fit: cover; transition: 0.6s ease; }
  .eg-project-item:hover .eg-project-image-area img { transform: scale(1.05); }
  .eg-project-placeholder { width: 100%; height: 100%; background: linear-gradient(135deg, color-mix(in srgb, var(--eg-accent) 15%, #fff), rgba(255,255,255,0.9)); }
  .eg-project-icon-fallback {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--eg-accent);
    background: linear-gradient(135deg, color-mix(in srgb, var(--eg-accent) 12%, #fff), color-mix(in srgb, var(--eg-accent-strong) 8%, #fff));
  }
  .eg-project-gallery { display: flex; flex-wrap: wrap; gap: 0.65rem; margin-bottom: 1.5rem; }
  .eg-project-gallery-thumb { position: relative; width: 72px; height: 72px; border-radius: 12px; overflow: hidden; border: 1px solid var(--eg-border); }
  .eg-project-tag { display: inline-flex; align-items: center; gap: 0.35rem; }
  .eg-project-tag-icon { flex-shrink: 0; opacity: 0.85; }
  .eg-project-info { padding: 4rem; display: flex; flex-direction: column; justify-content: center; }
  .eg-project-header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.5rem; }
  .eg-project-header h3 { font-size: 2.5rem; margin: 0; }
  .eg-external-link { color: var(--eg-ink-soft); transition: 0.3s; }
  .eg-external-link:hover { color: var(--eg-accent); transform: translate(2px, -2px); }
  .eg-project-info p { font-size: 1.15rem; line-height: 1.6; color: var(--eg-ink-soft); margin-bottom: 2.5rem; }
  .eg-project-meta { display: flex; gap: 0.75rem; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; }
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
  .eg-project-tag {
    font-size: 0.85rem;
    font-weight: 600;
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

  .eg-resume-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 6rem; }
  .eg-timeline-modern { display: grid; gap: 4rem; position: relative; padding-left: 2.5rem; }
  .eg-timeline-modern::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--eg-border);
  }
  .eg-timeline-node { position: relative; }
  .eg-node-dot {
    position: absolute;
    left: -2.5rem;
    top: 10px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--eg-bg);
    border: 3px solid var(--eg-accent);
    transform: translateX(-50%);
    transition: 0.3s;
  }
  .eg-timeline-node:hover .eg-node-dot { background: var(--eg-accent); transform: translateX(-50%) scale(1.3); }
  .eg-node-header { display: flex; align-items: flex-start; gap: 1rem; margin-bottom: 0.75rem; }
  .eg-node-heading { min-width: 0; }
  .eg-node-logo, .eg-edu-logo, .eg-credential-logo {
    position: relative;
    flex-shrink: 0;
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid var(--eg-border);
    background: #fff;
  }
  .eg-node-logo-fallback, .eg-edu-logo-fallback, .eg-credential-logo-fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    color: var(--eg-accent);
    background: color-mix(in oklab, var(--eg-accent) 10%, #fff);
  }
  .eg-node-date { font-size: 0.95rem; font-weight: 700; color: var(--eg-accent); margin-bottom: 0.75rem; display: block; letter-spacing: 0.02em; }
  .eg-node-content h3 { font-size: 1.75rem; margin-bottom: 0.5rem; }
  .eg-node-company { font-weight: 600; color: var(--eg-ink); margin-bottom: 1.25rem; font-size: 1.1rem; }
  .eg-node-desc { color: var(--eg-ink-soft); line-height: 1.7; font-size: 1.05rem; }
  .eg-node-achievements { margin-top: 1rem; padding-left: 1.1rem; color: var(--eg-ink-soft); line-height: 1.6; }

  .eg-edu-list { display: grid; gap: 2.5rem; }
  .eg-edu-item { background: #f8fafc; padding: 2.5rem; border-radius: 24px; border: 1px solid var(--eg-border); transition: 0.3s; display: flex; gap: 1.25rem; align-items: flex-start; }
  .eg-edu-body { min-width: 0; flex: 1; }
  .eg-credentials-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.25rem; }
  .eg-credential-card {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
    padding: 1.5rem;
    border-radius: 20px;
    border: 1px solid var(--eg-border);
    background: #fff;
    transition: 0.3s ease;
  }
  .eg-credential-card:hover { border-color: var(--eg-accent); transform: translateY(-3px); }
  .eg-credential-card h3 { font-size: 1.05rem; margin: 0 0 0.35rem; }
  .eg-credential-meta { color: var(--eg-ink-soft); font-size: 0.92rem; margin: 0 0 0.35rem; }
  .eg-credential-date { font-size: 0.82rem; color: var(--eg-ink-soft); }
  .eg-credential-link { display: inline-block; margin-top: 0.5rem; font-size: 0.85rem; font-weight: 600; color: var(--eg-accent); }
  .eg-achievement-icon {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: var(--eg-accent);
    background: color-mix(in oklab, var(--eg-accent) 12%, transparent);
    border: 1px solid color-mix(in oklab, var(--eg-accent) 22%, transparent);
  }
  .eg-edu-item:hover { border-color: var(--eg-accent); background: #fff; }
  .eg-edu-item h3 { font-size: 1.4rem; margin-bottom: 0.5rem; }
  .eg-edu-school { font-weight: 600; color: var(--eg-ink); margin-bottom: 0.75rem; font-size: 1.05rem; }
  .eg-edu-date { font-size: 0.9rem; color: var(--eg-ink-soft); font-weight: 500; }
  .eg-edu-meta { margin-top: 0.4rem; color: var(--eg-ink-soft); font-size: 0.9rem; }
  .eg-edu-desc { margin-top: 0.7rem; color: var(--eg-ink-soft); line-height: 1.6; font-size: 0.95rem; }

  .eg-testimonials-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; }
  .eg-testimonial-card { background: #fff; border: 1px solid var(--eg-border); border-radius: 24px; padding: 1.5rem; }
  .eg-testimonial-message { color: var(--eg-ink); line-height: 1.7; margin-bottom: 1.25rem; }
  .eg-testimonial-author { display: flex; gap: 0.75rem; align-items: center; }
  .eg-testimonial-avatar { width: 44px; height: 44px; border-radius: 999px; object-fit: cover; }
  .eg-testimonial-avatar-fallback {
    width: 44px;
    height: 44px;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #e2e8f0;
    color: var(--eg-ink-soft);
    font-weight: 700;
  }
  .eg-testimonial-name { font-weight: 700; color: var(--eg-ink); }
  .eg-testimonial-role { font-size: 0.85rem; color: var(--eg-ink-soft); }

  .eg-connect-links { display: flex; flex-wrap: wrap; gap: 0.9rem; }
  .eg-connect-item {
    display: inline-flex;
    gap: 0.55rem;
    align-items: center;
    border: 1px solid var(--eg-border);
    border-radius: 12px;
    padding: 0.7rem 0.9rem;
    background: #fff;
    text-decoration: none;
    color: var(--eg-ink);
    transition: 0.2s ease;
  }
  .eg-connect-item:hover { border-color: var(--eg-accent); color: var(--eg-accent); transform: translateY(-2px); }

  .eg-footer {
    padding: 120px 0 60px;
    background: #0f172a;
    color: #fff;
    border-radius: 60px 60px 0 0;
    position: relative;
    z-index: 2;
  }
  .eg-footer-cta { text-align: center; margin-bottom: 100px; }
  .eg-footer-cta h2 { font-size: 5rem; margin-bottom: 1.5rem; }
  .eg-footer-cta p { font-size: 1.75rem; color: #94a3b8; margin-bottom: 3.5rem; }
  .eg-footer-btn {
    display: inline-flex;
    align-items: center;
    gap: 1.25rem;
    background: #fff;
    color: #0f172a;
    padding: 1.5rem 3rem;
    border-radius: 99px;
    font-weight: 700;
    text-decoration: none;
    font-size: 1.2rem;
    transition: 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-footer-btn:hover { transform: scale(1.05) translateY(-5px); background: var(--eg-accent); color: #fff; box-shadow: 0 20px 40px -10px color-mix(in oklab, var(--eg-accent) 50%, transparent); }
  .eg-footer-bottom { border-top: 1px solid rgba(255,255,255,0.1); padding-top: 50px; display: flex; justify-content: space-between; align-items: center; gap: 1.5rem; }
  .eg-footer-bottom p { color: #64748b; font-size: 1rem; margin: 0; }
  .eg-footer-links a { color: #94a3b8; text-decoration: none; transition: 0.2s; font-weight: 500; }
  .eg-footer-links a:hover { color: #fff; }

  @media (max-width: 1024px) {
    .eg-hero .eg-shell { grid-template-columns: 1fr; text-align: center; gap: 3rem; }
    .eg-hero-photo-wrap { max-width: 400px; margin: 0 auto; order: -1; }
    .eg-cta-row,
    .eg-socials,
    .eg-contact-chips { justify-content: center; }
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
    .eg-nav-links,
    .eg-nav-actions .eg-nav-cta { display: none; }
    .eg-nav-mobile-toggle { display: block; }
    .eg-title { font-size: 2.75rem; }
    .eg-text-large { font-size: 1.4rem; }
    .eg-footer-bottom { flex-direction: column; text-align: center; }
  }

  @media (prefers-reduced-motion: reduce) {
    .eg-blob,
    .eg-project-item,
    .eg-skill-pill,
    .eg-nav,
    .eg-nav-link,
    .eg-social-link,
    .eg-connect-item,
    .eg-footer-btn,
    .eg-stat-card,
    .eg-edu-item {
      animation: none !important;
      transition: none !important;
    }
  }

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
  .eg-root.eg-dark .eg-social-link,
  .eg-root.eg-dark .eg-skill-group,
  .eg-root.eg-dark .eg-chip,
  .eg-root.eg-dark .eg-testimonial-card,
  .eg-root.eg-dark .eg-connect-item { background: #0f172a; }
  .eg-root.eg-dark .eg-edu-item { background: #0f172a; }
  .eg-root.eg-dark .eg-project-tag,
  .eg-root.eg-dark .eg-skill-level { background: #1e293b; color: #cbd5e1; }
  .eg-root.eg-dark .eg-nav-mobile-panel,
  .eg-root.eg-dark .eg-project-placeholder { background: #020617; }
`;
