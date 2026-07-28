import {
  Edit3,
  User,
  FolderKanban,
  Award,
  BookOpen,
  MessageSquare,
  Phone,
  Sparkles,
  Menu,
} from "lucide-react";

/** Single source of truth for portfolio editor nav + hub cards. */
export const PORTFOLIO_NAV_GROUPS = [
  {
    id: "edit",
    label: "Editor",
    items: [
      {
        id: "visual-editor",
        path: "/dashboard/editor",
        label: "Visual Editor",
        icon: Edit3,
        accent: true,
        editorLink: true,
      },
    ],
  },
  {
    id: "content",
    label: "Content",
    items: [
      { id: "profile", path: "/dashboard/portfolio/profile", label: "Profile & skills", icon: User },
      { id: "projects", path: "/dashboard/portfolio/projects", label: "Projects / Work", icon: FolderKanban },
      { id: "services", path: "/dashboard/portfolio/services", label: "Services", icon: Sparkles },
      { id: "publications", path: "/dashboard/portfolio/publications", label: "Publications", icon: BookOpen },
      { id: "certifications", path: "/dashboard/portfolio/certifications", label: "Credentials", icon: Award },
      { id: "testimonials", path: "/dashboard/portfolio/testimonials", label: "Testimonials", icon: MessageSquare },
      { id: "contact", path: "/dashboard/portfolio/contact", label: "Contact", icon: Phone },
      { id: "navbar", path: "/dashboard/portfolio/navbar", label: "Site menu", icon: Menu },
    ],
  },
];

export const LIVE_SECTION_IDS = [
  "hero",
  "about",
  "skills",
  "projects",
  "publications",
  "services",
  "experience",
  "education",
  "credentials",
  "testimonials",
  "contact",
];

export const DEFAULT_SECTION_VISIBILITY = Object.fromEntries(
  LIVE_SECTION_IDS.map((id) => [id, true])
);

/** Labels for the section visibility editor */
export const SECTION_VISIBILITY_OPTIONS = [
  { id: "hero", label: "Hero", description: "Logo, name, headline, and intro" },
  { id: "about", label: "About", description: "Summary, story, and highlights" },
  { id: "skills", label: "Skills", description: "Skills grouped by category" },
  { id: "projects", label: "Projects / Work", description: "Portfolio projects and case studies" },
  { id: "publications", label: "Publications", description: "Articles, papers, and written work" },
  { id: "services", label: "Services", description: "Offerings, packages, and pricing" },
  { id: "experience", label: "Experience", description: "Work history and roles" },
  { id: "education", label: "Education", description: "Degrees and academic background" },
  { id: "credentials", label: "Credentials", description: "Certifications and achievements" },
  { id: "testimonials", label: "Testimonials", description: "Reviews and recommendations" },
  { id: "contact", label: "Contact", description: "Email, social links, and custom links" },
];

