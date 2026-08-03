import mongoose from "mongoose";


const profileSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    headline: { type: String, default: "" },
    tagline: { type: String, default: "" },
    avatar: { type: String, default: null },
    logo: { type: String, default: null },
    location: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    website: { type: String, default: "" },
    resumeUrl: { type: String, default: "" },
    availability: { type: String, default: "" },
    languages: {
      type: [
        {
          name: { type: String, default: "" },
          level: { type: String, default: "" },
        },
      ],
      default: [],
    },
  },
  { _id: false }
);

const highlightSchema = new mongoose.Schema(
  {
    text: { type: String, default: "" },
    icon: { type: String, default: "" },
  },
  { _id: false }
);

const aboutSchema = new mongoose.Schema(
  {
    summary: { type: String, default: "" },
    description: { type: String, default: "" },
    /** Optional photo beside the about section */
    aboutImage: { type: String, default: "" },
    highlights: { type: [highlightSchema], default: [] },
    yearsOfExperience: { type: Number, default: null },
  },
  { _id: false }
);

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    level: { type: String, default: "" },
    category: { type: String, default: "" },
    icon: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const technologySchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    icon: { type: String, default: "" },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    slug: { type: String, default: "" },
    description: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    images: [{ type: String }],
    category: { type: String, default: "" },
    client: { type: String, default: "" },
    role: { type: String, default: "" },
    mediaType: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    externalUrl: { type: String, default: "" },
    tags: [{ type: String }],
    /** { name, icon } — legacy string entries are normalized on read in the API layer */
    technologies: { type: [technologySchema], default: [] },
    liveUrl: { type: String, default: "" },
    githubUrl: { type: String, default: "" },
    caseStudy: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, default: "" },
    role: { type: String, default: "" },
    logo: { type: String, default: "" },
    location: { type: String, default: "" },
    type: { type: String, default: "" },
    description: { type: String, default: "" },
    achievements: [{ type: String }],
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    currentlyWorking: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, default: "" },
    logo: { type: String, default: "" },
    degree: { type: String, default: "" },
    field: { type: String, default: "" },
    location: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    grade: { type: String, default: "" },
    description: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    issuer: { type: String, default: "" },
    logo: { type: String, default: "" },
    issueDate: { type: String, default: "" },
    expiryDate: { type: String, default: "" },
    credentialUrl: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    organization: { type: String, default: "" },
    description: { type: String, default: "" },
    date: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    role: { type: String, default: "" },
    company: { type: String, default: "" },
    avatar: { type: String, default: "" },
    message: { type: String, default: "" },
    rating: { type: Number, default: null },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const publicationSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    publisher: { type: String, default: "" },
    author: { type: String, default: "" },
    url: { type: String, default: "" },
    date: { type: String, default: "" },
    description: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    description: { type: String, default: "" },
    price: { type: String, default: "" },
    priceUnit: { type: String, default: "" },
    timeline: { type: String, default: "" },
    ctaUrl: { type: String, default: "" },
    icon: { type: String, default: "" },
    order: { type: Number, default: 0 },
    hidden: { type: Boolean, default: false },
  },
  { _id: false }
);

const seoRedirectSchema = new mongoose.Schema(
  {
    from: { type: String, default: "" },
    to: { type: String, default: "" },
  },
  { _id: false }
);

const seoSchema = new mongoose.Schema(
  {
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    keywords: { type: String, default: "" },
    ogTitle: { type: String, default: "" },
    ogDescription: { type: String, default: "" },
    ogImage: { type: String, default: "" },
    redirects: { type: [seoRedirectSchema], default: [] },
  },
  { _id: false }
);

const customLinkSchema = new mongoose.Schema(
  {
    label: { type: String, default: "" },
    url: { type: String, default: "" },
    icon: { type: String, default: "" },
  },
  { _id: false }
);

const socialLinksSchema = new mongoose.Schema(
  {
    github: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    twitter: { type: String, default: "" },
    instagram: { type: String, default: "" },
    youtube: { type: String, default: "" },
    dribbble: { type: String, default: "" },
    behance: { type: String, default: "" },
    medium: { type: String, default: "" },
    customLinks: [customLinkSchema],
  },
  { _id: false }
);

