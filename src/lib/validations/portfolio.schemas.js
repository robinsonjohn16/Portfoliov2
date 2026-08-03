import { z } from "zod";

// ─── Reusable primitives ───────────────────────────────────────────────────
const slugSchema = z
  .string()
  .min(1, "URL slug is required")
  .max(100)
  .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens")
  .transform((s) => s.trim().toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9-]/g, ""));

const titleSchema = z.string().max(200, "Title cannot exceed 200 characters").optional();
const descriptionSchema = z.string().max(500, "Description cannot exceed 500 characters").optional();
const statusSchema = z.enum(["draft", "published", "archived"]).optional();
const visibilitySchema = z.enum(["public", "unlisted", "private"]).optional();

// ─── Sub-schemas (match portfolio model) ────────────────────────────────────
const profileSchema = z
  .object({
    name: z.string().optional(),
    headline: z.string().optional(),
    tagline: z.string().optional(),
    avatar: z.string().nullable().optional(),
    logo: z.string().nullable().optional(),
    location: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    website: z.string().optional(),
    resumeUrl: z.string().optional(),
    availability: z.string().optional(),
    languages: z.array(z.object({
      name: z.string().optional(),
      level: z.string().optional(),
    })).optional(),
    // Builder sends these; we map in route
    fullName: z.string().optional(),
    professionalTitle: z.string().optional(),
    profileImageUrl: z.string().nullable().optional(),
  })
  .strict()
  .optional();

const highlightSchema = z.union([
  z.string().min(1).transform((text) => ({ text, icon: "" })),
  z.object({
    text: z.string().min(1, "Highlight text is required"),
    icon: z.string().optional(),
  }),
]);

const aboutSchema = z
  .object({
    summary: z.string().optional(),
    description: z.string().optional(),
    aboutImage: z.string().optional(),
    bio: z.string().optional(),
    highlights: z.array(highlightSchema).optional(),
    yearsOfExperience: z.number().nullable().optional(),
  })
  .strict()
  .optional();

const skillSchema = z.object({
  name: z.string().min(1, "Skill name is required"),
  level: z.string().optional(),
  category: z.string().optional(),
  icon: z.string().optional(),
  order: z.number().optional(),
});
const skillsSchema = z.array(skillSchema).optional();

const technologySchema = z.union([
  z.string().min(1).transform((name) => ({ name, icon: "" })),
  z.object({
    name: z.string().min(1, "Technology name is required"),
    icon: z.string().optional(),
  }),
]);

const experienceSchema = z.object({
  role: z.string().min(1, "Role / Title is required"),
  company: z.string().min(1, "Company is required"),
  logo: z.string().optional(),
  location: z.string().optional(),
  type: z.string().optional(),
  description: z.string().optional(),
  achievements: z.array(z.string()).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  currentlyWorking: z.boolean().optional(),
  order: z.number().optional(),
});
const experienceArraySchema = z.array(experienceSchema).optional();

const educationSchema = z.object({
  institution: z.string().min(1, "Institution is required"),
  logo: z.string().optional(),
  school: z.string().optional(),
  degree: z.string().optional(),
  field: z.string().optional(),
  location: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  period: z.string().optional(),
  grade: z.string().optional(),
  description: z.string().optional(),
  details: z.string().optional(),
  order: z.number().optional(),
});
const educationArraySchema = z.array(educationSchema).optional();

const projectSchema = z.object({
  title: z.string().min(1, "Project title is required"),
  slug: z.string().optional(),
  description: z.string().optional(),
  thumbnail: z.string().optional(),
  images: z.array(z.string()).optional(),
  category: z.string().optional(),
  client: z.string().optional(),
  role: z.string().optional(),
  mediaType: z.string().optional(),
  videoUrl: z.string().optional(),
  externalUrl: z.string().optional(),
  tags: z.array(z.string()).optional(),
  technologies: z.array(technologySchema).optional(),
  liveUrl: z.string().optional(),
  githubUrl: z.string().optional(),
  caseStudy: z.string().optional(),
  featured: z.boolean().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  order: z.number().optional(),
});
const projectsSchema = z.array(projectSchema).optional();

const certificationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  issuer: z.string().optional(),
  logo: z.string().optional(),
  issueDate: z.string().optional(),
  expiryDate: z.string().optional(),
  credentialUrl: z.string().optional(),
  order: z.number().optional(),
});
const certificationsSchema = z.array(certificationSchema).optional();

const achievementSchema = z.object({
  title: z.string().min(1, "Title is required"),
  organization: z.string().optional(),
  description: z.string().optional(),
  date: z.string().optional(),
  order: z.number().optional(),
});
const achievementsSchema = z.array(achievementSchema).optional();

const testimonialSchema = z.object({
  name: z.string().min(1, "Name is required"),
  message: z.string().min(1, "Message is required"),
  role: z.string().optional(),
  company: z.string().optional(),
  avatar: z.string().optional(),
  rating: z.number().min(1).max(5).nullable().optional(),
  order: z.number().optional(),
});
const testimonialsSchema = z.array(testimonialSchema).optional();

const publicationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  publisher: z.string().optional(),
  author: z.string().optional(),
  url: z.string().optional(),
  date: z.string().optional(),
  description: z.string().optional(),
  thumbnail: z.string().optional(),
  order: z.number().optional(),
});
const publicationsSchema = z.array(publicationSchema).optional();

const serviceSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  price: z.string().optional(),
  priceUnit: z.string().optional(),
  timeline: z.string().optional(),
  ctaUrl: z.string().optional(),
  icon: z.string().optional(),
  order: z.number().optional(),
  hidden: z.boolean().optional(),
});
const servicesSchema = z.array(serviceSchema).optional();

const seoRedirectSchema = z.object({
  from: z.string().min(1, "From path is required"),
  to: z.string().min(1, "To path is required"),
});

const seoSchema = z.object({
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  keywords: z.string().optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().optional(),
  redirects: z.array(seoRedirectSchema).optional(),
}).optional();

const sectionVisibilitySchema = z.record(z.string(), z.boolean()).optional();
const sectionOrderSchema = z.array(z.string()).optional();
const sectionTitlesSchema = z.record(z.string(), z.string().max(80)).optional();

const navbarItemSchema = z.object({
  id: z.string().optional(),
  label: z.string().optional(),
  linkType: z.enum(["section", "url", "email"]).optional(),
  sectionId: z.string().optional(),
  href: z.string().optional(),
  openInNewTab: z.boolean().optional(),
  visible: z.boolean().optional(),
  order: z.number().optional(),
});

const navbarSchema = z.object({
  logoText: z.string().optional(),
  logoLinkType: z.enum(["section", "url", "email"]).optional(),
  logoSectionId: z.string().optional(),
  logoHref: z.string().optional(),
  logoOpenInNewTab: z.boolean().optional(),
  showCta: z.boolean().optional(),
  ctaLabel: z.string().optional(),
  ctaLinkType: z.enum(["section", "url", "email"]).optional(),
  ctaSectionId: z.string().optional(),
  ctaHref: z.string().optional(),
  ctaOpenInNewTab: z.boolean().optional(),
  useCustomItems: z.boolean().optional(),
  items: z.array(navbarItemSchema).optional(),
}).passthrough();

const navbarSectionSchema = navbarSchema;

const customLinkSchema = z.object({
  label: z.string().optional(),
  url: z.string().optional(),
  icon: z.string().optional(),
});
const socialLinksSchema = z
  .object({
    github: z.string().optional(),
    linkedin: z.string().optional(),
    twitter: z.string().optional(),
    instagram: z.string().optional(),
    youtube: z.string().optional(),
    dribbble: z.string().optional(),
    behance: z.string().optional(),
    medium: z.string().optional(),
    customLinks: z.array(customLinkSchema).optional(),
  })
  .strict()
  .optional();

