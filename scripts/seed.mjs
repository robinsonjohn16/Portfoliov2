/**
 * DB seed script
 * Run:  npm run seed
 * Requires .env.local with MONGODB_URI set.
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "../src/lib/db.js";
import { User } from "../src/models/user.model.js";
import { Package } from "../src/models/package.model.js";
import { Template } from "../src/models/template.model.js";
import { Portfolio } from "../src/models/portfolio.model.js";
import { Domain } from "../src/models/domain.model.js";
import { Pricing } from "../src/models/pricing.model.js";

// ─── Seed data ────────────────────────────────────────────────────────────────

const APP_NAME = (process.env.NEXT_PUBLIC_APP_NAME || "portfolify.io").trim();
const BRAND_DOMAIN = (
  process.env.NEXT_PUBLIC_BRAND_DOMAIN ||
  process.env.NEXT_PUBLIC_ROOT_DOMAIN ||
  process.env.NEXT_PUBLIC_MAIN_DOMAIN ||
  "portfolify.io"
)
  .trim()
  .toLowerCase()
  .split(":")[0];
const SEED_EMAIL = process.env.SEED_EMAIL || `robinson@${BRAND_DOMAIN}.demo`;
const SEED_PASSWORD = "Robinson@123";
const SEED_SLUG = "robinson";
const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";

const PORTFOLIO_DATA = {
  title: "Robinson Nadar — Full-Stack Developer",
  description: "Personal portfolio for Robinson Nadar",
  customization: {},
  status: "published",
  profile: {
    name: "Robinson Nadar",
    headline: "Full-Stack Developer & UI Enthusiast",
    tagline: "I turn complex problems into elegant, user-friendly experiences.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=robinson",
    location: "Mumbai, India",
    email: SEED_EMAIL,
    phone: "+91 98765 43210",
    website: "https://robinson.localhost:3000",
    resumeUrl: "",
    availability: "Open to work",
  },
  about: {
    summary:
      "I'm a full-stack developer with 5+ years of experience building scalable web products. I love working at the intersection of design and engineering — making things that feel just right.",
    description:
      "My journey started with a curiosity for how the web works, which led me to explore frontend frameworks, backend APIs, and cloud infrastructure. Today I build end-to-end products with teams across the globe.",
    highlights: [
      "Built and shipped 20+ production web apps",
      "Open-source contributor with 500+ GitHub stars",
      "Mentor at local coding bootcamps",
      "Speaker at JSConf India 2023",
    ],
    yearsOfExperience: 5,
  },
  skills: [
    { name: "React", level: "expert", category: "Frontend", order: 0 },
    { name: "Next.js", level: "expert", category: "Frontend", order: 1 },
    { name: "TypeScript", level: "advanced", category: "Frontend", order: 2 },
    { name: "Tailwind CSS", level: "expert", category: "Frontend", order: 3 },
    { name: "Node.js", level: "advanced", category: "Backend", order: 4 },
    { name: "Express", level: "advanced", category: "Backend", order: 5 },
    { name: "MongoDB", level: "advanced", category: "Backend", order: 6 },
    { name: "PostgreSQL", level: "intermediate", category: "Backend", order: 7 },
    { name: "Docker", level: "intermediate", category: "DevOps", order: 8 },
    { name: "GitHub Actions", level: "intermediate", category: "DevOps", order: 9 },
    { name: "Figma", level: "intermediate", category: "Design", order: 10 },
  ],
  experience: [
    {
      company: "TechScale Pvt. Ltd.",
      role: "Senior Full-Stack Developer",
      location: "Mumbai, India",
      type: "Full-time",
      description:
        "Led a team of 4 engineers to redesign the core SaaS platform, reducing page load times by 60% and increasing user retention by 35%.",
      achievements: [
        "Migrated legacy PHP monolith to Next.js + Node.js microservices",
        "Introduced CI/CD pipelines, cutting deployment time from 2 hours to 8 minutes",
        "Conducted weekly code reviews and mentored 2 junior developers",
      ],
      startDate: "2022-03-01",
      endDate: "",
      currentlyWorking: true,
      order: 0,
    },
    {
      company: "Pixelwire Studios",
      role: "Frontend Developer",
      location: "Remote",
      type: "Full-time",
      description:
        "Built interactive UI components and a design system used across 3 client products.",
      achievements: [
        "Developed a reusable component library (50+ components) adopted company-wide",
        "Improved Lighthouse accessibility score from 62 to 97 across all products",
      ],
      startDate: "2020-06-01",
      endDate: "2022-02-28",
      currentlyWorking: false,
      order: 1,
    },
    {
      company: "Freelance",
      role: "Web Developer",
      location: "Mumbai, India",
      type: "Contract",
      description:
        "Delivered bespoke websites and e-commerce stores for small businesses in the F&B and fashion space.",
      achievements: [
        "Completed 15+ client projects with 5-star ratings",
        "Integrated payment gateways (Razorpay, Stripe) for 8 online stores",
      ],
      startDate: "2019-01-01",
      endDate: "2020-05-31",
      currentlyWorking: false,
      order: 2,
    },
  ],
  education: [
    {
      institution: "University of Mumbai",
      degree: "Bachelor of Engineering",
      field: "Computer Engineering",
      location: "Mumbai, India",
      startDate: "2015-07-01",
      endDate: "2019-06-30",
      grade: "First Class with Distinction",
      description: "",
      order: 0,
    },
  ],
  certifications: [
    {
      title: "AWS Certified Developer – Associate",
      issuer: "Amazon Web Services",
      issueDate: "2023-05-01",
      credentialUrl: "https://aws.amazon.com/certification/",
    },
    {
      title: "Meta Front-End Developer Certificate",
      issuer: "Meta / Coursera",
      issueDate: "2022-01-01",
      credentialUrl: "https://coursera.org/professional-certificates/meta-front-end-developer",
    },
  ],
  achievements: [
    {
      title: "Best Developer Award",
      organization: "TechScale Pvt. Ltd.",
      description: "Recognised as the top engineer for Q3 2023 for outstanding delivery and mentorship.",
      date: "2023-10-01",
    },
    {
      title: "Hackathon Winner — HackBombay",
      organization: "HackBombay",
      description: "1st place in a 48-hour hackathon with a real-time collaborative coding tool.",
      date: "2021-09-15",
    },
  ],
  testimonials: [
    {
      name: "Priya Sharma",
      role: "CTO",
      company: "TechScale Pvt. Ltd.",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=priya",
      message:
        "Robinson is one of the most dependable engineers I've worked with. He delivers clean, well-tested code every single time and lifts the whole team.",
      rating: 5,
    },
    {
      name: "Arjun Mehta",
      role: "Founder",
      company: "Pixelwire Studios",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=arjun",
      message:
        "We hired Robinson as a frontend dev, but he quickly became our go-to person for architecture decisions. Exceptional talent.",
      rating: 5,
    },
  ],
  socialLinks: {
    github: "https://github.com/robinson-demo",
    linkedin: "https://linkedin.com/in/robinson-demo",
    twitter: "https://twitter.com/robinson_demo",
    dribbble: "",
  },
};

// ─── Main ─────────────────────────────────────────────────────────────────────

async function seed() {
  if (!process.env.MONGODB_URI) {
    console.error("❌  MONGODB_URI is not set in .env.local");
    process.exit(1);
  }

  console.log("🔌  Connecting to MongoDB…");
  await connectDB();
  console.log("✅  Connected");

  // ── 1. Upsert user ──────────────────────────────────────────────────────────
  let user = await User.findOne({ email: SEED_EMAIL }).select("+password");
  if (!user) {
    const hashedPassword = await bcrypt.hash(SEED_PASSWORD, 12);
    user = await User.create({
      name: "Robinson Nadar",
      email: SEED_EMAIL,
      password: hashedPassword,
    });
    console.log(`👤  Created user: ${user.email}`);
  } else {
    console.log(`👤  User already exists: ${user.email}`);
  }

  // ── 2. Upsert packages (trial & paid) ───────────────────────────────────────
  const PACKAGES_SEED = [
    {
      name: "Trial",
      slug: "trial",
      isTrial: true,
      description: "Limited-time trial access. Upgrade to paid for full features.",
      order: 0,
    },
    {
      name: "Paid",
      slug: "paid",
      isTrial: false,
      description: "Full access to all features.",
      order: 1,
    },
  ];
  const packageIds = {};
  for (const p of PACKAGES_SEED) {
    const doc = await Package.findOneAndUpdate(
      { slug: p.slug },
      { $set: p },
      { upsert: true, new: true }
    );
    packageIds[p.slug] = doc._id;
  }
  console.log(`📦  Packages seeded: ${PACKAGES_SEED.map((p) => p.slug).join(", ")}`);

  // Assign seed user to paid package and set as admin (for demo / User Management)
  const needsUpdate = !user.packageId?.equals(packageIds.paid) || user.role !== "admin";
  if (needsUpdate) {
    user.packageId = packageIds.paid;
    user.role = "admin";
    await user.save();
    console.log(`👤  User assigned to package: paid, role: admin`);
  }

  // ── 3. Upsert templates ─────────────────────────────────────────────────────
  const TEMPLATES_SEED = [
    {
      name: "Elegance",
      machineName: "elegance",
      description: "Cream and amber, serif accents, generous whitespace. Perfect for designers and writers.",
      image: "https://picsum.photos/seed/elegance/800/600",
      order: 0,
      defaultCustomization: {
        primaryColor:    "#d97706",
        secondaryColor:  "#b45309",
        backgroundColor: "#faf9f6",
        textColor:       "#1c1917",
        textMutedColor:  "#78716c",
        borderRadius:    "12px",
        headingFont:     "",
        bodyFont:        "",
        fontSize:        "16",
        lineHeight:      "1.6",
        letterSpacing:   "0",
      },
    },
    {
      name: "The Minimalist",
      machineName: "minimal",
      description: "Clean, typography-focused layout. Renders with Elegance until a Minimal component exists.",
      image: "https://picsum.photos/seed/minimal/800/600",
      order: 1,
      defaultCustomization: {
        primaryColor:    "#0f172a",
        secondaryColor:  "#334155",
        backgroundColor: "#ffffff",
        textColor:       "#0f172a",
        textMutedColor:  "#64748b",
        borderRadius:    "8px",
        headingFont:     "",
        bodyFont:        "",
        fontSize:        "16",
        lineHeight:      "1.6",
        letterSpacing:   "0",
      },
    },
    {
      name: "Care",
      machineName: "care",
      description: "Trustworthy, professional, calming. Designed for medical professionals.",
      image: "https://picsum.photos/seed/care/800/600",
      order: 2,
      defaultCustomization: {
        primaryColor:    "#0284c7",
        secondaryColor:  "#0369a1",
        backgroundColor: "#f8fafc",
        textColor:       "#0f172a",
        textMutedColor:  "#475569",
        borderRadius:    "12px",
        headingFont:     "",
        bodyFont:        "",
        fontSize:        "16",
        lineHeight:      "1.6",
        letterSpacing:   "0",
      },
    },
    {
      name: "Aurora",
      machineName: "aurora",
      description: "Premium, modern personal portfolio with bold typography, animated aurora hero, and smooth interactions. Built for professionals who want to stand out.",
      image: "https://picsum.photos/seed/aurora/800/600",
      order: 3,
      defaultCustomization: {
        primaryColor:    "#7c3aed",
        secondaryColor:  "#06b6d4",
        backgroundColor: "#ffffff",
        textColor:       "#0b1020",
        textMutedColor:  "#5b6477",
        borderRadius:    "18px",
        headingFont:     "",
        bodyFont:        "",
        fontSize:        "16",
        lineHeight:      "1.6",
        letterSpacing:   "0",
      },
    },
  ];
  for (const t of TEMPLATES_SEED) {
    await Template.findOneAndUpdate(
      { machineName: t.machineName },
      { $set: t },
      { upsert: true, new: true }
    );
  }
  console.log(`📐  Templates seeded: ${TEMPLATES_SEED.map((t) => t.machineName).join(", ")}`);

  // ── 4. Upsert pricing packages ─────────────────────────────────────────────
  const PRICING_SEED = [
    {
      name: "Free",
      machineName: "free",
      tagline: "Get started in seconds",
      description: `Perfect for trying ${APP_NAME} and sharing your work with a single portfolio.`,
      priceMonthly: 0,
      priceYearly: 0,
      features: [
        "1 portfolio",
        `${APP_NAME} subdomain (you.${BRAND_DOMAIN})`,
        "All core templates",
        "AI-powered generation from resume",
        "Basic customization",
        "Community support",
      ],
      isHighlighted: false,
      badge: "",
      order: 0,
      ctaText: "Get started free",
      ctaHref: "/",
    },
    {
      name: "Pro",
      machineName: "pro",
      tagline: "For serious professionals",
      description: "Unlock custom domains, premium templates, and priority support.",
      priceMonthly: 9,
      priceYearly: 90,
      features: [
        "Unlimited portfolios",
        "Unlimited custom domains",
        "Premium templates",
        "Advanced AI customization",
        "HD image exports",
        "Priority support 24/7",
      ],
      isHighlighted: true,
      badge: "Most popular",
      order: 1,
      ctaText: "Start Pro",
      ctaHref: "/dashboard",
    },
  ];
  for (const p of PRICING_SEED) {
    await Pricing.findOneAndUpdate(
      { machineName: p.machineName },
      { $set: p },
      { upsert: true, new: true }
    );
  }
  console.log(`💰  Pricing packages seeded: ${PRICING_SEED.map((p) => p.machineName).join(", ")}`);

  // ── 5. Upsert portfolio ─────────────────────────────────────────────────────
  const defaultTemplate = await Template.findOne({ machineName: "elegance" }).select("_id").lean();
  const templateId = defaultTemplate?._id ?? null;

  let portfolio = await Portfolio.findOne({ userId: user._id, title: PORTFOLIO_DATA.title });
  if (!portfolio) {
    portfolio = await Portfolio.create({ userId: user._id, templateId, ...PORTFOLIO_DATA });
    console.log(`📁  Created portfolio: "${portfolio.title}"`);
  } else {
    Object.assign(portfolio, { ...PORTFOLIO_DATA, templateId });
    await portfolio.save();
    console.log(`📁  Updated portfolio: "${portfolio.title}"`);
  }

  // ── 6. Upsert domain ────────────────────────────────────────────────────────
  const domainString = `${SEED_SLUG}.${ROOT_DOMAIN.split(":")[0]}`; // e.g. robinson.localhost
  let domain = await Domain.findOne({ slug: SEED_SLUG, type: "subdomain" });
  if (!domain) {
    domain = await Domain.create({
      domain: domainString,
      slug: SEED_SLUG,
      portfolioId: portfolio._id,
      userId: user._id,
      type: "subdomain",
      isPrimary: true,
      verified: true,
    });
    console.log(`🌐  Created domain: ${domainString}  →  portfolio ${portfolio._id}`);
  } else {
    domain.portfolioId = portfolio._id;
    domain.userId = user._id;
    domain.verified = true;
    domain.isPrimary = true;
    await domain.save();
    console.log(`🌐  Updated domain: ${domainString}  →  portfolio ${portfolio._id}`);
  }

  console.log("\n🎉  Seed complete!\n");
  console.log(`   Login email   : ${SEED_EMAIL}`);
  console.log(`   Password      : ${SEED_PASSWORD}`);
  console.log(`   Portfolio slug: ${SEED_SLUG}`);
  console.log(
    `   Preview URL   : http://${SEED_SLUG}.${ROOT_DOMAIN}`
  );
  console.log("");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("❌  Seed failed:", err.message);
  process.exit(1);
});
