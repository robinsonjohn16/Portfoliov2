/**
 * Canonical contract between backend portfolio data and frontend templates.
 * Single source of truth for template-maker skill and validate-template script.
 */

import { LIVE_SECTION_IDS } from "@/lib/portfolio-sections";

/** Props every template page component must accept */
export const TEMPLATE_COMPONENT_PROPS = [
  "portfolio",
  "customization",
  "isDarkMode",
  "previewViewport",
];

/** Template DB document fields (GET /api/templates, resolveTemplateDoc) */
export const TEMPLATE_DOC_FIELDS = {
  _id: "ObjectId string",
  name: "string",
  machineName: "string (lowercase, unique, maps to component folder)",
  description: "string",
  image: "string URL (picker thumbnail)",
  order: "number",
  defaultCustomization: "Record<string, unknown>",
  customizationFields: "CustomizationField[]",
  isDarkMode: "boolean",
  createdAt: "ISO date",
  updatedAt: "ISO date",
};

/** Customization field shape (template-customization.js) */
export const CUSTOMIZATION_FIELD_SHAPE = {
  key: "string (required)",
  label: "string",
  type: "color | url | text | boolean | number | select",
  description: "string",
  placeholder: "string",
  group: "string (e.g. Brand, Surface, Typography, Layout, Assets)",
  defaultValue: "unknown",
  options: "Array<{ value, label }> | string[]",
  min: "number (optional)",
  max: "number (optional)",
  step: "number (optional)",
};

/** Known customization keys (Elegance baseline; templates may add more via DB) */
export const KNOWN_CUSTOMIZATION_KEYS = [
  "primaryColor",
  "secondaryColor",
  "backgroundColor",
  "textColor",
  "textMutedColor",
  "borderRadius",
  "headingFont",
  "bodyFont",
  "fontSize",
  "lineHeight",
  "letterSpacing",
];

/** Portfolio top-level fields templates receive inside `portfolio` */
export const PORTFOLIO_ROOT_FIELDS = {
  title: "string",
  description: "string",
  templateId: "ObjectId | null",
  customization: "Record (user overrides; merged before render)",
  status: "draft | published | archived",
  visibility: "public | unlisted | private",
  sectionVisibility: "Record<sectionId, boolean>",
  sectionOrder: "string[] (subset of LIVE_SECTION_IDS)",
  profile: "Profile",
  about: "About",
  skills: "Skill[]",
  projects: "Project[]",
  experience: "Experience[]",
  education: "Education[]",
  certifications: "Certification[]",
  achievements: "Achievement[]",
  testimonials: "Testimonial[]",
  publications: "Publication[]",
  services: "Service[]",
  socialLinks: "SocialLinks",
  seo: "Seo",
  navbar: "Navbar",
};

/** Section IDs templates must respect via isSectionVisible() */
export { LIVE_SECTION_IDS as TEMPLATE_SECTION_IDS };

