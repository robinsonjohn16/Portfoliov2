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
    coverImage: z.string().nullable().optional(),
    location: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    website: z.string().optional(),
    resumeUrl: z.string().optional(),
    availability: z.string().optional(),
    // Builder sends these; we map in route
    fullName: z.string().optional(),
    professionalTitle: z.string().optional(),
    profileImageUrl: z.string().nullable().optional(),
  })
  .strict()
  .optional();

const aboutSchema = z
  .object({
    summary: z.string().optional(),
    description: z.string().optional(),
    bio: z.string().optional(),
    highlights: z.array(z.string()).optional(),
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
  technologies: z.array(z.string()).optional(),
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

const customLinkSchema = z.object({
  label: z.string().optional(),
  url: z.string().optional(),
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
  coverImage: z.string().nullable().optional(),
  location: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  resumeUrl: z.string().optional(),
  availability: z.string().optional(),
  fullName: z.string().optional(),
  professionalTitle: z.string().optional(),
  profileImageUrl: z.string().nullable().optional(),
}).passthrough();

const aboutSectionSchema = z.object({
  summary: z.string().optional(),
  description: z.string().optional(),
  bio: z.string().optional(),
  highlights: z.array(z.string()).optional(),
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
    socialLinks: socialLinksSchema.default({}),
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
    socialLinks: socialLinksSchema,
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
  socialLinks: socialLinksSectionSchema,
  customization: customizationSectionSchema,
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
