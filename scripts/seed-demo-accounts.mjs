/**
 * Seed one demo account + published portfolio + subdomain per template.
 * Run:  npm run seed:demos
 *
 * Requires .env.local with MONGODB_URI.
 * Uses OPENAI_API_KEY when set for themed copy; falls back to curated text.
 * Images: Dicebear avatars + Unsplash project/about photos (theme-matched).
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "../src/lib/db.js";
import { User } from "../src/models/user.model.js";
import { Package } from "../src/models/package.model.js";
import { Template } from "../src/models/template.model.js";
import { Portfolio } from "../src/models/portfolio.model.js";
import { Domain } from "../src/models/domain.model.js";
import { listTemplateComponentKeys } from "../src/lib/template-resolve.js";

const BRAND_DOMAIN = (
  process.env.NEXT_PUBLIC_BRAND_DOMAIN ||
  process.env.NEXT_PUBLIC_ROOT_DOMAIN ||
  process.env.NEXT_PUBLIC_MAIN_DOMAIN ||
  "portfolify.io"
)
  .trim()
  .toLowerCase()
  .split(":")[0];

const ROOT_DOMAIN = (
  process.env.NEXT_PUBLIC_ROOT_DOMAIN ||
  process.env.NEXT_PUBLIC_MAIN_DOMAIN ||
  "localhost:3000"
)
  .trim()
  .toLowerCase();
const ROOT_HOST = ROOT_DOMAIN.split(":")[0];

// This repo is public: a fixed password would let anyone into the demo sites.
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || crypto.randomBytes(12).toString("base64url");
const SKIP_AI = process.env.SEED_DEMOS_SKIP_AI === "1";
const ONLY = (process.env.SEED_DEMOS_ONLY || "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

/** Theme + Unsplash photo ids per template (avatar uses Dicebear). */
const THEMES = {
  elegance: {
    category: "Brand & Product Designer",
    vibe: "editorial cream studio, refined typography, quiet luxury",
    name: "Amara Whitfield",
    about: "1497015289639-54688650d173",
    projects: ["1497015289639-54688650d173", "1558655146-d09347e92766", "1618005182384-a83a8bd57fbe", "1460925895917-afdab827c52f"],
  },
  writer: {
    category: "Essayist & Content Writer",
    vibe: "literary monochrome, essays, longform journalism",
    name: "Jonah Ellery",
    about: "1455390582262-044cdead277a",
    projects: ["1455390582262-044cdead277a", "1481627834876-b7833e8f5570", "1471107340929-a06bb722e1b4", "1519682337058-a94d519337bc"],
  },
  creative: {
    category: "Creative Director",
    vibe: "bold motion design, campaign art direction, playful energy",
    name: "Mira Solano",
    about: "1550745165-9bc0b252726f",
    projects: ["1550745165-9bc0b252726f", "1618005182384-a83a8bd57fbe", "1561070791-2526d30994b5", "1522542550221-31fd19575a2d"],
  },
  care: {
    category: "Physician & Clinic Founder",
    vibe: "calm clinical care, patient trust, soft medical blues",
    name: "Dr. Priya Nair",
    about: "1576091160399-112ba8d25d1d",
    projects: ["1576091160399-112ba8d25d1d", "1666214280391-8ff5bd3c0bf0", "1584982751601-97dcc096659c", "1631217868264-e5b90bb7e133"],
  },
  lumen: {
    category: "Product Designer",
    vibe: "light UI systems, SaaS clarity, soft gradients",
    name: "Elena Voss",
    about: "1558655146-9f40138edfeb",
    projects: ["1558655146-9f40138edfeb", "1460925895917-afdab827c52f", "1551288049-bebda4e38f71", "1517694712202-14dd9538aa97"],
  },
  pulse: {
    category: "Full-Stack Developer",
    vibe: "high-energy product engineering, neon accents, startup velocity",
    name: "Kai Nakamura",
    about: "1518770660439-4636190af475",
    projects: ["1518770660439-4636190af475", "1550751827-4bd374c3f58b", "1555066931-4365d14bab8c", "1517694712202-14dd9538aa97"],
  },
  reel: {
    category: "Video Editor & Motion Designer",
    vibe: "cinematic cuts, color grade, social-first storytelling",
    name: "Sofia Reyes",
    about: "1574717024653-61fd2cf4d44d",
    projects: ["1574717024653-61fd2cf4d44d", "1492691527719-9d1e07e534b4", "1485846234645-a62644f84728", "1478727277086-5f8a0c4a1d0e"],
  },
  nimbus: {
    category: "UX Designer",
    vibe: "airy product UX, research-led flows, cloud soft palettes",
    name: "Noah Patel",
    about: "1522075469751-3a6694fb2f61",
    projects: ["1522075469751-3a6694fb2f61", "1558655146-d09347e92766", "1586717791821-3f44a563fa4c", "1460925895917-afdab827c52f"],
  },
  nesh: {
    category: "Frontend Engineer",
    vibe: "sharp interfaces, design systems, performance craft",
    name: "Avery Quinn",
    about: "1498050108023-c5249f4df085",
    projects: ["1498050108023-c5249f4df085", "1517694712202-14dd9538aa97", "1555066931-4365d14bab8c", "1461749280684-dccba630e2f6"],
  },
  terminal: {
    category: "DevOps & Platform Engineer",
    vibe: "CLI aesthetics, infrastructure, developer tooling",
    name: "Rex Holloway",
    about: "1629654297299-c8506221ca97",
    projects: ["1629654297299-c8506221ca97", "1555099962-4199c345e5dd", "1518770660439-4636190af475", "1558494949-ef010cbdcc31"],
  },
  voyage: {
    category: "Travel Photographer",
    vibe: "editorial travel photography, distant horizons, documentary tone",
    name: "Lena Hart",
    about: "1501785888041-af3ef285b470",
    projects: ["1501785888041-af3ef285b470", "1469854523086-cc02fe5d8800", "1476514525535-07fb3b4ae5f1", "1506905925346-21bda4d32df4"],
  },
  atelier: {
    category: "Architect & Spatial Designer",
    vibe: "gallery atelier, materials, quiet spatial storytelling",
    name: "Isabelle Moreau",
    about: "1487958449943-2429e8be8625",
    projects: ["1487958449943-2429e8be8625", "1503387762-592deb58ef4e", "1497366216548-37526070297c", "1511818966892-d7d671766dd4"],
  },
  "forgotten-hotel": {
    category: "Narrative Experience Designer",
    vibe: "cinematic hotel mystery, atmospheric rooms as case studies",
    name: "Clara Vance",
    about: "1566073771259-6a8506099945",
    projects: ["1566073771259-6a8506099945", "1551882547-ff40c63fe5fa", "1542314831-068cd1dbfeeb", "1520250497591-112f2f40a3f4"],
  },
  "orbital-07": {
    category: "Space Systems Engineer",
    vibe: "orbital station modules, hard sci-fi HUD, uplink contact",
    name: "Commander Rhea Okonkwo",
    about: "1446776653964-20c1d3a81b06",
    projects: ["1446776653964-20c1d3a81b06", "1451187580459-43490279c0fa", "1614729939124-032f0b56c9ce", "1419242902214-272b3f66ee7a"],
  },
  "clockmakers-paradox": {
    category: "Interactive Storyteller",
    vibe: "brass clockwork chambers, time chapters as project beats",
    name: "Edmund Crowe",
    about: "1501139083538-0139583c060f",
    projects: ["1501139083538-0139583c060f", "1495360010541-f48722b34f7d", "1519681393784-d120267933ba", "1461360228754-6e81c08cd9ed"],
  },
  "archive-of-secrets": {
    category: "Investigative Designer",
    vibe: "classified dossiers, glass archives, editorial case files",
    name: "Iris Blackwell",
    about: "1481627834876-b7833e8f5570",
    projects: ["1481627834876-b7833e8f5570", "1456513080867-f25bc26597b2", "1524995998060-7e86a7cfff8f", "1507842217343-583bb7270b66"],
  },
  "museum-of-lost-futures": {
    category: "Speculative Futures Curator",
    vibe: "museum atrium exhibits, plaques as project writeups",
    name: "Dr. Solene Marchetti",
    about: "1554907984-15263bfd63bd",
    projects: ["1554907984-15263bfd63bd", "1578662996442-48f60103fc96", "1563089145-599997674d42", "1513475382585-d06e58bcb0e0"],
  },
  "the-last-train": {
    category: "Journey Narrative Designer",
    vibe: "endless train carriages, stops as milestones, nocturnal travel",
    name: "Marcus Hale",
    about: "1474487548417-37f1149fbc25",
    projects: ["1474487548417-37f1149fbc25", "1544620341-11cb2f7d73d4", "1469854523086-cc02fe5d8800", "1506905925346-21bda4d32df4"],
  },
};