/** Per-section field contracts */
export const PORTFOLIO_FIELD_CONTRACT = {
  profile: {
    name: { canonical: true, legacy: ["fullName"] },
    headline: { canonical: true, legacy: ["professionalTitle"] },
    tagline: { canonical: true },
    avatar: { canonical: true, legacy: ["profileImageUrl"] },
    avatar: { canonical: true },
    logo: { canonical: true },
    location: { canonical: true },
    email: { canonical: true },
    phone: { canonical: true },
    website: { canonical: true },
    resumeUrl: { canonical: true },
    availability: { canonical: true },
    languages: { type: "array", items: { name: "string", level: "string" } },
  },
  about: {
    summary: { canonical: true },
    description: { canonical: true },
    aboutImage: { canonical: true },
    highlights: { type: "array", items: { text: "string", icon: "string" }, legacy: ["string"] },
    yearsOfExperience: { type: "number|null" },
    bio: { legacy: true, mapsTo: "summary|description (builder only)" },
  },
  skills: {
    _array: true,
    name: { required: true },
    level: {},
    category: {},
    icon: {},
    order: { type: "number" },
  },
  projects: {
    _array: true,
    title: { required: true },
    slug: {},
    description: {},
    thumbnail: {},
    images: { type: "string[]" },
    category: {},
    client: {},
    role: {},
    mediaType: {},
    videoUrl: {},
    externalUrl: {},
    tags: { type: "string[]" },
    technologies: { type: "array", items: { name: "string", icon: "string" }, legacy: ["string"] },
    liveUrl: {},
    githubUrl: {},
    caseStudy: {},
    featured: { type: "boolean" },
    startDate: {},
    endDate: {},
    order: { type: "number" },
    // legacy aliases seen in templates
    link: { legacy: true, aliasOf: "liveUrl|externalUrl" },
    url: { legacy: true, aliasOf: "liveUrl|externalUrl" },
    image: { legacy: true, aliasOf: "thumbnail|images[0]" },
  },
  experience: {
    _array: true,
    role: { required: true, legacy: ["title"] },
    company: { required: true },
    logo: {},
    location: {},
    type: {},
    description: {},
    achievements: { type: "string[]" },
    startDate: {},
    endDate: {},
    currentlyWorking: { type: "boolean" },
    order: { type: "number" },
    period: { legacy: true },
  },
  education: {
    _array: true,
    institution: { required: true, legacy: ["school"] },
    school: { legacy: true, aliasOf: "institution" },
    logo: {},
    degree: {},
    field: {},
    location: {},
    startDate: {},
    endDate: {},
    grade: {},
    description: {},
    order: { type: "number" },
    period: { legacy: true },
    details: { legacy: true },
  },
  certifications: {
    _array: true,
    title: { required: true },
    issuer: {},
    logo: {},
    issueDate: {},
    expiryDate: {},
    credentialUrl: {},
    order: { type: "number" },
  },
  achievements: {
    _array: true,
    title: { required: true },
    organization: {},
    description: {},
    date: {},
    order: { type: "number" },
  },
  testimonials: {
    _array: true,
    name: { required: true },
    message: { required: true },
    role: {},
    company: {},
    avatar: {},
    rating: { type: "number 1-5|null" },
    order: { type: "number" },
  },
  publications: {
    _array: true,
    title: { required: true },
    publisher: {},
    author: {},
    url: {},
    date: {},
    description: {},
    thumbnail: {},
    order: { type: "number" },
  },
  services: {
    _array: true,
    title: { required: true },
    description: {},
    price: {},
    priceUnit: {},
    ctaUrl: {},
    icon: {},
    order: { type: "number" },
  },
  socialLinks: {
    github: {},
    linkedin: {},
    twitter: {},
    instagram: {},
    youtube: {},
    dribbble: {},
    behance: {},
    medium: {},
    customLinks: { type: "array", items: { label: "string", url: "string", icon: "string" } },
  },
  seo: {
    metaTitle: {},
    metaDescription: {},
    keywords: {},
    ogTitle: {},
    ogDescription: {},
  },
  navbar: {
    logoText: {},
    logoLinkType: { enum: ["section", "url", "email"] },
    logoSectionId: {},
    logoHref: {},
    logoOpenInNewTab: { type: "boolean" },
    showCta: { type: "boolean" },
    ctaLabel: {},
    ctaLinkType: { enum: ["section", "url", "email"] },
    ctaSectionId: {},
    ctaHref: {},
    ctaOpenInNewTab: { type: "boolean" },
    useCustomItems: { type: "boolean" },
    items: {
      type: "array",
      items: {
        id: "string",
        label: "string",
        linkType: "section|url|email",
        sectionId: "string",
        href: "string",
        openInNewTab: "boolean",
        visible: "boolean",
        order: "number",
      },
    },
  },
  sectionVisibility: {
    _type: "Record<sectionId, boolean>",
    keys: LIVE_SECTION_IDS,
  },
};

/** Extra fields API adds on GET /api/portfolios/[id] (not passed to live template render) */
export const API_PORTFOLIO_ENRICHMENT = [
  "id",
  "machineName",
  "slug",
  "url",
  "templateIsDarkMode",
  "templateDefaultCustomization",
  "templateCustomizationFields",
];

/** Required files when scaffolding a new template */
export function getRequiredTemplateFiles(machineName) {
  const base = `src/components/templates/${machineName}`;
  return [
    `${base}/page.tsx`,
    `${base}/template.tsx`,
    `${base}/preview.tsx`,
  ];
}

/** Registry files that must reference machineName */
export const TEMPLATE_REGISTRY_FILES = [
  "src/lib/template-resolve.js",
];
