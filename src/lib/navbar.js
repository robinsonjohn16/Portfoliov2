import { isSectionVisible, LIVE_SECTION_IDS, SECTION_VISIBILITY_OPTIONS } from "@/lib/portfolio-sections";

/** Sections users can link to in the navbar */
export const NAVBAR_SECTION_OPTIONS = SECTION_VISIBILITY_OPTIONS.map(({ id, label }) => ({
  id,
  label,
}));

export const NAV_LINK_TYPES = [
  { id: "section", label: "Page section", description: "Scroll to a section on your portfolio" },
  { id: "url", label: "Custom URL", description: "Any external or internal link" },
  { id: "email", label: "Email", description: "Opens the visitor's email app" },
];

export const DEFAULT_NAVBAR = {
  logoText: "",
  logoLinkType: "section",
  logoSectionId: "hero",
  logoHref: "",
  logoOpenInNewTab: false,
  showCta: true,
  ctaLabel: "Get in Touch",
  ctaLinkType: "email",
  ctaSectionId: "contact",
  ctaHref: "",
  ctaOpenInNewTab: false,
  useCustomItems: false,
  items: [],
};

export function newNavbarItem(overrides = {}) {
  return {
    id: `nav-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: "New link",
    linkType: "section",
    sectionId: "about",
    href: "",
    openInNewTab: false,
    visible: true,
    order: 0,
    ...overrides,
  };
}

function portfolioHasContact(socialLinks = {}, profile = {}, contactForm = {}) {
  const customLinks = Array.isArray(socialLinks?.customLinks) ? socialLinks.customLinks : [];
  const hasSocial = Object.entries(socialLinks || {}).some(
    ([key, value]) => key !== "customLinks" && Boolean(value)
  );
  return Boolean(
    hasSocial ||
      customLinks.length ||
      profile?.email ||
      profile?.phone ||
      profile?.website ||
      profile?.location ||
      contactForm?.isEnabled ||
      (Array.isArray(contactForm?.fields) && contactForm.fields.length > 0)
  );
}

function aboutHasContent(about = {}) {
  const highlights = Array.isArray(about?.highlights)
    ? about.highlights.filter((h) =>
        h && (typeof h === "string" ? h.trim() : String(h.text || "").trim())
      )
    : [];
  return Boolean(
    about?.summary ||
      about?.description ||
      about?.aboutImage ||
      highlights.length
  );
}

/** Auto-generated nav links from portfolio content (same rules as live templates). */
export function buildAutoNavLinks(portfolio = {}) {
  const {
    about = {},
    skills = [],
    projects = [],
    publications = [],
    services = [],
    experience = [],
    education = [],
    certifications = [],
    achievements = [],
    testimonials = [],
    socialLinks = {},
    profile = {},
    contactForm = {},
    sectionVisibility = {},
  } = portfolio;

  const showSection = (id) => isSectionVisible(sectionVisibility, id);

  const skillItems = Array.isArray(skills) ? skills.filter((s) => s?.name) : [];
  const projectItems = Array.isArray(projects)
    ? projects.filter((p) => p?.title || p?.description || p?.liveUrl || p?.githubUrl)
    : [];
  const publicationItems = Array.isArray(publications)
    ? publications.filter((p) => p?.title)
    : [];
  const serviceItems = Array.isArray(services) ? services.filter((s) => s?.title) : [];
  const experienceItems = Array.isArray(experience)
    ? experience.filter((e) => e?.role || e?.company || e?.description)
    : [];
  const educationItems = Array.isArray(education)
    ? education.filter((e) => e?.degree || e?.institution || e?.description)
    : [];
  const certificationItems = Array.isArray(certifications)
    ? certifications.filter((c) => c?.title)
    : [];
  const achievementItems = Array.isArray(achievements)
    ? achievements.filter((a) => a?.title)
    : [];
  const testimonialItems = Array.isArray(testimonials)
    ? testimonials.filter((t) => t?.message || t?.name)
    : [];
  const hasContact = portfolioHasContact(socialLinks, profile, contactForm);

  const candidates = [
    showSection("about") && aboutHasContent(about) ? { id: "about", label: "About" } : null,
    showSection("skills") && skillItems.length ? { id: "skills", label: "Skills" } : null,
    showSection("projects") && projectItems.length ? { id: "projects", label: "Projects" } : null,
    showSection("publications") && publicationItems.length
      ? { id: "publications", label: "Publications" }
      : null,
    showSection("services") && serviceItems.length ? { id: "services", label: "Services" } : null,
    showSection("experience") && experienceItems.length
      ? { id: "experience", label: "Experience" }
      : null,
    showSection("education") && educationItems.length
      ? { id: "education", label: "Education" }
      : null,
    showSection("credentials") && (certificationItems.length || achievementItems.length)
      ? { id: "credentials", label: "Credentials" }
      : null,
    showSection("testimonials") && testimonialItems.length
      ? { id: "testimonials", label: "Testimonials" }
      : null,
    showSection("contact") && hasContact ? { id: "contact", label: "Contact" } : null,
  ].filter(Boolean);

  return candidates;
}

export function resolveLinkHref(linkType, { sectionId, href, profile } = {}) {
  if (linkType === "section") {
    const sid = sectionId || "hero";
    return `#${sid}`;
  }
  if (linkType === "email") {
    const raw = (href || profile?.email || "").trim();
    if (!raw) return "";
    return raw.startsWith("mailto:") ? raw : `mailto:${raw}`;
  }
  const url = (href || "").trim();
  if (!url) return "#";
  if (url.startsWith("#") || url.startsWith("/") || url.startsWith("mailto:")) return url;
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url}`;
}

export function resolveNavbar(navbarConfig = {}, portfolio = {}, autoLinks = null) {
  const config = { ...DEFAULT_NAVBAR, ...(navbarConfig || {}) };
  const profile = portfolio?.profile || {};
  const auto = autoLinks ?? buildAutoNavLinks(portfolio);

  const logoHref = resolveLinkHref(config.logoLinkType, {
    sectionId: config.logoSectionId || "hero",
    href: config.logoHref,
    profile,
  });

  const ctaHref = resolveLinkHref(config.ctaLinkType, {
    sectionId: config.ctaSectionId || "contact",
    href: config.ctaHref || profile?.email,
    profile,
  });

  let navLinks;
  if (config.useCustomItems && Array.isArray(config.items) && config.items.length) {
    navLinks = [...config.items]
      .filter((item) => item.visible !== false && String(item.label || "").trim())
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((item, index) => {
        const linkType = item.linkType || "section";
        const sectionId = item.sectionId || item.id;
        const href = resolveLinkHref(linkType, {
          sectionId,
          href: item.href,
          profile,
        });
        return {
          id: item.id || `nav-${index}`,
          label: item.label,
          href,
          openInNewTab: Boolean(item.openInNewTab),
          activeId: linkType === "section" ? sectionId : null,
        };
      });
  } else {
    navLinks = auto.map((link) => ({
      id: link.id,
      label: link.label,
      href: `#${link.id}`,
      openInNewTab: false,
      activeId: link.id,
    }));
  }

  return {
    logoText: String(config.logoText || "").trim(),
    logoHref: logoHref || "#hero",
    logoOpenInNewTab: Boolean(config.logoOpenInNewTab),
    showCta: config.showCta !== false && Boolean(ctaHref),
    ctaLabel: String(config.ctaLabel || "Get in Touch").trim() || "Get in Touch",
    ctaHref,
    ctaOpenInNewTab: Boolean(config.ctaOpenInNewTab),
    navLinks,
    useCustomItems: Boolean(config.useCustomItems),
  };
}

/** Build custom nav items from current auto links (for “Sync from sections”). */
export function autoLinksToNavbarItems(autoLinks = []) {
  return autoLinks.map((link, index) =>
    newNavbarItem({
      id: link.id,
      label: link.label,
      linkType: "section",
      sectionId: link.id,
      href: "",
      visible: true,
      order: index,
    })
  );
}

export function isValidSectionId(id) {
  return LIVE_SECTION_IDS.includes(id);
}