// Zod 4: z.record() requires explicit key+value args; single-arg form treats it as key type → crash
const customizationSchema = z.record(z.string(), z.unknown()).optional();

// Section-only schemas (no .optional() wrapper) — used by PATCH /sections/[section] so safeParse works in Zod 4
const profileSectionSchema = z.object({
  name: z.string().optional(),
  headline: z.string().optional(),
  tagline: z.string().optional(),
  avatar: z.string().nullable().optional(),
  logo: z.string().nullable().optional(),
  location: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  resumeUrl: z.string().optional(),
  availability: z.string().optional(),
  languages: z.array(z.object({ name: z.string().optional(), level: z.string().optional() })).optional(),
  fullName: z.string().optional(),
  professionalTitle: z.string().optional(),
  profileImageUrl: z.string().nullable().optional(),
}).passthrough();

const aboutSectionSchema = z.object({
  summary: z.string().optional(),
  description: z.string().optional(),
  aboutImage: z.string().optional(),
  bio: z.string().optional(),
  highlights: z.array(highlightSchema).optional(),
  yearsOfExperience: z.number().nullable().optional(),
}).passthrough();

const socialLinksSectionSchema = z.object({
  github: z.string().optional(),
  linkedin: z.string().optional(),
  twitter: z.string().optional(),
  instagram: z.string().optional(),
  youtube: z.string().optional(),
  dribbble: z.string().optional(),
  behance: z.string().optional(),
  medium: z.string().optional(),
  customLinks: z.array(customLinkSchema).optional(),
}).passthrough();

const customizationSectionSchema = z.record(z.string(), z.unknown());

// ─── Resume (Phase 1: data contract only, no UI yet) ─────────────────────────
const resumeBlockSectionSchema = z.object({
  id: z.string().optional(),
  type: z.string().optional(),
  area: z.enum(["main", "sidebar"]).optional(),
  props: z.record(z.string(), z.unknown()).optional(),
  hidden: z.boolean().optional(),
}).passthrough();

const resumePageSectionSchema = z.object({
  size: z.enum(["a4", "letter"]).optional(),
  margin: z.number().optional(),
  columns: z.union([z.literal(1), z.literal(2)]).optional(),
  sidebarWidth: z.number().optional(),
  sidebarSide: z.enum(["left", "right"]).optional(),
}).passthrough();

const resumeThemeSectionSchema = z.object({
  accent: z.string().optional(),
  ink: z.string().optional(),
  muted: z.string().optional(),
  fontFamily: z.string().optional(),
  fontSize: z.number().optional(),
  lineHeight: z.number().optional(),
  headingCase: z.enum(["none", "upper", "capitalize"]).optional(),
}).passthrough();

const resumeDocSectionSchema = z.object({
  page: resumePageSectionSchema.optional(),
  theme: resumeThemeSectionSchema.optional(),
  blocks: z.array(resumeBlockSectionSchema).optional(),
  // Loose string, not an enum: an enum would reject saved docs the moment a
  // template is renamed or removed from templates.js.
  templateId: z.string().optional(),
}).passthrough();

const resumeSectionSchema = z.object({
  mode: z.enum(["none", "upload", "generated"]).optional(),
  uploadUrl: z.string().optional(),
  pdfUrl: z.string().optional(),
  pdfAt: z.string().nullable().optional(),
  doc: resumeDocSectionSchema.optional(),
}).passthrough();

const templateIdSchema = z.union([z.string().min(1), z.string().length(24)]).optional();