const TEMPLATE_SHELLS = {
  elegance: { name: "Elegance", description: "Cream and amber, serif accents, generous whitespace.", order: 0 },
  writer: { name: "Writer", description: "Editorial monochrome for writers and essayists.", order: 1 },
  creative: { name: "Creative", description: "Bold motion-rich layout for designers and makers.", order: 2 },
  care: { name: "Care", description: "Soft clinical blues for doctors and clinics.", order: 3 },
  lumen: { name: "Lumen", description: "Light SaaS product portfolio.", order: 4 },
  pulse: { name: "Pulse", description: "High-energy developer portfolio.", order: 5 },
  reel: { name: "Reel", description: "Motion and video-first showcase.", order: 6 },
  nimbus: { name: "Nimbus", description: "Airy UX-focused portfolio.", order: 7 },
  nesh: { name: "Nesh", description: "Sharp frontend craft portfolio.", order: 8 },
  terminal: { name: "Terminal", description: "CLI-inspired developer portfolio.", order: 9 },
  voyage: { name: "Voyage", description: "Travel and photography journey.", order: 10 },
  atelier: { name: "Atelier", description: "Gallery-like architecture and design.", order: 11 },
  "forgotten-hotel": { name: "Forgotten Hotel", description: "Cinematic hotel check-in experience.", order: 20, isDarkMode: true },
  "orbital-07": { name: "Orbital 07", description: "Space-station walkthrough portfolio.", order: 21, isDarkMode: true },
  "clockmakers-paradox": { name: "Clockmaker's Paradox", description: "Brass clock chamber narrative.", order: 22, isDarkMode: true },
  "archive-of-secrets": { name: "Archive of Secrets", description: "Editorial scroll archive of case files.", order: 23, isDarkMode: true },
  "museum-of-lost-futures": { name: "Museum of Lost Futures", description: "Interactive museum atrium exhibits.", order: 24, isDarkMode: true },
  "the-last-train": { name: "The Last Train", description: "Endless train journey portfolio.", order: 25, isDarkMode: true },
};

