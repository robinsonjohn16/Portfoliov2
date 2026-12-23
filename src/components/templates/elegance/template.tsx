import Image from "next/image";
import EleganceNavigation from "./Navigation.client";
import IconifyIcon from "./IconifyIcon.client";
import OrgLogo from "./OrgLogo.client";
import CustomLinkIcon from "./CustomLinkIcon.client";
import ContactFormRenderer from "@/components/ui/ContactFormRenderer";
import { getTemplateIcon, SOCIAL_ORDER } from "@/lib/template-icons";
import { resolveIconFromLabelSync } from "@/lib/icon-suggest";
import {
  isSectionVisible,
  getSectionTitle,
  getOrderedLiveSections,
} from "@/lib/portfolio-sections";
import { buildAutoNavLinks, resolveNavbar } from "@/lib/navbar";
import { resolvePortfolioLogo, getPortfolioBrandAssets } from "@/lib/portfolio-brand-assets";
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
    // "2024-03" parses as UTC midnight; format in UTC so it stays March everywhere.
    timeZone: /^\d{4}(-\d{2}){0,2}$/.test(value.trim()) ? "UTC" : undefined,
  });
}

function buildRange(start?: string, end?: string, current = false) {
  const from = formatDate(start);
  const to = current ? "Present" : formatDate(end);

  if (from && to) return `${from} — ${to}`;
  return from || to || "";
}

/** Editor arrays carry an `order` field the old template ignored. */
function byOrder<T extends { order?: number }>(list: unknown): T[] {
  if (!Array.isArray(list)) return [];
  return [...list].sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0));
}

function isUrl(value?: string) {
  return typeof value === "string" && /^https?:\/\//i.test(value.trim());
}