// ─── POST /api/portfolios (create) ───────────────────────────────────────────
const slugTransform = (s) => s.trim().toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9-]/g, "");
export const createPortfolioSchema = z
  .object({
    slug: z
      .string()
      .min(1, "URL slug is required")
      .transform(slugTransform)
      .refine((s) => s.length > 0, "URL slug is required"),
    title: titleSchema.default("My Portfolio"),
    description: descriptionSchema.default(""),
    templateId: templateIdSchema,
    customization: customizationSchema.default({}),
    profile: profileSchema,
    about: aboutSchema,
    skills: skillsSchema.default([]),
    experience: experienceArraySchema.default([]),
    education: educationArraySchema.default([]),
    projects: projectsSchema.default([]),
    certifications: certificationsSchema.default([]),
    achievements: achievementsSchema.default([]),
    testimonials: testimonialsSchema.default([]),
    publications: publicationsSchema.default([]),
    services: servicesSchema.default([]),
    socialLinks: socialLinksSchema.default({}),
    seo: seoSchema,
    sectionVisibility: sectionVisibilitySchema.default({}),
    sectionOrder: sectionOrderSchema.default([]),
    sectionTitles: sectionTitlesSchema.default({}),
    navbar: navbarSchema.default({}),
  });

// ─── PATCH /api/portfolios/[id] (partial update) ─────────────────────────────
export const updatePortfolioSchema = z
  .object({
    title: titleSchema,
    description: descriptionSchema,
    status: statusSchema,
    visibility: visibilitySchema,
    templateId: templateIdSchema,
    customization: customizationSchema,
    profile: profileSchema,
    about: aboutSchema,
    skills: skillsSchema,
    projects: projectsSchema,
    experience: experienceArraySchema,
    education: educationArraySchema,
    certifications: certificationsSchema,
    achievements: achievementsSchema,
    testimonials: testimonialsSchema,
    publications: publicationsSchema,
    services: servicesSchema,
    socialLinks: socialLinksSchema,
    seo: seoSchema,
    sectionVisibility: sectionVisibilitySchema,
    sectionOrder: sectionOrderSchema,
    sectionTitles: sectionTitlesSchema,
    // Partial PATCH bodies (e.g. theme-only) omit navbar — must stay optional
    navbar: navbarSchema.optional(),
    slug: z.string().min(1, "Slug cannot be empty").max(100).optional(),
  });

// ─── PATCH sections: meta body ──────────────────────────────────────────────
export const metaSectionSchema = z
  .object({
    title: titleSchema,
    description: descriptionSchema,
    slug: z.string().max(100).optional(),
    status: statusSchema,
    visibility: visibilitySchema,
    templateId: templateIdSchema,
  });

// ─── Section payloads (for PATCH /sections/[section]) ───────────────────────
// Use section-only schemas (no .optional()) so schema.safeParse(body) works in Zod 4
export const sectionSchemas = {
  profile: profileSectionSchema,
  about: aboutSectionSchema,
  skills: z.array(skillSchema),
  experience: z.array(experienceSchema),
  education: z.array(educationSchema),
  projects: z.array(projectSchema),
  certifications: z.array(certificationSchema),
  achievements: z.array(achievementSchema),
  testimonials: z.array(testimonialSchema),
  publications: z.array(publicationSchema),
  services: z.array(serviceSchema),
  socialLinks: socialLinksSectionSchema,
  seo: z.object({
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    keywords: z.string().optional(),
    ogTitle: z.string().optional(),
    ogDescription: z.string().optional(),
    ogImage: z.string().optional(),
    redirects: z.array(z.object({
      from: z.string().min(1),
      to: z.string().min(1),
    })).optional(),
  }).passthrough(),
  sectionVisibility: z.record(z.string(), z.boolean()),
  sectionOrder: z.array(z.string()),
  sectionTitles: z.record(z.string(), z.string().max(80)),
  navbar: navbarSectionSchema,
  customization: customizationSectionSchema,
  resume: resumeSectionSchema,
  meta: metaSectionSchema,
};

/**
 * Format Zod error for API response.
 * @param {import('zod').ZodError} err
 * @returns {{ error: string, details?: Array<{ path: string, message: string }> }}
 */
export function formatZodError(err) {
  const issues = err.issues.map((i) => ({
    path: i.path.filter(Boolean).join(".") || "body",
    message: i.message,
  }));
  const first = issues[0];
  return {
    error: first ? `${first.path}: ${first.message}` : "Validation failed",
    details: issues.length > 1 ? issues : undefined,
  };
}
