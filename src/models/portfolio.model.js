import mongoose from "mongoose";


const profileSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    headline: { type: String, default: "" },
    tagline: { type: String, default: "" },
    avatar: { type: String, default: null },
    coverImage: { type: String, default: null },
    location: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    website: { type: String, default: "" },
    resumeUrl: { type: String, default: "" },
    availability: { type: String, default: "" },
  },
  { _id: false }
);

const aboutSchema = new mongoose.Schema(
  {
    summary: { type: String, default: "" },
    description: { type: String, default: "" },
    highlights: [{ type: String }],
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

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    slug: { type: String, default: "" },
    description: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    images: [{ type: String }],
    technologies: [{ type: String }],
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

const customLinkSchema = new mongoose.Schema(
  {
    label: { type: String, default: "" },
    url: { type: String, default: "" },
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
    socialLinks: { type: socialLinksSchema, default: () => ({}) },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);


// Compound index for the most common list query: portfolios for a user filtered by status
portfolioSchema.index({ userId: 1, status: 1 });
// Speeds up template resolution (templateId lookup → machineName)
portfolioSchema.index({ templateId: 1 });

export const Portfolio =
  mongoose.models?.Portfolio || mongoose.model("Portfolio", portfolioSchema);