const navbarItemSchema = new mongoose.Schema(
  {
    id: { type: String, default: "" },
    label: { type: String, default: "" },
    linkType: { type: String, default: "section" },
    sectionId: { type: String, default: "" },
    href: { type: String, default: "" },
    openInNewTab: { type: Boolean, default: false },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const navbarSchema = new mongoose.Schema(
  {
    logoText: { type: String, default: "" },
    logoLinkType: { type: String, default: "section" },
    logoSectionId: { type: String, default: "hero" },
    logoHref: { type: String, default: "" },
    logoOpenInNewTab: { type: Boolean, default: false },
    showCta: { type: Boolean, default: true },
    ctaLabel: { type: String, default: "Get in Touch" },
    ctaLinkType: { type: String, default: "email" },
    ctaSectionId: { type: String, default: "contact" },
    ctaHref: { type: String, default: "" },
    ctaOpenInNewTab: { type: Boolean, default: false },
    useCustomItems: { type: Boolean, default: false },
    items: { type: [navbarItemSchema], default: [] },
  },
  { _id: false }
);


const contactFormFieldSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ["text", "email", "phone", "number", "date", "time", "url", "textarea", "select", "radio", "checkbox", "file"],
      required: true,
    },
    label: { type: String, default: "" },
    placeholder: { type: String, default: "" },
    required: { type: Boolean, default: false },
    options: { type: [String], default: [] }, // for select, radio, checkbox
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const contactFormSchema = new mongoose.Schema(
  {
    fields: { type: [contactFormFieldSchema], default: [] },
    isEnabled: { type: Boolean, default: false },
  },
  { _id: false }
);

const resumeBlockSchema = new mongoose.Schema(
  {
    id: { type: String, default: "" },
    type: { type: String, default: "" },
    area: { type: String, enum: ["main", "sidebar"], default: "main" },
    /** Per-block display options; shape varies by block type — see lib/resume/blocks.js */
    props: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    hidden: { type: Boolean, default: false },
  },
  { _id: false }
);

const resumePageSchema = new mongoose.Schema(
  {
    size: { type: String, enum: ["a4", "letter"], default: "a4" },
    margin: { type: Number, default: 18 }, // mm
    columns: { type: Number, enum: [1, 2], default: 2 },
    sidebarWidth: { type: Number, default: 32 }, // percent of page width
    sidebarSide: { type: String, enum: ["left", "right"], default: "left" },
  },
  { _id: false }
);

const resumeThemeSchema = new mongoose.Schema(
  {
    accent: { type: String, default: "#2563eb" },
    ink: { type: String, default: "#0f172a" },
    muted: { type: String, default: "#64748b" },
    fontFamily: { type: String, default: "system" },
    fontSize: { type: Number, default: 10.5 }, // pt
    lineHeight: { type: Number, default: 1.45 },
    headingCase: { type: String, enum: ["none", "upper", "capitalize"], default: "none" },
  },
  { _id: false }
);

const resumeDocSchema = new mongoose.Schema(
  {
    page: { type: resumePageSchema, default: () => ({}) },
    theme: { type: resumeThemeSchema, default: () => ({}) },
    blocks: { type: [resumeBlockSchema], default: [] },
    templateId: { type: String, default: "classic" },
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    mode: { type: String, enum: ["none", "upload", "generated"], default: "none" },
    uploadUrl: { type: String, default: "" }, // last uploaded file; survives mode switches
    pdfUrl: { type: String, default: "" }, // last server-rendered PDF
    pdfAt: { type: Date, default: null },
    doc: { type: resumeDocSchema, default: () => ({}) },
  },
  { _id: false }
);

const portfolioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      default: "",
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Template",
      default: null,
    },
    /** User overrides; merged with Template.defaultCustomization at render. Common: primaryColor, secondaryColor. */
    customization: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    /** Soft-delete — kept for admin restore; excluded from user lists & create checks when set. */
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    /** Subdomain slug at delete time (domain rows are removed so the slug can be reused). */
    deletedSlug: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    version: {
      type: Number,
      default: 1,
    },
    visibility: {
      type: String,
      enum: ["public", "unlisted", "private"],
      default: "public",
    },

    profile: { type: profileSchema, default: () => ({}) },
    about: { type: aboutSchema, default: () => ({}) },
    skills: { type: [skillSchema], default: [] },
    projects: { type: [projectSchema], default: [] },
    experience: { type: [experienceSchema], default: [] },
    education: { type: [educationSchema], default: [] },
    certifications: { type: [certificationSchema], default: [] },
    achievements: { type: [achievementSchema], default: [] },
    testimonials: { type: [testimonialSchema], default: [] },
    publications: { type: [publicationSchema], default: [] },
    services: { type: [serviceSchema], default: [] },
    socialLinks: { type: socialLinksSchema, default: () => ({}) },
    seo: { type: seoSchema, default: () => ({}) },
    sectionVisibility: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
    sectionOrder: { type: [String], default: [] },
    /** Custom on-page H2 titles keyed by section id (about, projects, …). */
    sectionTitles: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
    navbar: { type: navbarSchema, default: () => ({}) },
    contactForm: { type: contactFormSchema, default: () => ({}) },
    resume: { type: resumeSchema, default: () => ({}) },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);


// Compound index for the most common list query: portfolios for a user filtered by status
portfolioSchema.index({ userId: 1, status: 1 });
portfolioSchema.index({ userId: 1, deletedAt: 1 });
portfolioSchema.index({ deletedAt: 1, updatedAt: -1 });
// Speeds up template resolution (templateId lookup → machineName)
portfolioSchema.index({ templateId: 1 });

// Next.js hot reload can keep a stale compiled model missing newer paths (e.g. sectionTitles, resume).
if (
  mongoose.models?.Portfolio &&
  (!mongoose.models.Portfolio.schema.path("sectionTitles") ||
    !mongoose.models.Portfolio.schema.path("resume"))
) {
  delete mongoose.models.Portfolio;
}

export const Portfolio =
  mongoose.models?.Portfolio || mongoose.model("Portfolio", portfolioSchema);