/** Hub cards on /dashboard/portfolio */
export const HUB_SECTIONS = [
  {
    id: "profile",
    label: "Profile & skills",
    icon: User,
    path: "/dashboard/portfolio/profile",
    description: "Identity, bio, skills, experience, and education",
    check: (p) =>
      !!(p?.profile?.name || p?.profile?.headline || p?.profile?.avatar) ||
      (Array.isArray(p?.skills) && p.skills.length > 0) ||
      (Array.isArray(p?.experience) && p.experience.length > 0) ||
      (Array.isArray(p?.education) && p.education.length > 0) ||
      !!(
        p?.about?.summary ||
        p?.about?.description ||
        p?.about?.aboutImage ||
        (Array.isArray(p?.about?.highlights) &&
          p.about.highlights.some((h) => h && String(h.text || "").trim())) ||
        p?.about?.yearsOfExperience != null
      ),
  },
  {
    id: "projects",
    label: "Projects / Work",
    icon: FolderKanban,
    path: "/dashboard/portfolio/projects",
    description: "Portfolio projects, galleries, and case studies",
    check: (p) => Array.isArray(p?.projects) && p.projects.length > 0,
  },
  {
    id: "services",
    label: "Services",
    icon: Sparkles,
    path: "/dashboard/portfolio/services",
    description: "What you offer, pricing, and booking links",
    check: (p) => Array.isArray(p?.services) && p.services.length > 0,
  },
  {
    id: "publications",
    label: "Publications",
    icon: BookOpen,
    path: "/dashboard/portfolio/publications",
    description: "Articles, papers, and written work",
    check: (p) => Array.isArray(p?.publications) && p.publications.length > 0,
  },
  {
    id: "certifications",
    label: "Credentials",
    icon: Award,
    path: "/dashboard/portfolio/certifications",
    description: "Certifications and achievements",
    check: (p) =>
      (Array.isArray(p?.certifications) && p.certifications.length > 0) ||
      (Array.isArray(p?.achievements) && p.achievements.length > 0),
  },
  {
    id: "testimonials",
    label: "Testimonials",
    icon: MessageSquare,
    path: "/dashboard/portfolio/testimonials",
    description: "Client and colleague reviews",
    check: (p) => Array.isArray(p?.testimonials) && p.testimonials.length > 0,
  },
  {
    id: "contact",
    label: "Contact",
    icon: Phone,
    path: "/dashboard/portfolio/contact",
    description: "Social links, inquiry form, and enquiries inbox",
    check: (p) => {
      const sl = p?.socialLinks || {};
      const profile = p?.profile || {};
      const hasSocial = Object.entries(sl).some(
        ([key, value]) => key !== "customLinks" && Boolean(value)
      );
      return !!(
        hasSocial ||
        (sl.customLinks?.length > 0) ||
        profile.email ||
        profile.phone ||
        profile.website ||
        profile.location ||
        p?.contactForm?.isEnabled ||
        (p?.contactForm?.fields?.length > 0)
      );
    },
  },
  {
    id: "navbar",
    label: "Site menu",
    icon: Menu,
    path: "/dashboard/portfolio/navbar",
    description: "Menu links, logo & CTA, and which sections appear on your site",
    check: (p) => Boolean(p?.navbar?.useCustomItems || p?.navbar?.logoText || (p?.navbar?.items?.length > 0)),
  },
];

export function flattenPortfolioNav() {
  return PORTFOLIO_NAV_GROUPS.flatMap((g) => g.items);
}

export function isSectionVisible(sectionVisibility, sectionId) {
  if (!sectionVisibility || typeof sectionVisibility !== "object") return true;
  if (sectionVisibility[sectionId] === undefined) return true;
  return Boolean(sectionVisibility[sectionId]);
}

/** Default on-page headings (editor placeholders + fallback). */
export const DEFAULT_SECTION_TITLES = Object.freeze({
  hero: "Hero",
  about: "About",
  skills: "Skills",
  projects: "Projects",
  publications: "Publications",
  services: "Services",
  experience: "Experience",
  education: "Education",
  credentials: "Credentials",
  testimonials: "Testimonials",
  contact: "Contact",
});

/**
 * Resolve the live section heading.
 * @param {Record<string,string>|undefined} sectionTitles
 * @param {string} sectionId
 * @param {string} [fallback] template-specific default when user left it blank
 */
export function getSectionTitle(sectionTitles, sectionId, fallback) {
  const custom = sectionTitles?.[sectionId];
  if (typeof custom === "string" && custom.trim()) {
    return custom.trim().slice(0, 80);
  }
  if (typeof fallback === "string" && fallback.trim()) return fallback.trim();
  return DEFAULT_SECTION_TITLES[sectionId] || sectionId;
}

export function getOrderedLiveSections(sectionVisibility = {}, sectionOrder = []) {
  const order =
    Array.isArray(sectionOrder) && sectionOrder.length
      ? sectionOrder.filter((id) => LIVE_SECTION_IDS.includes(id))
      : [...LIVE_SECTION_IDS];
  const missing = LIVE_SECTION_IDS.filter((id) => !order.includes(id));
  return [...order, ...missing].filter((id) => isSectionVisible(sectionVisibility, id));
}