function unsplash(id, w = 800) {
  return `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`;
}

function dicebear(seed) {
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

function slugify(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function demoEmail(machineName) {
  return `demo-${machineName}@${BRAND_DOMAIN}.demo`;
}

function demoSlug(machineName) {
  return `demo-${machineName}`.slice(0, 63);
}

function readJsonIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

async function loadDefaultPortfolio(machineName) {
  const file = path.join(
    process.cwd(),
    "src",
    "components",
    "templates",
    machineName,
    "defaultPortfolio.js"
  );
  if (!fs.existsSync(file)) return null;
  try {
    const mod = await import(pathToFileURL(file).href);
    return mod.defaultPortfolio || mod.default || null;
  } catch (err) {
    console.warn(`   ⚠  Could not load defaultPortfolio for ${machineName}: ${err.message}`);
    return null;
  }
}

function stripPortfolioMeta(data) {
  if (!data || typeof data !== "object") return {};
  const { id, _id, userId, templateId, createdAt, updatedAt, __v, ...rest } = data;
  return rest;
}

function applyThemeImages(portfolio, machineName, theme) {
  const seed = slugify(theme?.name || machineName);
  const next = structuredClone(portfolio);

  if (!next.profile) next.profile = {};
  next.profile.avatar = dicebear(seed);
  next.profile.email = demoEmail(machineName);

  if (!next.about) next.about = {};
  if (theme?.about) next.about.aboutImage = unsplash(theme.about, 900);

  if (Array.isArray(next.projects) && theme?.projects?.length) {
    next.projects = next.projects.map((p, i) => {
      const photo = theme.projects[i % theme.projects.length];
      return {
        ...p,
        thumbnail: unsplash(photo, 800),
        images: [unsplash(photo, 1200), unsplash(theme.projects[(i + 1) % theme.projects.length], 1200)],
      };
    });
  }

  if (Array.isArray(next.publications)) {
    next.publications = next.publications.map((pub, i) => ({
      ...pub,
      thumbnail: unsplash(theme?.projects?.[i % (theme.projects?.length || 1)] || theme?.about, 600),
    }));
  }

  if (Array.isArray(next.testimonials)) {
    next.testimonials = next.testimonials.map((t, i) => ({
      ...t,
      avatar: dicebear(`${seed}-t-${i}`),
    }));
  }

  if (!next.seo) next.seo = {};
  next.seo.ogImage = next.about?.aboutImage || unsplash(theme?.about || "1498050108023-c5249f4df085", 1200);

  next.status = "published";
  next.visibility = "public";
  return next;
}

function fallbackPortfolio(machineName, theme) {
  const name = theme?.name || "Demo Professional";
  const category = theme?.category || "Creative Professional";
  const projects = (theme?.projects || []).slice(0, 4).map((photo, i) => ({
    title: `${category.split(" ")[0]} Case ${i + 1}`,
    slug: `${machineName}-case-${i + 1}`,
    description: `A signature ${theme?.vibe || category} project showcasing craft and clarity.`,
    thumbnail: unsplash(photo, 800),
    images: [unsplash(photo, 1200)],
    category,
    client: "Studio Client",
    role: category,
    tags: category.split(" ").slice(0, 3),
    technologies: [],
    featured: i < 2,
    liveUrl: "https://example.com",
    githubUrl: "",
    startDate: `202${2 + i}-01-15`,
    endDate: `202${2 + i}-06-01`,
    order: i,
  }));

  return {
    title: `${name} — ${category}`,
    description: `Demo portfolio for the ${machineName} template.`,
    status: "published",
    visibility: "public",
    profile: {
      name,
      headline: category,
      tagline: `Work shaped by ${theme?.vibe || "craft and clarity"}.`,
      avatar: dicebear(slugify(name)),
      location: "Remote",
      email: demoEmail(machineName),
      phone: "+1 (555) 010-2000",
      website: `https://${demoSlug(machineName)}.example.com`,
      resumeUrl: "",
      availability: "Open to collaborations",
      languages: [
        { name: "English", level: "Native" },
        { name: "Spanish", level: "Conversational" },
      ],
    },
    about: {
      summary: `${name} builds work that feels inevitable for the ${category.toLowerCase()} craft.`,
      description: `${name} is a fictional demo identity for the ${machineName} template.\n\nThe portfolio content matches the template mood: ${theme?.vibe || category}.`,
      aboutImage: unsplash(theme?.about || "1498050108023-c5249f4df085", 900),
      yearsOfExperience: 8,
      highlights: [
        { text: "Award-winning projects", icon: "mdi:trophy" },
        { text: "Mentorship & workshops", icon: "mdi:account-group" },
        { text: "Published writing", icon: "mdi:book-open-page-variant" },
        { text: "Open to commissions", icon: "mdi:handshake" },
      ],
    },
    skills: [
      { name: "Strategy", level: "expert", category: "Core", icon: "mdi:compass", order: 0 },
      { name: "Craft", level: "expert", category: "Core", icon: "mdi:palette", order: 1 },
      { name: "Systems", level: "advanced", category: "Core", icon: "mdi:sitemap", order: 2 },
      { name: "Storytelling", level: "expert", category: "Core", icon: "mdi:book-open-variant", order: 3 },
      { name: "Research", level: "advanced", category: "Process", icon: "mdi:magnify", order: 4 },
      { name: "Collaboration", level: "expert", category: "Process", icon: "mdi:account-multiple", order: 5 },
    ],
    projects,
    publications: [
      {
        title: `Notes on ${category}`,
        publisher: "Studio Journal",
        author: name,
        url: "https://example.com",
        date: "2024-06-01",
        description: "A short essay on process and taste.",
        thumbnail: unsplash(theme?.about || "1455390582262-044cdead277a", 600),
        order: 0,
      },
    ],
    services: [
      { title: "Discovery", description: "Clarify goals and constraints.", price: "$2k", priceUnit: "project", ctaUrl: "#contact", icon: "mdi:magnify", order: 0 },
      { title: "Build", description: "Ship the core experience.", price: "$8k", priceUnit: "project", ctaUrl: "#contact", icon: "mdi:hammer-wrench", order: 1 },
      { title: "Retain", description: "Ongoing craft partnership.", price: "$3k", priceUnit: "month", ctaUrl: "#contact", icon: "mdi:calendar-check", order: 2 },
    ],
    experience: [
      {
        company: "Northstar Studio",
        role: category,
        location: "Remote",
        type: "Full-time",
        description: "Led signature projects from brief to launch.",
        achievements: ["Shipped 12+ client launches", "Built a reusable design/dev system"],
        startDate: "2021-03-01",
        endDate: "",
        currentlyWorking: true,
        order: 0,
      },
      {
        company: "Independent",
        role: "Consultant",
        location: "Remote",
        type: "Contract",
        description: "Short engagements for teams needing a sharp specialist.",
        achievements: ["Improved conversion on 4 product launches"],
        startDate: "2018-01-01",
        endDate: "2021-02-28",
        currentlyWorking: false,
        order: 1,
      },
    ],
    education: [
      {
        institution: "Royal College of Art",
        degree: "MA",
        field: "Communication Design",
        location: "London",
        startDate: "2014-09-01",
        endDate: "2016-06-30",
        grade: "Distinction",
        description: "Focus on narrative systems and spatial storytelling.",
        order: 0,
      },
    ],
    certifications: [
      { title: "Professional Certificate", issuer: "Industry Guild", issueDate: "2023-01-01", credentialUrl: "https://example.com", order: 0 },
    ],
    achievements: [
      { title: "Featured Work", organization: "Awwwards", description: "Site of the Day for an immersive case study.", date: "2024-03-12", order: 0 },
    ],
    testimonials: [
      {
        name: "Sam Ortiz",
        role: "Founder",
        company: "Harbor Labs",
        avatar: dicebear(`${slugify(name)}-t-0`),
        message: "Clear taste, calm process, and work that still feels sharp a year later.",
        rating: 5,
        order: 0,
      },
      {
        name: "Jules Kim",
        role: "Product Lead",
        company: "Northwind",
        avatar: dicebear(`${slugify(name)}-t-1`),
        message: "Made a complex brief feel inevitable. Highly recommend.",
        rating: 5,
        order: 1,
      },
    ],
    socialLinks: {
      github: "https://github.com/demo",
      linkedin: "https://linkedin.com/in/demo",
      twitter: "https://twitter.com/demo",
      instagram: "",
      youtube: "",
      dribbble: "",
      behance: "",
      medium: "",
      customLinks: [],
    },
    seo: {
      metaTitle: `${name} — ${category}`,
      metaDescription: `Demo portfolio for ${machineName}.`,
      keywords: `${category}, portfolio, demo`,
      ogTitle: name,
      ogDescription: `Demo portfolio for ${machineName}.`,
      ogImage: unsplash(theme?.about || "1498050108023-c5249f4df085", 1200),
    },
    navbar: {
      logoText: name.split(" ")[0],
      showCta: true,
      ctaLabel: "Get in Touch",
      ctaLinkType: "section",
      ctaSectionId: "contact",
    },
  };
}

async function generateWithOpenAi(machineName, theme, email) {
  const key = process.env.OPENAI_API_KEY;
  if (!key || SKIP_AI) return null;

  const prompt = `Return ONE JSON object only (no markdown) for a fictional portfolio demo.
Template: ${machineName}
Profession: ${theme.category}
Mood/vibe: ${theme.vibe}
Preferred name: ${theme.name}
Email: ${email}

Shape:
{
  "title": "string",
  "description": "string",
  "profile": { "name","headline","tagline","location","email","phone","website","resumeUrl","availability","languages":[{"name","level"}] },
  "about": { "summary","description","yearsOfExperience","highlights":[{"text","icon"}] },
  "skills": [{"name","level","category","icon"}],
  "projects": [{"title","slug","description","category","client","role","tags":[],"technologies":[{"name","icon"}],"liveUrl","githubUrl","caseStudy","featured","startDate","endDate"}],
  "publications": [{"title","publisher","author","url","date","description"}],
  "services": [{"title","description","price","priceUnit","ctaUrl","icon"}],
  "experience": [{"company","role","location","type","description","achievements":[],"startDate","endDate","currentlyWorking"}],
  "education": [{"institution","degree","field","location","startDate","endDate","grade","description"}],
  "certifications": [{"title","issuer","issueDate","expiryDate","credentialUrl"}],
  "achievements": [{"title","organization","description","date"}],
  "testimonials": [{"name","role","company","message","rating"}],
  "socialLinks": { "github","linkedin","twitter","instagram","youtube","dribbble","behance","medium","customLinks":[] },
  "seo": { "metaTitle","metaDescription","keywords","ogTitle","ogDescription" },
  "navbar": { "logoText","showCta","ctaLabel","ctaLinkType","ctaSectionId" }
}
Rules: cohesive fictional person; 8+ skills; 4 projects matching the vibe; dates YYYY-MM-DD; Iconify ids for icons; no image URLs.`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.7,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI ${res.status}: ${text.slice(0, 200)}`);
  }

  const json = await res.json();
  const rawText = json?.choices?.[0]?.message?.content || "";
  const match = rawText.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("AI returned no JSON");
  return JSON.parse(match[0]);
}

async function buildPortfolioData(machineName, theme) {
  const email = demoEmail(machineName);

  // Prefer AI text, then defaultPortfolio fixture, then static fallback.
  try {
    const ai = await generateWithOpenAi(machineName, theme, email);
    if (ai) {
      const normalized = {
        ...fallbackPortfolio(machineName, theme),
        ...ai,
        profile: { ...fallbackPortfolio(machineName, theme).profile, ...(ai.profile || {}), email },
        about: { ...fallbackPortfolio(machineName, theme).about, ...(ai.about || {}) },
        status: "published",
        visibility: "public",
      };
      return applyThemeImages(normalized, machineName, theme);
    }
  } catch (err) {
    console.warn(`   ⚠  AI skipped for ${machineName}: ${err.message}`);
  }

  const fixture = await loadDefaultPortfolio(machineName);
  if (fixture) {
    const base = {
      ...fallbackPortfolio(machineName, theme),
      ...stripPortfolioMeta(fixture),
      title: `${theme.name} — ${theme.category}`,
      description: `Demo portfolio for the ${machineName} template.`,
      profile: {
        ...fallbackPortfolio(machineName, theme).profile,
        ...(fixture.profile || {}),
        name: theme.name,
        headline: theme.category,
        email,
      },
    };
    return applyThemeImages(base, machineName, theme);
  }

  return applyThemeImages(fallbackPortfolio(machineName, theme), machineName, theme);
}

async function upsertTemplate(machineName) {
  const templatesDir = path.join(process.cwd(), "src", "components", "templates", machineName);
  const adminAdd = readJsonIfExists(path.join(templatesDir, "admin-add.json"));
  const manifest = readJsonIfExists(path.join(templatesDir, "manifest.json"));
  const shell = TEMPLATE_SHELLS[machineName] || {
    name: machineName.charAt(0).toUpperCase() + machineName.slice(1),
    description: "",
    order: 50,
  };

  const payload = {
    machineName,
    name: adminAdd?.name || shell.name,
    description: adminAdd?.description || shell.description || "",
    image: adminAdd?.image || `https://picsum.photos/seed/${machineName}/800/600`,
    order: adminAdd?.order ?? shell.order ?? 50,
    isDarkMode: Boolean(adminAdd?.isDarkMode ?? shell.isDarkMode),
  };

  const customizationSource = adminAdd?.manifest || manifest;
  if (customizationSource?.defaultCustomization) {
    payload.defaultCustomization = customizationSource.defaultCustomization;
    payload.customizationFields = customizationSource.customizationFields || [];
    payload.colorPresets = customizationSource.colorPresets || [];
  }

  const doc = await Template.findOneAndUpdate(
    { machineName },
    { $set: payload },
    { upsert: true, new: true }
  );
  return doc;
}

async function ensurePackages() {
  const paid = await Package.findOneAndUpdate(
    { slug: "paid" },
    {
      $set: {
        name: "Paid",
        slug: "paid",
        isTrial: false,
        description: "Full access to all features.",
        order: 1,
      },
    },
    { upsert: true, new: true }
  );
  await Package.findOneAndUpdate(
    { slug: "trial" },
    {
      $set: {
        name: "Trial",
        slug: "trial",
        isTrial: true,
        description: "Limited-time trial access.",
        order: 0,
      },
    },
    { upsert: true, new: true }
  );
  return paid;
}

async function upsertDemoAccount(templateDoc, paidPackageId) {
  const machineName = templateDoc.machineName;
  const theme = THEMES[machineName] || {
    category: "Creative Professional",
    vibe: templateDoc.description || machineName,
    name: templateDoc.name + " Demo",
    about: "1498050108023-c5249f4df085",
    projects: ["1498050108023-c5249f4df085", "1517694712202-14dd9538aa97", "1555066931-4365d14bab8c", "1461749280684-dccba630e2f6"],
  };

  const email = demoEmail(machineName);
  const slug = demoSlug(machineName);
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  let user = await User.findOne({ email }).select("+password");
  if (!user) {
    user = await User.create({
      name: theme.name,
      email,
      password: passwordHash,
      role: "user",
      packageId: paidPackageId,
      emailVerified: new Date(),
      isActive: true,
      image: dicebear(slugify(theme.name)),
    });
  } else {
    user.name = theme.name;
    user.password = passwordHash;
    user.packageId = paidPackageId;
    user.isActive = true;
    user.image = dicebear(slugify(theme.name));
    await user.save();
  }

  const portfolioData = await buildPortfolioData(machineName, theme);

  let portfolio = await Portfolio.findOne({ userId: user._id, deletedAt: null });
  if (!portfolio) {
    portfolio = await Portfolio.create({
      userId: user._id,
      templateId: templateDoc._id,
      ...portfolioData,
    });
  } else {
    Object.assign(portfolio, {
      ...portfolioData,
      templateId: templateDoc._id,
      userId: user._id,
    });
    await portfolio.save();
  }

  const domainString = `${slug}.${ROOT_HOST}`;
  let domain = await Domain.findOne({ slug, type: "subdomain" });
  if (!domain) {
    domain = await Domain.create({
      domain: domainString,
      slug,
      portfolioId: portfolio._id,
      userId: user._id,
      type: "subdomain",
      isPrimary: true,
      verified: true,
    });
  } else {
    domain.domain = domainString;
    domain.portfolioId = portfolio._id;
    domain.userId = user._id;
    domain.verified = true;
    domain.isPrimary = true;
    await domain.save();
  }

  return {
    email,
    slug,
    name: theme.name,
    url: `http://${slug}.${ROOT_DOMAIN}`,
  };
}

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error("❌  MONGODB_URI is not set in .env.local");
    process.exit(1);
  }

  console.log("\n🌱  Seeding demo accounts for templates\n");
  await connectDB();
  console.log("✅  Connected to MongoDB");

  const paid = await ensurePackages();
  let keys = listTemplateComponentKeys().filter((k) => k !== "test");
  if (ONLY.length) keys = keys.filter((k) => ONLY.includes(k));

  const results = [];
  for (const machineName of keys) {
    process.stdout.write(`→ ${machineName} … `);
    const template = await upsertTemplate(machineName);
    const account = await upsertDemoAccount(template, paid._id);
    results.push({ machineName, ...account });
    console.log(`ok (${account.email})`);
  }

  console.log("\n🎉  Demo accounts ready\n");
  console.log(`   Password for all: ${DEMO_PASSWORD}\n`);
  console.log("   Template".padEnd(28) + "Email".padEnd(48) + "Slug");
  console.log("   " + "-".repeat(100));
  for (const r of results) {
    console.log(`   ${r.machineName.padEnd(26)}${r.email.padEnd(48)}${r.slug}`);
  }
  console.log(`\n   Preview pattern: http://demo-<template>.${ROOT_DOMAIN}\n`);
  for (const r of results) {
    console.log(`   ${r.machineName}: ${r.url}`);
  }
  console.log("");

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("❌  Seed demos failed:", err);
  process.exit(1);
});