/** YouTube / Vimeo share links -> embeddable src. Anything else stays a link. */
function toEmbedUrl(url?: string) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();

  const youtube = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/i
  );
  if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`;

  const vimeo = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;

  return "";
}

function normalizeTextItem(item: unknown) {
  if (typeof item === "string") return item;
  if (item && typeof item === "object") {
    const record = item as Record<string, unknown>;
    return String(record.text ?? record.name ?? record.description ?? "");
  }
  return "";
}

/** PLATFORM_REGISTRY in template-icons has no phone entry. */
function PhoneIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .3 1.9.6 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.1a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.8.6a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

function SectionHead({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="eg-section-head">
      <div className="eg-section-marker">
        {/* Numbered by a CSS counter so a custom sectionOrder stays in sequence. */}
        <span className="eg-section-index" aria-hidden="true" />
        {eyebrow ? <span className="eg-eyebrow">{eyebrow}</span> : null}
      </div>
      <h2 className="eg-title">{title}</h2>
      {description ? <p className="eg-section-desc">{description}</p> : null}
    </header>
  );
}

function Rating({ value }: { value?: number | null }) {
  const score = Math.round(Number(value) || 0);
  if (!score || score < 1) return null;
  const capped = Math.min(score, 5);

  return (
    <div className="eg-rating" aria-label={`${capped} out of 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={index < capped ? "eg-star eg-star-on" : "eg-star"}
        >
          ★
        </span>
      ))}
    </div>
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
    socialLinks = {},
    sectionVisibility = {},
    sectionTitles = {},
    sectionOrder = [],
    navbar: navbarConfig = {},
    contactForm = {},
    title = "",
  } = portfolio || {};

  const portfolioId = String(portfolio?.id || portfolio?._id || "");
  const portfolioLogo = resolvePortfolioLogo(portfolio);
  const heading = (id: string, fallback: string) =>
    getSectionTitle(sectionTitles, id, fallback);

  const mergedCustomization = {
    ...ELEGANCE_DEFAULT_CUSTOMIZATION,
    ...(customization && typeof customization === "object" ? customization : {}),
  };

  type SkillItem = { name?: string; level?: string; category?: string; icon?: string; order?: number };

  const experienceItems = byOrder<any>(portfolio?.experience).filter(
    (item) => item?.role || item?.title || item?.company || item?.description
  );
  const educationItems = byOrder<any>(portfolio?.education).filter(
    (item) => item?.degree || item?.institution || item?.school || item?.description || item?.details
  );
  const projectItems = byOrder<any>(portfolio?.projects).filter(
    (item) => item?.title || item?.description || item?.liveUrl || item?.link || item?.url || item?.githubUrl
  );
  const testimonialItems = byOrder<any>(portfolio?.testimonials).filter(
    (item) => item?.message || item?.name
  );
  const certificationItems = byOrder<any>(portfolio?.certifications).filter((item) => item?.title);
  const achievementItems = byOrder<any>(portfolio?.achievements).filter((item) => item?.title);
  const publicationItems = byOrder<any>(portfolio?.publications).filter((item) => item?.title);
  // `hidden` is an editor toggle the old template never honoured.
  const serviceItems = byOrder<any>(portfolio?.services).filter(
    (item) => item?.title && !item?.hidden
  );
  const skillItems = byOrder<SkillItem>(portfolio?.skills).filter((skill) => skill?.name);

  const languageItems = Array.isArray(profile?.languages)
    ? profile.languages.filter((item: any) => item?.name)
    : [];
  const customLinks = Array.isArray(socialLinks?.customLinks)
    ? socialLinks.customLinks.filter((link: any) => link?.url)
    : [];

  const skillsByCategory = skillItems.reduce<Record<string, SkillItem[]>>((groups, skill) => {
    const category = (skill?.category || "General").trim() || "General";
    if (!groups[category]) groups[category] = [];
    groups[category].push(skill);
    return groups;
  }, {});

  const aboutHighlights = Array.isArray(about?.highlights)
    ? about.highlights.filter(Boolean)
    : [];
  const hasSocial = Object.entries(socialLinks).some(
    ([key, value]) => key !== "customLinks" && Boolean(value)
  );
  const contactFormEnabled = Boolean(
    contactForm?.isEnabled && Array.isArray(contactForm?.fields) && contactForm.fields.length
  );
  const hasContact = Boolean(
    hasSocial ||
      customLinks.length ||
      profile?.email ||
      profile?.phone ||
      profile?.website ||
      profile?.location ||
      contactFormEnabled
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
  const baseFontSize = String(mergedCustomization.fontSize || "16").replace(/[^0-9.]/g, "") || "16";

  /**
   * Light tokens come from customization; dark tokens are derived from the same
   * accent so every surface below can be expressed as a mix of --eg-bg/--eg-ink
   * and both themes resolve automatically.
   */
  const customVars = `
    .eg-root {
      --eg-accent: ${mergedCustomization.primaryColor};
      --eg-accent-2: ${mergedCustomization.secondaryColor};
      --eg-bg-light: ${mergedCustomization.backgroundColor};
      --eg-ink-light: ${mergedCustomization.textColor};
      --eg-ink-soft-light: ${mergedCustomization.textMutedColor};
      --eg-bg-dark: color-mix(in oklab, #100E0B 93%, var(--eg-accent));
      --eg-ink-dark: color-mix(in oklab, #F6F2EB 95%, var(--eg-accent));
      --eg-ink-soft-dark: color-mix(in oklab, #A0968A 86%, var(--eg-accent));
      --eg-radius: ${mergedCustomization.borderRadius || "2px"};
      --eg-font-heading: ${headingFontStack}"Cormorant Garamond", "Iowan Old Style", Georgia, serif;
      --eg-font-body: ${bodyFontStack}"Inter", ui-sans-serif, system-ui, sans-serif;
      --eg-base-size: ${baseFontSize}px;
      --eg-leading: ${mergedCustomization.lineHeight || "1.6"};
      --eg-tracking: ${mergedCustomization.letterSpacing || "0"}em;
    }
  `.replace(/</g, "\\3c "); // injected raw below — a value must not be able to close the <style> tag

  /** Runs before paint so a stored dark preference never flashes light. */
  const noFlashScript = `(function(){try{var r=document.currentScript&&document.currentScript.parentElement;if(!r)return;var s=localStorage.getItem("eg-theme");if(s==="dark"||s==="light"){r.setAttribute("data-theme",s);return;}${
    isDarkMode
      ? 'r.setAttribute("data-theme","dark");'
      : 'if(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches){r.setAttribute("data-theme","dark");}'
  }}catch(e){}})();`;

  const displayName = profile?.name || title || "";
  const heroIntro = profile?.tagline || about?.summary || about?.description || "";
  const logoName = profile?.name?.split(" ")?.[0] || title || "Portfolio";
  const year = new Date().getFullYear();

  const aboutStats = [
    about?.yearsOfExperience
      ? { value: `${about.yearsOfExperience}+`, label: "Years of practice" }
      : null,
    projectItems.length ? { value: `${projectItems.length}`, label: "Selected works" } : null,
    experienceItems.length ? { value: `${experienceItems.length}`, label: "Engagements" } : null,
    testimonialItems.length ? { value: `${testimonialItems.length}`, label: "Testimonials" } : null,
  ].filter(Boolean) as Array<{ value: string; label: string }>;

  const hasAbout = Boolean(
    about?.summary ||
      about?.description ||
      about?.aboutImage ||
      aboutHighlights.length ||
      aboutStats.length ||
      languageItems.length
  );

  /* ── Sections ─────────────────────────────────────────────────── */

  const heroSection = (
    <section className="eg-hero" id="hero" data-section="hero" key="hero">
      <div className="eg-shell eg-hero-inner">
        <div className="eg-hero-copy">
          {profile?.availability ? (
            <p className="eg-availability">
              <span className="eg-pulse" aria-hidden="true" />
              {profile.availability}
            </p>
          ) : null}

          {displayName ? <h1 className="eg-hero-name">{displayName}</h1> : null}

          {profile?.headline ? (
            <p className="eg-hero-headline">{profile.headline}</p>
          ) : null}

          <span className="eg-rule" aria-hidden="true" />

          {heroIntro ? <p className="eg-hero-intro">{heroIntro}</p> : null}

          {(profile?.email || projectItems.length || profile?.resumeUrl) ? (
            <div className="eg-cta-row">
              {profile?.email ? (
                <a href={`mailto:${profile.email}`} className="eg-btn eg-btn-solid">
                  Get in touch
                </a>
              ) : null}
              {projectItems.length ? (
                <a href="#projects" className="eg-btn eg-btn-ghost">
                  Selected work
                </a>
              ) : null}
              {profile?.resumeUrl ? (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eg-btn eg-btn-ghost"
                >
                  Résumé
                </a>
              ) : null}
            </div>
          ) : null}

          {(profile?.location || profile?.phone || profile?.website) ? (
            <dl className="eg-hero-meta">
              {profile.location ? (
                <div>
                  <dt>Based in</dt>
                  <dd>{profile.location}</dd>
                </div>
              ) : null}
              {profile.phone ? (
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={`tel:${String(profile.phone).replace(/\s+/g, "")}`}>{profile.phone}</a>
                  </dd>
                </div>
              ) : null}
              {profile.website ? (
                <div>
                  <dt>Website</dt>
                  <dd>
                    <a href={profile.website} target="_blank" rel="noopener noreferrer">
                      {String(profile.website).replace(/^https?:\/\//, "")}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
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
                    {getTemplateIcon(key, { size: 18 })}
                  </a>
                ) : null
              )}
            </div>
          ) : null}
        </div>

        {(profile?.avatar || displayName) ? (
          <figure className="eg-hero-figure">
            <div className="eg-hero-photo">
              {profile?.avatar ? (
                <Image
                  src={profile.avatar}
                  alt={displayName || "Profile photo"}
                  fill
                  className="eg-avatar"
                  unoptimized
                />
              ) : (
                <div className="eg-avatar-fallback">{initials(displayName || "P")}</div>
              )}
            </div>
            <span className="eg-photo-frame" aria-hidden="true" />
          </figure>
        ) : null}
      </div>
    </section>
  );

  const aboutSection = hasAbout ? (
    <section className="eg-section" id="about" data-section="about" key="about">
      <SectionHead eyebrow="About" title={heading("about", "The story so far")} />
      <div className="eg-about-grid">
        <div className="eg-about-content">
          {about?.summary ? <p className="eg-lede">{about.summary}</p> : null}
          {about?.description ? <p className="eg-soft">{about.description}</p> : null}

          {aboutHighlights.length ? (
            <ul className="eg-highlight-list">
              {aboutHighlights.map((highlight: any, index: number) => {
                const text = normalizeTextItem(highlight);
                if (!text.trim()) return null;
                const icon =
                  typeof highlight === "object" && highlight?.icon
                    ? highlight.icon
                    : resolveIconFromLabelSync(text);
                return (
                  <li key={`${text}-${index}`} className="eg-highlight">
                    {icon ? (
                      <IconifyIcon icon={icon} size={15} className="eg-highlight-icon" />
                    ) : (
                      <span className="eg-highlight-dot" aria-hidden="true" />
                    )}
                    <span>{text}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {languageItems.length ? (
            <div className="eg-languages">
              <h3 className="eg-minor-head">Languages</h3>
              <ul>
                {languageItems.map((lang: any, index: number) => (
                  <li key={`${lang.name}-${index}`}>
                    <span className="eg-language-name">{lang.name}</span>
                    {lang.level ? <span className="eg-language-level">{lang.level}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <aside className="eg-about-aside">
          {about?.aboutImage ? (
            <div className="eg-about-photo">
              <Image
                src={about.aboutImage}
                alt={displayName ? `${displayName} portrait` : "About"}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ) : null}
          {aboutStats.length ? (
            <dl className="eg-stats">
              {aboutStats.map((item) => (
                <div key={item.label} className="eg-stat">
                  <dt className="eg-stat-num">{item.value}</dt>
                  <dd className="eg-stat-label">{item.label}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </aside>
      </div>
    </section>
  ) : null;

  const skillsSection = skillItems.length ? (
    <section className="eg-section" id="skills" data-section="skills" key="skills">
      <SectionHead eyebrow="Craft" title={heading("skills", "Skills & tools")} />
      <div className="eg-skill-groups">
        {Object.entries(skillsByCategory).map(([category, categorySkills]) => (
          <div key={category} className="eg-skill-group">
            <h3 className="eg-minor-head">{category}</h3>
            <ul className="eg-skill-list">
              {categorySkills.map((skill, index) => (
                <li key={`${category}-${skill.name}-${index}`} className="eg-skill">
                  <IconifyIcon
                    icon={skill.icon}
                    label={skill.name}
                    size={16}
                    className="eg-skill-icon"
                    fallback={<span aria-hidden="true" className="eg-skill-dot" />}
                  />
                  <span className="eg-skill-name">{skill.name}</span>
                  {skill.level ? <span className="eg-skill-level">{skill.level}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  ) : null;

  const projectsSection = projectItems.length ? (
    <section className="eg-section" id="projects" data-section="projects" key="projects">
      <SectionHead
        eyebrow="Work"
        title={heading("projects", "Selected work")}
        description="A considered selection of projects, shipped end to end."
      />
      <div className="eg-projects">
        {projectItems.map((project, index) => {
          const projectTitle = project?.title || "";
          const gallery = Array.isArray(project?.images) ? project.images.filter(Boolean) : [];
          const projectImage = project?.thumbnail || project?.image || gallery[0] || "";
          const liveUrl =
            project?.liveUrl || project?.externalUrl || project?.link || project?.url || "";
          const technologies = Array.isArray(project?.technologies)
            ? project.technologies.filter(Boolean)
            : [];
          const tags = Array.isArray(project?.tags) ? project.tags.filter(Boolean) : [];
          const fallbackIcon = resolveIconFromLabelSync(projectTitle);
          const embedUrl =
            project?.mediaType === "video" ? toEmbedUrl(project?.videoUrl) : "";
          const range = buildRange(project?.startDate, project?.endDate);
          const caseStudy = String(project?.caseStudy || "").trim();

          return (
            <article key={`${projectTitle || "project"}-${index}`} className="eg-project">
              <span className="eg-project-num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="eg-project-media">
                {embedUrl ? (
                  <div className="eg-project-video">
                    <iframe
                      src={embedUrl}
                      title={projectTitle || "Project video"}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : projectImage ? (
                  <div className="eg-project-frame">
                    <Image src={projectImage} alt={projectTitle || "Project"} fill unoptimized />
                  </div>
                ) : fallbackIcon ? (
                  <div className="eg-project-frame eg-project-icon">
                    <IconifyIcon icon={fallbackIcon} size={48} />
                  </div>
                ) : (
                  <div className="eg-project-frame eg-project-placeholder" />
                )}

                {gallery.length > 1 ? (
                  <div className="eg-gallery">
                    {gallery.slice(1, 5).map((img: string, galleryIndex: number) => (
                      <div key={`${img}-${galleryIndex}`} className="eg-gallery-thumb">
                        <Image src={img} alt="" fill unoptimized className="object-cover" />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="eg-project-body">
                {(project?.featured || project?.category || range) ? (
                  <p className="eg-project-meta">
                    {project?.featured ? <span className="eg-featured">Featured</span> : null}
                    {project?.category ? <span>{project.category}</span> : null}
                    {range ? <span>{range}</span> : null}
                  </p>
                ) : null}

                {projectTitle ? <h3 className="eg-project-title">{projectTitle}</h3> : null}

                {(project?.role || project?.client) ? (
                  <p className="eg-project-role">
                    {[project.role, project.client ? `for ${project.client}` : ""]
                      .filter(Boolean)
                      .join(" ")}
                  </p>
                ) : null}

                {project?.description ? <p className="eg-soft">{project.description}</p> : null}

                {caseStudy ? (
                  isUrl(caseStudy) ? (
                    <a
                      href={caseStudy}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="eg-link"
                    >
                      Read the case study
                    </a>
                  ) : (
                    <blockquote className="eg-case-study">{caseStudy}</blockquote>
                  )
                ) : null}

                {project?.mediaType === "video" && project?.videoUrl && !embedUrl ? (
                  <a
                    href={project.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="eg-link"
                  >
                    Watch the video
                  </a>
                ) : null}

                {(technologies.length || tags.length) ? (
                  <ul className="eg-tags">
                    {technologies.map((technology: any, techIndex: number) => {
                      const technologyName = normalizeTextItem(technology);
                      if (!technologyName) return null;
                      const technologyIcon =
                        typeof technology === "object" && technology?.icon
                          ? technology.icon
                          : resolveIconFromLabelSync(technologyName);
                      return (
                        <li key={`${technologyName}-${techIndex}`} className="eg-tag">
                          {technologyIcon ? (
                            <IconifyIcon icon={technologyIcon} size={13} className="eg-tag-icon" />
                          ) : null}
                          {technologyName}
                        </li>
                      );
                    })}
                    {tags.map((tag: string, tagIndex: number) => (
                      <li key={`tag-${tag}-${tagIndex}`} className="eg-tag eg-tag-plain">
                        {tag}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {(liveUrl || project?.githubUrl) ? (
                  <div className="eg-project-links">
                    {liveUrl ? (
                      <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="eg-link">
                        Visit live
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                    {project?.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="eg-link"
                      >
                        Source
                        <span aria-hidden="true">↗</span>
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
  ) : null;

  const publicationsSection = publicationItems.length ? (
    <section className="eg-section" id="publications" data-section="publications" key="publications">
      <SectionHead
        eyebrow="Writing"
        title={heading("publications", "Publications")}
        description="Articles, papers, and published work."
      />
      <div className="eg-card-grid">
        {publicationItems.map((pub, index) => (
          <article key={`${pub?.title}-${index}`} className="eg-card">
            {pub?.thumbnail ? (
              <div className="eg-card-thumb">
                <Image src={pub.thumbnail} alt="" fill unoptimized className="object-cover" />
              </div>
            ) : null}
            <div className="eg-card-body">
              {pub?.date ? <span className="eg-meta-line">{formatDate(pub.date)}</span> : null}
              {pub?.title ? <h3>{pub.title}</h3> : null}
              {(pub?.publisher || pub?.author) ? (
                <p className="eg-meta-line">
                  {[pub.publisher, pub.author ? `by ${pub.author}` : ""]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              ) : null}
              {pub?.description ? <p className="eg-soft eg-soft-sm">{pub.description}</p> : null}
              {pub?.url ? (
                <a href={pub.url} target="_blank" rel="noopener noreferrer" className="eg-link">
                  Read <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  ) : null;

  const servicesSection = serviceItems.length ? (
    <section className="eg-section" id="services" data-section="services" key="services">
      <SectionHead
        eyebrow="Offerings"
        title={heading("services", "Services")}
        description="How we can work together."
      />
      <div className="eg-card-grid">
        {serviceItems.map((service, index) => {
          const serviceIcon = service?.icon || resolveIconFromLabelSync(service?.title || "");
          return (
            <article key={`${service?.title}-${index}`} className="eg-card eg-service">
              <div className="eg-card-body">
                {serviceIcon ? (
                  <span className="eg-service-icon">
                    <IconifyIcon icon={serviceIcon} size={20} />
                  </span>
                ) : null}
                {service?.title ? <h3>{service.title}</h3> : null}
                {service?.description ? (
                  <p className="eg-soft eg-soft-sm">{service.description}</p>
                ) : null}
                {(service?.price || service?.priceUnit || service?.timeline) ? (
                  <dl className="eg-service-terms">
                    {(service?.price || service?.priceUnit) ? (
                      <div>
                        <dt>Investment</dt>
                        <dd>
                          {service.price}
                          {service.priceUnit ? ` / ${service.priceUnit}` : ""}
                        </dd>
                      </div>
                    ) : null}
                    {service?.timeline ? (
                      <div>
                        <dt>Timeline</dt>
                        <dd>{service.timeline}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}
                {service?.ctaUrl ? (
                  <a
                    href={service.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="eg-link"
                  >
                    Enquire <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  ) : null;

  const experienceSection = experienceItems.length ? (
    <section className="eg-section" id="experience" data-section="experience" key="experience">
      <SectionHead eyebrow="Career" title={heading("experience", "Experience")} />
      <ol className="eg-timeline">
        {experienceItems.map((job, index) => {
          const jobRole = job?.role || job?.title || "";
          const achievements = Array.isArray(job?.achievements)
            ? job.achievements.filter(Boolean)
            : [];
          const range =
            job?.period ||
            buildRange(job?.startDate, job?.endDate, Boolean(job?.currentlyWorking));

          return (
            <li key={`${jobRole || job?.company}-${index}`} className="eg-timeline-item">
              <span className="eg-timeline-dot" aria-hidden="true" />
              <div className="eg-timeline-body">
                <div className="eg-timeline-head">
                  <OrgLogo
                    logo={job?.logo}
                    label={job?.company}
                    size={44}
                    className="eg-org-logo"
                    fallbackClassName="eg-org-logo eg-org-logo-fallback"
                  />
                  <div>
                    {range ? <span className="eg-meta-line">{range}</span> : null}
                    {jobRole ? <h3>{jobRole}</h3> : null}
                    {(job?.company || job?.location || job?.type) ? (
                      <p className="eg-org-line">
                        {[job.company, job.location, job.type].filter(Boolean).join(" · ")}
                      </p>
                    ) : null}
                  </div>
                </div>
                {job?.description ? (
                  <p className="eg-soft eg-soft-sm">{job.description}</p>
                ) : null}
                {achievements.length ? (
                  <ul className="eg-achievements">
                    {achievements.map((item: any, achievementIndex: number) => {
                      const text = normalizeTextItem(item);
                      if (!text) return null;
                      return <li key={`${text}-${achievementIndex}`}>{text}</li>;
                    })}
                  </ul>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  ) : null;

  const educationSection = educationItems.length ? (
    <section className="eg-section" id="education" data-section="education" key="education">
      <SectionHead eyebrow="Learning" title={heading("education", "Education")} />
      <div className="eg-edu-list">
        {educationItems.map((entry, index) => {
          const institution = entry?.institution || entry?.school || "";
          const description = entry?.description || entry?.details || "";
          const range = entry?.period || buildRange(entry?.startDate, entry?.endDate);

          return (
            <article key={`${institution || entry?.degree}-${index}`} className="eg-edu-item">
              <OrgLogo
                logo={entry?.logo}
                label={institution}
                size={44}
                className="eg-org-logo"
                fallbackClassName="eg-org-logo eg-org-logo-fallback"
              />
              <div className="eg-edu-body">
                {range ? <span className="eg-meta-line">{range}</span> : null}
                {(entry?.degree || entry?.field) ? (
                  <h3>
                    {entry.degree}
                    {entry.field ? ` in ${entry.field}` : ""}
                  </h3>
                ) : null}
                {institution ? <p className="eg-org-line">{institution}</p> : null}
                {(entry?.location || entry?.grade) ? (
                  <p className="eg-meta-line">
                    {[entry.location, entry.grade ? `Grade ${entry.grade}` : ""]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ) : null}
                {description ? <p className="eg-soft eg-soft-sm">{description}</p> : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  ) : null;

  const credentialsSection = certificationItems.length || achievementItems.length ? (
    <section className="eg-section" id="credentials" data-section="credentials" key="credentials">
      <SectionHead
        eyebrow="Recognition"
        title={heading("credentials", "Certifications & achievements")}
      />
      <div className="eg-card-grid">
        {certificationItems.map((cert, index) => (
          <article key={`${cert?.title}-${index}`} className="eg-card eg-credential">
            <div className="eg-card-body">
              <OrgLogo
                logo={cert?.logo}
                label={cert?.issuer || cert?.title}
                size={40}
                className="eg-org-logo"
                fallbackClassName="eg-org-logo eg-org-logo-fallback"
              />
              {cert?.title ? <h3>{cert.title}</h3> : null}
              {cert?.issuer ? <p className="eg-org-line">{cert.issuer}</p> : null}
              {(cert?.issueDate || cert?.expiryDate) ? (
                <p className="eg-meta-line">
                  {[
                    cert?.issueDate ? `Issued ${formatDate(cert.issueDate)}` : "",
                    cert?.expiryDate ? `Expires ${formatDate(cert.expiryDate)}` : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              ) : null}
              {cert?.credentialUrl ? (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eg-link"
                >
                  Verify <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          </article>
        ))}
        {achievementItems.map((item, index) => (
          <article key={`${item?.title}-${index}`} className="eg-card eg-credential">
            <div className="eg-card-body">
              <span className="eg-award-icon" aria-hidden="true">
                {getTemplateIcon("award", { size: 20 })}
              </span>
              {item?.title ? <h3>{item.title}</h3> : null}
              {item?.organization ? <p className="eg-org-line">{item.organization}</p> : null}
              {item?.date ? <p className="eg-meta-line">{formatDate(item.date)}</p> : null}
              {item?.description ? (
                <p className="eg-soft eg-soft-sm">{item.description}</p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  ) : null;

  const testimonialsSection = testimonialItems.length ? (
    <section className="eg-section" id="testimonials" data-section="testimonials" key="testimonials">
      <SectionHead eyebrow="Voices" title={heading("testimonials", "Kind words")} />
      <div className="eg-testimonials">
        {testimonialItems.map((item, index) => (
          <figure key={`${item?.name || "testimonial"}-${index}`} className="eg-testimonial">
            <Rating value={item?.rating} />
            {item?.message ? (
              <blockquote className="eg-quote">{item.message}</blockquote>
            ) : null}
            <figcaption className="eg-testimonial-author">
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
                <span className="eg-testimonial-avatar eg-testimonial-avatar-fallback">
                  {initials(item?.name || "T")}
                </span>
              )}
              <span>
                {item?.name ? <span className="eg-testimonial-name">{item.name}</span> : null}
                {(item?.role || item?.company) ? (
                  <span className="eg-testimonial-role">
                    {[item?.role, item?.company].filter(Boolean).join(", ")}
                  </span>
                ) : null}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  ) : null;

  const contactSection = hasContact ? (
    <section className="eg-section" id="contact" data-section="contact" key="contact">
      <SectionHead eyebrow="Connect" title={heading("contact", "Say hello")} />
      <div className="eg-contact-grid">
        <div className="eg-contact-links">
          {profile?.email ? (
            <a href={`mailto:${profile.email}`} className="eg-contact-item">
              {getTemplateIcon("email", { size: 18 })}
              <span>{profile.email}</span>
            </a>
          ) : null}
          {profile?.phone ? (
            <a
              href={`tel:${String(profile.phone).replace(/\s+/g, "")}`}
              className="eg-contact-item"
            >
              <PhoneIcon size={18} />
              <span>{profile.phone}</span>
            </a>
          ) : null}
          {profile?.website ? (
            <a
              href={profile.website}
              target="_blank"
              rel="noopener noreferrer"
              className="eg-contact-item"
            >
              {getTemplateIcon("website", { size: 18 })}
              <span>{String(profile.website).replace(/^https?:\/\//, "")}</span>
            </a>
          ) : null}
          {SOCIAL_ORDER.map((key) =>
            socialLinks[key] ? (
              <a
                key={key}
                href={socialLinks[key]}
                target="_blank"
                rel="noopener noreferrer"
                className="eg-contact-item"
              >
                {getTemplateIcon(key, { size: 18 })}
                <span className="eg-capitalize">{key}</span>
              </a>
            ) : null
          )}
          {customLinks.map((link: any, index: number) => (
            <a
              key={`${link.url}-${index}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="eg-contact-item"
            >
              <CustomLinkIcon label={link?.label} url={link?.url} icon={link?.icon} size={18} />
              <span>{link?.label || link?.url}</span>
            </a>
          ))}
        </div>

        {contactFormEnabled ? (
          <div className="eg-contact-form">
            <ContactFormRenderer portfolioId={portfolioId} contactForm={contactForm} />
          </div>
        ) : null}
      </div>
    </section>
  ) : null;

  const sectionMap: Record<string, React.ReactNode> = {
    hero: heroSection,
    about: aboutSection,
    skills: skillsSection,
    projects: projectsSection,
    publications: publicationsSection,
    services: servicesSection,
    experience: experienceSection,
    education: educationSection,
    credentials: credentialsSection,
    testimonials: testimonialsSection,
    contact: contactSection,
  };

  // Honours the editor's drag-to-reorder list; falls back to the canonical order.
  const orderedIds = getOrderedLiveSections(sectionVisibility, sectionOrder);
  const heroVisible = isSectionVisible(sectionVisibility, "hero");
  const bodyIds = orderedIds.filter((id) => id !== "hero");

  return (
    <div className={`eg-root${isDarkMode ? " eg-dark" : ""}${previewClass}`}>
      <script dangerouslySetInnerHTML={{ __html: noFlashScript }} />
      <style>{ELEGANCE_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: customVars }} />

      <EleganceNavigation
        navLinks={navLinks}
        logoName={logoName}
        logoUrl={portfolioLogo}
        navbar={resolvedNavbar}
        defaultDark={isDarkMode}
      />

      {heroVisible ? sectionMap.hero : null}

      <main className="eg-main">{bodyIds.map((id) => sectionMap[id] ?? null)}</main>

      <footer className="eg-footer">
        <div className="eg-shell">
          <div className="eg-footer-cta">
            {profile?.availability ? <p className="eg-eyebrow">{profile.availability}</p> : null}
            <h2>Let&rsquo;s make something worth keeping.</h2>
            {profile?.email ? (
              <a href={`mailto:${profile.email}`} className="eg-footer-mail">
                {profile.email}
              </a>
            ) : null}
          </div>
          <div className="eg-footer-bottom">
            <p>
              © {year} {displayName || "Portfolio"}
            </p>
            {hasSocial ? (
              <div className="eg-footer-socials">
                {SOCIAL_ORDER.map((key) =>
                  socialLinks[key] ? (
                    <a
                      key={key}
                      href={socialLinks[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={key}
                    >
                      {getTemplateIcon(key, { size: 16 })}
                    </a>
                  ) : null
                )}
              </div>
            ) : null}
            <a href="#hero" className="eg-footer-top">
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

const ELEGANCE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap');

  /* ── Tokens ──────────────────────────────────────────────────────
     Every surface below is a mix of --eg-bg and --eg-ink, so swapping
     those two per theme repaints the whole template correctly.        */
  .eg-root,
  .eg-root[data-theme="light"] {
    --eg-bg: var(--eg-bg-light);
    --eg-ink: var(--eg-ink-light);
    --eg-ink-soft: var(--eg-ink-soft-light);
    --eg-shadow: 0 24px 60px -32px color-mix(in oklab, var(--eg-ink) 45%, transparent);
  }
  .eg-root.eg-dark:not([data-theme]),
  .eg-root[data-theme="dark"] {
    --eg-bg: var(--eg-bg-dark);
    --eg-ink: var(--eg-ink-dark);
    --eg-ink-soft: var(--eg-ink-soft-dark);
    --eg-shadow: 0 24px 60px -32px rgba(0, 0, 0, 0.8);
  }
  @media (prefers-color-scheme: dark) {
    .eg-root:not([data-theme]) {
      --eg-bg: var(--eg-bg-dark);
      --eg-ink: var(--eg-ink-dark);
      --eg-ink-soft: var(--eg-ink-soft-dark);
      --eg-shadow: 0 24px 60px -32px rgba(0, 0, 0, 0.8);
    }
  }

  .eg-root {
    --eg-surface: color-mix(in oklab, var(--eg-bg) 96%, var(--eg-ink));
    --eg-surface-2: color-mix(in oklab, var(--eg-bg) 92%, var(--eg-ink));
    --eg-line: color-mix(in oklab, var(--eg-ink) 14%, transparent);
    --eg-line-soft: color-mix(in oklab, var(--eg-ink) 8%, transparent);
    --eg-line-strong: color-mix(in oklab, var(--eg-ink) 28%, transparent);
    --eg-tint: color-mix(in oklab, var(--eg-accent) 10%, transparent);
    --eg-on-accent: #fffdf9;
    --eg-inverse-bg: color-mix(in oklab, var(--eg-ink) 95%, var(--eg-accent));
    --eg-inverse-ink: color-mix(in oklab, var(--eg-bg) 92%, var(--eg-accent));

    background-color: var(--eg-bg);
    color: var(--eg-ink);
    font-family: var(--eg-font-body);
    font-size: var(--eg-base-size);
    line-height: var(--eg-leading);
    letter-spacing: var(--eg-tracking);
    min-height: 100vh;
    overflow-x: hidden;
    position: relative;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
    transition: background-color 0.4s ease, color 0.4s ease;
  }
  .eg-root *,
  .eg-root *::before,
  .eg-root *::after { box-sizing: border-box; }
  .eg-root h1,
  .eg-root h2,
  .eg-root h3 {
    font-family: var(--eg-font-heading);
    font-weight: 400;
    line-height: 1.08;
    letter-spacing: -0.015em;
    margin: 0;
  }
  .eg-root p { margin: 0; }
  .eg-root ul, .eg-root ol, .eg-root dl { margin: 0; padding: 0; list-style: none; }
  .eg-root a { color: inherit; text-decoration: none; }
  .eg-root img { max-width: 100%; }
  .eg-root ::selection { background: var(--eg-accent); color: var(--eg-on-accent); }
  .eg-root :focus-visible { outline: 2px solid var(--eg-accent); outline-offset: 3px; }

  .eg-shell { width: min(1160px, 88vw); margin: 0 auto; }
  .eg-main { width: min(1160px, 88vw); margin: 0 auto; }
  .eg-soft { color: var(--eg-ink-soft); line-height: 1.75; font-size: 1.0625rem; }
  .eg-soft-sm { font-size: 0.97rem; line-height: 1.7; }
  .eg-capitalize { text-transform: capitalize; }
  .eg-rule { display: block; width: 64px; height: 1px; background: var(--eg-line-strong); margin: 2rem 0; }

  .eg-link {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.82rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--eg-accent);
    border-bottom: 1px solid color-mix(in oklab, var(--eg-accent) 35%, transparent);
    padding-bottom: 2px;
    width: fit-content;
    transition: border-color 0.25s ease, color 0.25s ease;
  }
  .eg-link:hover { border-color: var(--eg-accent); color: var(--eg-accent-2); }

  .eg-minor-head {
    font-family: var(--eg-font-body);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--eg-ink-soft);
    margin: 0 0 1rem;
  }
  .eg-meta-line {
    display: block;
    font-size: 0.75rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--eg-ink-soft);
    margin-bottom: 0.45rem;
  }
  .eg-org-line { font-size: 0.95rem; color: var(--eg-ink); font-weight: 500; margin-top: 0.3rem; }

  /* ── Navigation ─────────────────────────────────────────────── */
  .eg-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    background: transparent;
    border-bottom: 1px solid transparent;
    transition: background 0.35s ease, border-color 0.35s ease;
  }
  .eg-nav.scrolled {
    background: color-mix(in srgb, var(--eg-bg) 85%, transparent);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--eg-line);
  }
  .eg-nav-container {
    width: min(1160px, 88vw);
    height: 84px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2rem;
    transition: height 0.35s ease;
  }
  .eg-nav.scrolled .eg-nav-container { height: 68px; }
  .eg-nav-logo {
    font-family: var(--eg-font-heading);
    font-weight: 500;
    font-size: 1.45rem;
    letter-spacing: 0.01em;
    color: var(--eg-ink);
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
  }
  .eg-nav-logo-image { width: 34px; height: 34px; object-fit: contain; border-radius: var(--eg-radius); }
  .eg-nav-links { display: flex; gap: 2.25rem; }
  .eg-nav-link {
    position: relative;
    font-size: 0.78rem;
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--eg-ink-soft);
    padding-bottom: 3px;
    transition: color 0.25s ease;
  }
  .eg-nav-link::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: 0;
    height: 1px;
    width: 0;
    background: var(--eg-accent);
    transition: width 0.3s ease;
  }
  .eg-nav-link:hover { color: var(--eg-ink); }
  .eg-nav-link:hover::after,
  .eg-nav-link.active::after { width: 100%; }
  .eg-nav-link.active { color: var(--eg-accent); }
  .eg-nav-actions { display: flex; align-items: center; gap: 1rem; }
  .eg-nav-cta {
    border: 1px solid var(--eg-line-strong);
    border-radius: var(--eg-radius);
    padding: 0.7rem 1.35rem;
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--eg-ink);
    transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease;
  }
  .eg-nav-cta:hover { background: var(--eg-ink); color: var(--eg-bg); border-color: var(--eg-ink); }

  .eg-theme-toggle {
    width: 38px;
    height: 38px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--eg-line);
    border-radius: 999px;
    background: transparent;
    color: var(--eg-ink-soft);
    cursor: pointer;
    padding: 0;
    transition: color 0.25s ease, border-color 0.25s ease, transform 0.25s ease;
  }
  .eg-theme-toggle:hover { color: var(--eg-accent); border-color: var(--eg-accent); transform: rotate(-12deg); }
  .eg-theme-toggle svg { width: 17px; height: 17px; }
  /* Show the icon for the theme the click switches TO. */
  .eg-icon-sun { display: none; }
  .eg-root.eg-dark:not([data-theme]) .eg-icon-moon,
  .eg-root[data-theme="dark"] .eg-icon-moon { display: none; }
  .eg-root.eg-dark:not([data-theme]) .eg-icon-sun,
  .eg-root[data-theme="dark"] .eg-icon-sun { display: block; }
  @media (prefers-color-scheme: dark) {
    .eg-root:not([data-theme]) .eg-icon-moon { display: none; }
    .eg-root:not([data-theme]) .eg-icon-sun { display: block; }
  }

  .eg-nav-mobile-toggle {
    display: none;
    width: 38px;
    height: 38px;
    border: 1px solid var(--eg-line);
    border-radius: 999px;
    background: transparent;
    cursor: pointer;
    position: relative;
    z-index: 110;
  }
  .eg-nav-mobile-toggle span {
    position: absolute;
    left: 11px;
    width: 14px;
    height: 1px;
    background: var(--eg-ink);
    transition: 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-nav-mobile-toggle span:nth-child(1) { top: 14px; }
  .eg-nav-mobile-toggle span:nth-child(2) { top: 18px; }
  .eg-nav-mobile-toggle span:nth-child(3) { top: 22px; }
  .eg-nav-mobile-toggle.open span:nth-child(1) { transform: translateY(4px) rotate(45deg); }
  .eg-nav-mobile-toggle.open span:nth-child(2) { opacity: 0; }
  .eg-nav-mobile-toggle.open span:nth-child(3) { transform: translateY(-4px) rotate(-45deg); }

  .eg-nav-mobile-panel {
    position: fixed;
    inset: 0;
    background: var(--eg-bg);
    z-index: 105;
    padding: 110px 8vw 3rem;
    display: flex;
    flex-direction: column;
    animation: eg-fade-in 0.35s ease;
  }
  @keyframes eg-fade-in { from { opacity: 0; } to { opacity: 1; } }
  .eg-nav-mobile-links { display: flex; flex-direction: column; gap: 0; }
  .eg-nav-mobile-link {
    font-family: var(--eg-font-heading);
    font-size: 2rem;
    font-weight: 400;
    color: var(--eg-ink);
    padding: 1rem 0;
    border-bottom: 1px solid var(--eg-line-soft);
    transition: color 0.25s ease, padding-left 0.25s ease;
  }
  .eg-nav-mobile-link:hover,
  .eg-nav-mobile-link.active { color: var(--eg-accent); padding-left: 0.6rem; }
  .eg-nav-mobile-cta {
    margin-top: 2rem;
    border: 1px solid var(--eg-line-strong);
    border-radius: var(--eg-radius);
    padding: 1rem;
    text-align: center;
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  /* ── Hero ───────────────────────────────────────────────────── */
  .eg-hero { padding: 7rem 0 6rem; }
  .eg-hero-inner {
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 5rem;
    align-items: center;
  }
  .eg-availability {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--eg-accent);
    margin-bottom: 1.75rem;
  }
  .eg-pulse {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: var(--eg-accent);
    box-shadow: 0 0 0 0 color-mix(in oklab, var(--eg-accent) 60%, transparent);
    animation: eg-pulse 2.4s infinite;
  }
  @keyframes eg-pulse {
    70% { box-shadow: 0 0 0 9px transparent; }
    100% { box-shadow: 0 0 0 0 transparent; }
  }
  .eg-hero-name {
    font-size: clamp(3.25rem, 8vw, 6.25rem);
    letter-spacing: -0.03em;
    margin-bottom: 0.75rem;
  }
  .eg-hero-headline {
    font-family: var(--eg-font-heading);
    font-style: italic;
    font-size: clamp(1.3rem, 2.6vw, 1.85rem);
    color: var(--eg-accent);
    line-height: 1.35;
  }
  .eg-hero-intro {
    font-size: 1.075rem;
    line-height: 1.8;
    color: var(--eg-ink-soft);
    max-width: 46ch;
  }
  .eg-cta-row { display: flex; gap: 1.25rem; align-items: center; flex-wrap: wrap; margin-top: 2.5rem; }
  .eg-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.74rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    border-radius: var(--eg-radius);
    padding: 1rem 1.85rem;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-btn-solid, .eg-root a.eg-btn-solid {
    background: var(--eg-ink);
    color: var(--eg-bg);
    border: 1px solid var(--eg-ink);
  }
  .eg-btn-solid:hover, .eg-root a.eg-btn-solid:hover {
    background: var(--eg-accent);
    border-color: var(--eg-accent);
    color: var(--eg-on-accent);
  }
  .eg-btn-ghost { border: 1px solid var(--eg-line-strong); color: var(--eg-ink); }
  .eg-btn-ghost:hover { border-color: var(--eg-accent); color: var(--eg-accent); }

  .eg-root .eg-hero-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 2.5rem;
    margin-top: 3rem;
    padding-top: 2rem;
    border-top: 1px solid var(--eg-line-soft);
  }
  .eg-hero-meta dt {
    font-size: 0.68rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--eg-ink-soft);
    margin-bottom: 0.4rem;
  }
  .eg-hero-meta dd { margin: 0; font-size: 0.95rem; color: var(--eg-ink); }
  .eg-hero-meta dd a { border-bottom: 1px solid var(--eg-line); transition: border-color 0.2s; }
  .eg-hero-meta dd a:hover { border-color: var(--eg-accent); color: var(--eg-accent); }

  .eg-socials { display: flex; gap: 0.6rem; flex-wrap: wrap; margin-top: 2rem; }
  .eg-social-link {
    width: 40px;
    height: 40px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    border: 1px solid var(--eg-line);
    color: var(--eg-ink-soft);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .eg-social-link:hover {
    border-color: var(--eg-accent);
    color: var(--eg-accent);
    transform: translateY(-3px);
  }

  .eg-hero-figure { position: relative; margin: 0; }
  .eg-hero-photo {
    position: relative;
    aspect-ratio: 4 / 5;
    border-radius: var(--eg-radius);
    overflow: hidden;
    z-index: 2;
    background: var(--eg-surface-2);
    box-shadow: var(--eg-shadow);
  }
  .eg-avatar { object-fit: cover; }
  .eg-avatar-fallback {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--eg-font-heading);
    font-size: 4.5rem;
    color: var(--eg-ink-soft);
    background: var(--eg-surface-2);
  }
  .eg-photo-frame {
    position: absolute;
    inset: 1.5rem -1.5rem -1.5rem 1.5rem;
    border: 1px solid var(--eg-accent);
    border-radius: var(--eg-radius);
    opacity: 0.35;
    z-index: 1;
  }

  /* ── Section chrome ─────────────────────────────────────────── */
  .eg-main { counter-reset: eg-sec; }
  .eg-section { padding: 6.5rem 0; border-top: 1px solid var(--eg-line-soft); }
  .eg-section-head { margin-bottom: 4rem; max-width: 62ch; }
  .eg-section-marker { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.25rem; }
  .eg-section-index {
    font-family: var(--eg-font-heading);
    font-size: 0.9rem;
    color: var(--eg-accent);
    letter-spacing: 0.1em;
  }
  /* Counts only the sections that actually render, in their actual order. */
  .eg-section-index::before {
    counter-increment: eg-sec;
    content: counter(eg-sec, decimal-leading-zero);
  }
  .eg-eyebrow {
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--eg-ink-soft);
  }
  .eg-section-marker .eg-eyebrow::before {
    content: "";
    display: inline-block;
    width: 28px;
    height: 1px;
    background: var(--eg-line-strong);
    vertical-align: middle;
    margin-right: 0.85rem;
  }
  .eg-title { font-size: clamp(2.25rem, 5vw, 3.5rem); }
  .eg-section-desc { margin-top: 1.25rem; font-size: 1.05rem; color: var(--eg-ink-soft); line-height: 1.75; }

  /* ── About ──────────────────────────────────────────────────── */
  .eg-about-grid { display: grid; grid-template-columns: 1.35fr 0.65fr; gap: 4.5rem; align-items: start; }
  .eg-about-content { display: grid; gap: 1.75rem; }
  .eg-lede {
    font-family: var(--eg-font-heading);
    font-size: clamp(1.5rem, 3vw, 2rem);
    line-height: 1.35;
    color: var(--eg-ink);
  }
  .eg-about-aside { display: grid; gap: 2rem; }
  .eg-about-photo {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 5;
    border-radius: var(--eg-radius);
    overflow: hidden;
    border: 1px solid var(--eg-line);
  }
  .eg-about-photo img { object-fit: cover; }
  .eg-stats { display: grid; gap: 0; border-top: 1px solid var(--eg-line); }
  .eg-stat { padding: 1.25rem 0; border-bottom: 1px solid var(--eg-line-soft); }
  .eg-stat-num {
    font-family: var(--eg-font-heading);
    font-size: 2.5rem;
    line-height: 1;
    color: var(--eg-accent);
  }
  .eg-stat-label {
    margin: 0.4rem 0 0;
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--eg-ink-soft);
  }
  .eg-highlight-list { display: grid; gap: 0.7rem; }
  .eg-highlight {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    font-size: 0.97rem;
    color: var(--eg-ink);
  }
  .eg-highlight-icon { flex-shrink: 0; color: var(--eg-accent); margin-top: 0.2rem; }
  .eg-highlight-dot {
    flex-shrink: 0;
    width: 5px;
    height: 5px;
    border-radius: 999px;
    background: var(--eg-accent);
    margin-top: 0.6rem;
  }
  .eg-languages ul { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .eg-languages li {
    display: inline-flex;
    align-items: baseline;
    gap: 0.45rem;
    border: 1px solid var(--eg-line);
    border-radius: var(--eg-radius);
    padding: 0.45rem 0.85rem;
  }
  .eg-language-name { font-size: 0.9rem; font-weight: 500; }
  .eg-language-level { font-size: 0.72rem; color: var(--eg-ink-soft); letter-spacing: 0.08em; text-transform: uppercase; }

  /* ── Skills ─────────────────────────────────────────────────── */
  .eg-skill-groups { display: grid; gap: 3rem; }
  .eg-skill-group { display: grid; grid-template-columns: 200px 1fr; gap: 2rem; align-items: start; }
  .eg-skill-group .eg-minor-head { margin: 0.35rem 0 0; }
  .eg-skill-list { display: flex; flex-wrap: wrap; gap: 0.6rem; }
  .eg-skill {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    border: 1px solid var(--eg-line);
    border-radius: var(--eg-radius);
    padding: 0.6rem 1rem;
    background: var(--eg-surface);
    transition: border-color 0.25s ease, transform 0.25s ease;
  }
  .eg-skill:hover { border-color: var(--eg-accent); transform: translateY(-2px); }
  .eg-skill-icon { flex-shrink: 0; color: var(--eg-accent); }
  .eg-skill-dot { width: 5px; height: 5px; border-radius: 999px; background: var(--eg-accent); flex-shrink: 0; }
  .eg-skill-name { font-size: 0.92rem; font-weight: 500; }
  .eg-skill-level {
    font-size: 0.68rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--eg-ink-soft);
    padding-left: 0.55rem;
    border-left: 1px solid var(--eg-line);
  }

  /* ── Projects ───────────────────────────────────────────────── */
  .eg-projects { display: grid; gap: 6rem; }
  .eg-project {
    position: relative;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
    align-items: center;
  }
  .eg-project:nth-child(even) .eg-project-media { order: 2; }
  .eg-project-num {
    position: absolute;
    top: -2.75rem;
    left: 0;
    font-family: var(--eg-font-heading);
    font-size: 0.85rem;
    letter-spacing: 0.2em;
    color: var(--eg-ink-soft);
  }
  .eg-project-media { display: grid; gap: 0.75rem; }
  .eg-project-frame {
    position: relative;
    aspect-ratio: 4 / 3;
    overflow: hidden;
    border-radius: var(--eg-radius);
    border: 1px solid var(--eg-line);
    background: var(--eg-surface-2);
  }
  .eg-project-frame img { object-fit: cover; transition: transform 0.7s cubic-bezier(0.4, 0, 0.2, 1); }
  .eg-project:hover .eg-project-frame img { transform: scale(1.04); }
  .eg-project-icon { display: flex; align-items: center; justify-content: center; color: var(--eg-accent); }
  .eg-project-placeholder { background: var(--eg-surface-2); }
  .eg-project-video {
    position: relative;
    aspect-ratio: 16 / 9;
    border-radius: var(--eg-radius);
    overflow: hidden;
    border: 1px solid var(--eg-line);
    background: var(--eg-surface-2);
  }
  .eg-project-video iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
  .eg-gallery { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .eg-gallery-thumb {
    position: relative;
    width: 68px;
    height: 68px;
    border-radius: var(--eg-radius);
    overflow: hidden;
    border: 1px solid var(--eg-line);
  }
  .eg-project-body { display: grid; gap: 1.1rem; justify-items: start; }
  .eg-project-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.85rem;
    font-size: 0.72rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--eg-ink-soft);
  }
  .eg-featured { color: var(--eg-accent); font-weight: 600; }
  .eg-project-title { font-size: clamp(1.85rem, 3.5vw, 2.6rem); }
  .eg-project-role { font-size: 0.95rem; color: var(--eg-ink-soft); font-style: italic; }
  .eg-case-study {
    margin: 0;
    padding-left: 1.15rem;
    border-left: 2px solid var(--eg-accent);
    font-size: 0.97rem;
    line-height: 1.75;
    color: var(--eg-ink-soft);
    font-style: italic;
  }
  .eg-tags { display: flex; flex-wrap: wrap; gap: 0.45rem; }
  .eg-tag {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.74rem;
    letter-spacing: 0.06em;
    color: var(--eg-ink-soft);
    border: 1px solid var(--eg-line);
    border-radius: var(--eg-radius);
    padding: 0.35rem 0.7rem;
  }
  .eg-tag-plain { background: var(--eg-tint); border-color: transparent; color: var(--eg-accent); }
  .eg-tag-icon { flex-shrink: 0; opacity: 0.85; }
  .eg-project-links { display: flex; gap: 1.5rem; flex-wrap: wrap; margin-top: 0.35rem; }

  /* ── Cards (publications, services, credentials) ────────────── */
  .eg-card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(285px, 1fr)); gap: 1.25rem; }
  .eg-card {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--eg-line);
    border-radius: var(--eg-radius);
    background: var(--eg-surface);
    overflow: hidden;
    transition: border-color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
  }
  .eg-card:hover { border-color: var(--eg-accent); transform: translateY(-3px); box-shadow: var(--eg-shadow); }
  .eg-card-thumb { position: relative; height: 150px; background: var(--eg-surface-2); }
  .eg-card-body { display: grid; gap: 0.6rem; justify-items: start; padding: 1.6rem; }
  .eg-card-body h3 { font-size: 1.35rem; line-height: 1.25; }
  .eg-card-body .eg-meta-line { margin-bottom: 0; }
  .eg-service-icon,
  .eg-award-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 999px;
    color: var(--eg-accent);
    background: var(--eg-tint);
    margin-bottom: 0.3rem;
  }
  .eg-service-terms { display: grid; gap: 0.6rem; width: 100%; margin-top: 0.3rem; }
  .eg-service-terms > div { display: flex; justify-content: space-between; gap: 1rem; border-top: 1px solid var(--eg-line-soft); padding-top: 0.55rem; }
  .eg-service-terms dt { font-size: 0.68rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--eg-ink-soft); }
  .eg-service-terms dd { margin: 0; font-size: 0.9rem; font-weight: 500; color: var(--eg-ink); text-align: right; }

  .eg-org-logo {
    position: relative;
    flex-shrink: 0;
    border-radius: var(--eg-radius);
    overflow: hidden;
    border: 1px solid var(--eg-line);
    background: var(--eg-surface-2);
  }
  .eg-org-logo-fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--eg-font-heading);
    font-size: 1.15rem;
    color: var(--eg-accent);
  }

  /* ── Experience & education ─────────────────────────────────── */
  .eg-timeline { display: grid; gap: 3.25rem; position: relative; padding-left: 2.25rem; }
  .eg-timeline::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0.75rem;
    bottom: 0.75rem;
    width: 1px;
    background: var(--eg-line);
  }
  .eg-timeline-item { position: relative; }
  .eg-timeline-dot {
    position: absolute;
    left: -2.25rem;
    top: 1rem;
    width: 9px;
    height: 9px;
    border-radius: 999px;
    background: var(--eg-bg);
    border: 1px solid var(--eg-accent);
    transform: translateX(-50%);
    transition: background 0.25s ease, transform 0.25s ease;
  }
  .eg-timeline-item:hover .eg-timeline-dot { background: var(--eg-accent); transform: translateX(-50%) scale(1.35); }
  .eg-timeline-body { display: grid; gap: 1rem; }
  .eg-timeline-head { display: flex; align-items: flex-start; gap: 1.15rem; }
  .eg-timeline-head h3 { font-size: 1.6rem; }
  .eg-achievements { display: grid; gap: 0.5rem; }
  .eg-achievements li {
    position: relative;
    padding-left: 1.15rem;
    font-size: 0.95rem;
    line-height: 1.7;
    color: var(--eg-ink-soft);
  }
  .eg-achievements li::before {
    content: "—";
    position: absolute;
    left: 0;
    color: var(--eg-accent);
  }

  .eg-edu-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.25rem; }
  .eg-edu-item {
    display: flex;
    gap: 1.15rem;
    align-items: flex-start;
    padding: 1.75rem;
    border: 1px solid var(--eg-line);
    border-radius: var(--eg-radius);
    background: var(--eg-surface);
    transition: border-color 0.3s ease;
  }
  .eg-edu-item:hover { border-color: var(--eg-accent); }
  .eg-edu-body { min-width: 0; flex: 1; display: grid; gap: 0.4rem; }
  .eg-edu-body h3 { font-size: 1.3rem; }

  /* ── Testimonials ───────────────────────────────────────────── */
  .eg-testimonials { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; }
  .eg-testimonial {
    display: grid;
    gap: 1.25rem;
    align-content: start;
    margin: 0;
    padding: 2rem;
    border: 1px solid var(--eg-line);
    border-radius: var(--eg-radius);
    background: var(--eg-surface);
  }
  .eg-rating { display: flex; gap: 0.15rem; font-size: 0.95rem; color: var(--eg-line-strong); }
  .eg-star-on { color: var(--eg-accent); }
  .eg-quote {
    margin: 0;
    font-family: var(--eg-font-heading);
    font-size: 1.3rem;
    line-height: 1.5;
    color: var(--eg-ink);
  }
  .eg-quote::before { content: "\\201C"; }
  .eg-quote::after { content: "\\201D"; }
  .eg-testimonial-author { display: flex; align-items: center; gap: 0.85rem; }
  .eg-testimonial-avatar {
    width: 44px;
    height: 44px;
    border-radius: 999px;
    object-fit: cover;
    flex-shrink: 0;
  }
  .eg-testimonial-avatar-fallback {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--eg-surface-2);
    color: var(--eg-ink-soft);
    font-family: var(--eg-font-heading);
    font-size: 1rem;
  }
  .eg-testimonial-name { display: block; font-weight: 600; font-size: 0.95rem; }
  .eg-testimonial-role { display: block; font-size: 0.82rem; color: var(--eg-ink-soft); }

  /* ── Contact ────────────────────────────────────────────────── */
  .eg-contact-grid { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: 4rem; align-items: start; }
  .eg-contact-links { display: grid; gap: 0; border-top: 1px solid var(--eg-line); }
  .eg-contact-item {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 1.05rem 0.25rem;
    border-bottom: 1px solid var(--eg-line-soft);
    color: var(--eg-ink);
    font-size: 0.97rem;
    transition: color 0.25s ease, padding-left 0.25s ease;
  }
  .eg-contact-item:hover { color: var(--eg-accent); padding-left: 0.75rem; }
  .eg-contact-form {
    border: 1px solid var(--eg-line);
    border-radius: var(--eg-radius);
    background: var(--eg-surface);
    padding: 2rem;
  }
  /* ContactFormRenderer ships Tailwind slate/violet defaults — retint to taste. */
  .eg-contact-form input,
  .eg-contact-form textarea,
  .eg-contact-form select {
    background: var(--eg-bg) !important;
    border-color: var(--eg-line) !important;
    color: var(--eg-ink) !important;
    border-radius: var(--eg-radius) !important;
  }
  .eg-contact-form label { color: var(--eg-ink) !important; }
  .eg-contact-form button[type="submit"] {
    background: var(--eg-ink) !important;
    color: var(--eg-bg) !important;
    border-radius: var(--eg-radius) !important;
  }

  /* ── Footer ─────────────────────────────────────────────────── */
  .eg-footer {
    margin-top: 4rem;
    padding: 6rem 0 2.5rem;
    background: var(--eg-inverse-bg);
    color: var(--eg-inverse-ink);
  }
  .eg-footer .eg-eyebrow { color: color-mix(in oklab, var(--eg-inverse-ink) 65%, transparent); }
  .eg-footer-cta { text-align: center; margin-bottom: 5rem; display: grid; gap: 1.25rem; justify-items: center; }
  .eg-footer-cta h2 { font-size: clamp(2.25rem, 5.5vw, 4rem); max-width: 18ch; }
  .eg-footer-mail {
    font-family: var(--eg-font-heading);
    font-size: clamp(1.25rem, 3vw, 1.85rem);
    font-style: italic;
    color: var(--eg-accent);
    border-bottom: 1px solid color-mix(in oklab, var(--eg-accent) 40%, transparent);
    padding-bottom: 4px;
    transition: border-color 0.3s ease;
  }
  .eg-footer-mail:hover { border-color: var(--eg-accent); }
  .eg-footer-bottom {
    border-top: 1px solid color-mix(in oklab, var(--eg-inverse-ink) 18%, transparent);
    padding-top: 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1.5rem;
    flex-wrap: wrap;
    font-size: 0.8rem;
    letter-spacing: 0.06em;
    color: color-mix(in oklab, var(--eg-inverse-ink) 70%, transparent);
  }
  .eg-footer-socials { display: flex; gap: 1rem; }
  .eg-footer-socials a:hover,
  .eg-footer-top:hover { color: var(--eg-accent); }
  .eg-footer-top { display: inline-flex; gap: 0.4rem; text-transform: uppercase; letter-spacing: 0.14em; font-size: 0.72rem; }

  /* ── Responsive ─────────────────────────────────────────────── */
  @media (max-width: 1024px) {
    .eg-hero-inner { grid-template-columns: 1fr; gap: 3.5rem; }
    .eg-hero-figure { max-width: 380px; }
    .eg-about-grid { grid-template-columns: 1fr; gap: 3rem; }
    .eg-skill-group { grid-template-columns: 1fr; gap: 1rem; }
    .eg-project,
    .eg-project:nth-child(even) .eg-project-media { grid-template-columns: 1fr; order: 0; gap: 2rem; }
    .eg-contact-grid { grid-template-columns: 1fr; gap: 2.5rem; }
    .eg-testimonials { grid-template-columns: 1fr; }
  }

  @media (max-width: 768px) {
    .eg-nav-links,
    .eg-nav-actions .eg-nav-cta { display: none; }
    .eg-nav-mobile-toggle { display: block; }
    .eg-section { padding: 4.5rem 0; }
    .eg-hero { padding: 4rem 0 3.5rem; }
    .eg-section-head { margin-bottom: 2.5rem; }
    .eg-projects { gap: 4.5rem; }
    .eg-project-num { position: static; display: block; margin-bottom: 0.75rem; }
    .eg-photo-frame { inset: 1rem -1rem -1rem 1rem; }
    .eg-footer-bottom { justify-content: center; text-align: center; }
  }

  /* Preview viewport clamps used by the dashboard iframe */
  .eg-preview-mobile .eg-shell,
  .eg-preview-mobile .eg-main,
  .eg-preview-mobile .eg-nav-container { width: 90vw; }
  .eg-preview-mobile .eg-hero-inner,
  .eg-preview-mobile .eg-about-grid,
  .eg-preview-mobile .eg-project,
  .eg-preview-mobile .eg-contact-grid,
  .eg-preview-mobile .eg-testimonials { grid-template-columns: 1fr; }
  .eg-preview-tablet .eg-testimonials,
  .eg-preview-tablet .eg-hero-inner { grid-template-columns: 1fr; }

  @media (prefers-reduced-motion: reduce) {
    .eg-root *,
    .eg-root *::before,
    .eg-root *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;
