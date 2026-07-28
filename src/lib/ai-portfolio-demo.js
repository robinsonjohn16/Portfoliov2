import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { LIVE_SECTION_IDS } from "@/lib/portfolio-sections";
import { resolveIconFromLabelSync } from "@/lib/icon-suggest";

export const PORTFOLIO_DEMO_CATEGORIES = [
  "Full-Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "UI/UX Designer",
  "Graphic Designer",
  "Photographer",
  "Content Writer",
  "Marketing Specialist",
  "Data Scientist",
  "DevOps Engineer",
  "Product Manager",
  "Video Editor",
  "Architect",
  "Consultant",
];

const AI_SCHEMA = `Return ONE JSON object only (no markdown, no code fence) matching this shape exactly:

{
  "title": "string — portfolio page title",
  "description": "string — short meta description, max 200 chars",
  "profile": {
    "name": "string — fictional full name",
    "headline": "string — professional title matching the category",
    "tagline": "string — one-line value proposition",
    "location": "string",
    "email": "string — use provided email if given, else realistic demo email",
    "phone": "string",
    "website": "string — https URL",
    "resumeUrl": "string — https URL or empty",
    "availability": "string — e.g. Open to work",
    "languages": [{ "name": "string", "level": "string" }]
  },
  "about": {
    "summary": "string — 2-3 sentences",
    "description": "string — 2 paragraphs separated by \\n\\n",
    "yearsOfExperience": number,
    "highlights": [{ "text": "string", "icon": "string — Iconify id like mdi:rocket-launch or lucide icon name" }]
  },
  "skills": [{ "name": "string", "level": "beginner|intermediate|advanced|expert", "category": "string", "icon": "string — Iconify id e.g. logos:react" }],
  "projects": [{
    "title": "string", "slug": "string — kebab-case", "description": "string",
    "category": "string", "client": "string", "role": "string",
    "tags": ["string"], "technologies": [{ "name": "string", "icon": "string — Iconify id" }],
    "liveUrl": "string", "githubUrl": "string", "caseStudy": "string",
    "featured": boolean, "startDate": "YYYY-MM-DD", "endDate": "YYYY-MM-DD or empty"
  }],
  "publications": [{ "title": "string", "publisher": "string", "author": "string", "url": "string", "date": "YYYY-MM-DD", "description": "string" }],
  "services": [{ "title": "string", "description": "string", "price": "string", "priceUnit": "string", "ctaUrl": "#contact", "icon": "string — Iconify id" }],
  "experience": [{
    "company": "string", "role": "string", "location": "string", "type": "Full-time|Part-time|Contract|Freelance",
    "description": "string", "achievements": ["string"],
    "startDate": "YYYY-MM-DD", "endDate": "YYYY-MM-DD or empty", "currentlyWorking": boolean
  }],
  "education": [{
    "institution": "string", "degree": "string", "field": "string", "location": "string",
    "startDate": "YYYY-MM-DD", "endDate": "YYYY-MM-DD", "grade": "string",
    "description": "string — single paragraph string, NOT an array"
  }],
  "certifications": [{ "title": "string", "issuer": "string", "issueDate": "YYYY-MM-DD", "expiryDate": "YYYY-MM-DD or empty", "credentialUrl": "string" }],
  "achievements": [{ "title": "string", "organization": "string", "description": "string", "date": "YYYY-MM-DD" }],
  "testimonials": [{ "name": "string", "role": "string", "company": "string", "message": "string", "rating": number 1-5 }],
  "socialLinks": {
    "github": "string", "linkedin": "string", "twitter": "string",
    "instagram": "string", "youtube": "string", "dribbble": "string", "behance": "string", "medium": "string",
    "customLinks": [{ "label": "string", "url": "string", "icon": "string — Iconify id" }]
  },
  "seo": {
    "metaTitle": "string", "metaDescription": "string", "keywords": "string",
    "ogTitle": "string", "ogDescription": "string"
  },
  "navbar": {
    "logoText": "string — usually first name or brand",
    "showCta": true,
    "ctaLabel": "Get in Touch",
    "ctaLinkType": "section",
    "ctaSectionId": "contact"
  }
}

Rules:
- Generate realistic fictional demo content tailored to the profession/category.
- Include at least: 10 skills, 4 projects, 2 publications (if relevant to category, else 1), 4 services, 3 experience entries, 1 education, 2 certifications, 2 achievements, 3 testimonials.
- Use Iconify icon ids for skill/project/service icons (logos:*, mdi:*, simple-icons:*).
- Dates must be ISO YYYY-MM-DD strings.
- education.description is a STRING not array.
- Do not include image URLs — they will be added server-side.
- Keep all text professional and cohesive for one fictional person.`;

function slugify(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function dicebear(seed) {
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

function picsum(seed, w = 800, h = 600) {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;
}

function withOrder(list, mapper) {
  if (!Array.isArray(list)) return [];
  return list.map((item, idx) => mapper(item, idx));
}

function resolveIcon(icon, label) {
  const raw = String(icon || "").trim();
  if (raw.includes(":")) return raw;
  return resolveIconFromLabelSync(label || raw) || raw;
}

function parsePeriod(period) {
  if (!period || typeof period !== "string") return { startDate: "", endDate: "" };
  const parts = period.split(/[–—-]/).map((p) => p.trim());
  return { startDate: parts[0] || "", endDate: parts[1] || "" };
}

export function normalizeAiPortfolioDemo(raw, { category, userEmail, userName, seed }) {
  const baseSeed = seed || slugify(raw?.profile?.name || category || "demo");
  const profileName = String(raw?.profile?.name || userName || "Demo Professional").trim();

  const profile = {
    name: profileName,
    headline: String(raw?.profile?.headline || category).trim(),
    tagline: String(raw?.profile?.tagline || "").trim(),
    avatar: dicebear(baseSeed),
    logo: null,
    location: String(raw?.profile?.location || "").trim(),
    email: String(raw?.profile?.email || userEmail || "").trim(),
    phone: String(raw?.profile?.phone || "").trim(),
    website: String(raw?.profile?.website || "").trim(),
    resumeUrl: String(raw?.profile?.resumeUrl || "").trim(),
    availability: String(raw?.profile?.availability || "Open to work").trim(),
    languages: Array.isArray(raw?.profile?.languages)
      ? raw.profile.languages.map((l) => ({
          name: String(l?.name || "").trim(),
          level: String(l?.level || "").trim(),
        }))
      : [],
  };

  const about = {
    summary: String(raw?.about?.summary || "").trim(),
    description: String(raw?.about?.description || "").trim(),
    aboutImage: picsum(`${baseSeed}-about`, 900, 700),
    highlights: withOrder(raw?.about?.highlights, (h, i) => ({
      text: String(h?.text || h || "").trim(),
      icon: resolveIcon(h?.icon, h?.text || h),
      order: i,
    })).filter((h) => h.text),
    yearsOfExperience:
      typeof raw?.about?.yearsOfExperience === "number"
        ? raw.about.yearsOfExperience
        : Number(raw?.about?.yearsOfExperience) || 5,
  };

  const skills = withOrder(raw?.skills, (s, i) => ({
    name: String(s?.name || "").trim(),
    level: String(s?.level || "intermediate").trim(),
    category: String(s?.category || "General").trim(),
    icon: resolveIcon(s?.icon, s?.name),
    order: i,
  })).filter((s) => s.name);

  const projects = withOrder(raw?.projects, (p, i) => {
    const slug = slugify(p?.slug || p?.title || `project-${i}`);
    return {
      title: String(p?.title || "").trim(),
      slug,
      description: String(p?.description || "").trim(),
      thumbnail: picsum(`${baseSeed}-proj-${slug}`, 800, 500),
      images: [picsum(`${baseSeed}-proj-${slug}-a`, 1200, 800), picsum(`${baseSeed}-proj-${slug}-b`, 1200, 800)],
      category: String(p?.category || category).trim(),
      client: String(p?.client || "").trim(),
      role: String(p?.role || "").trim(),
      mediaType: "",
      videoUrl: "",
      externalUrl: String(p?.liveUrl || p?.externalUrl || "").trim(),
      tags: Array.isArray(p?.tags) ? p.tags.map((t) => String(t).trim()).filter(Boolean) : [],
      technologies: withOrder(p?.technologies, (t) => ({
        name: String(t?.name || t || "").trim(),
        icon: resolveIcon(t?.icon, t?.name || t),
      })).filter((t) => t.name),
      liveUrl: String(p?.liveUrl || "").trim(),
      githubUrl: String(p?.githubUrl || "").trim(),
      caseStudy: String(p?.caseStudy || "").trim(),
      featured: Boolean(p?.featured),
      startDate: String(p?.startDate || "").trim(),
      endDate: String(p?.endDate || "").trim(),
      order: i,
    };
  }).filter((p) => p.title);

  const publications = withOrder(raw?.publications, (pub, i) => ({
    title: String(pub?.title || "").trim(),
    publisher: String(pub?.publisher || "").trim(),
    author: String(pub?.author || profileName).trim(),
    url: String(pub?.url || "").trim(),
    date: String(pub?.date || "").trim(),
    description: String(pub?.description || "").trim(),
    thumbnail: picsum(`${baseSeed}-pub-${i}`, 600, 400),
    order: i,
  })).filter((p) => p.title);

  const services = withOrder(raw?.services, (s, i) => ({
    title: String(s?.title || "").trim(),
    description: String(s?.description || "").trim(),
    price: String(s?.price ?? "").trim(),
    priceUnit: String(s?.priceUnit || "").trim(),
    ctaUrl: String(s?.ctaUrl || "#contact").trim(),
    icon: resolveIcon(s?.icon, s?.title),
    order: i,
  })).filter((s) => s.title);

  const experience = withOrder(raw?.experience, (exp, i) => {
    const period = parsePeriod(exp?.period);
    return {
      company: String(exp?.company || "").trim(),
      role: String(exp?.role || exp?.title || "").trim(),
      logo: "",
      location: String(exp?.location || "").trim(),
      type: String(exp?.type || "Full-time").trim(),
      description: String(exp?.description || "").trim(),
      achievements: Array.isArray(exp?.achievements)
        ? exp.achievements.map((a) => String(a).trim()).filter(Boolean)
        : [],
      startDate: String(exp?.startDate || period.startDate || "").trim(),
      endDate: String(exp?.endDate || period.endDate || "").trim(),
      currentlyWorking: Boolean(exp?.currentlyWorking),
      order: i,
    };
  }).filter((e) => e.company && e.role);

  const education = withOrder(raw?.education, (ed, i) => {
    const period = parsePeriod(ed?.period);
    const details = ed?.details;
    const description =
      typeof details === "string"
        ? details.trim()
        : String(ed?.description || "").trim();
    return {
      institution: String(ed?.institution || ed?.school || "").trim(),
      logo: "",
      degree: String(ed?.degree || "").trim(),
      field: String(ed?.field || "").trim(),
      location: String(ed?.location || "").trim(),
      startDate: String(ed?.startDate || period.startDate || "").trim(),
      endDate: String(ed?.endDate || period.endDate || "").trim(),
      grade: String(ed?.grade || "").trim(),
      description,
      order: i,
    };
  }).filter((e) => e.institution);

  const certifications = withOrder(raw?.certifications, (c, i) => ({
    title: String(c?.title || "").trim(),
    issuer: String(c?.issuer || "").trim(),
    logo: "",
    issueDate: String(c?.issueDate || "").trim(),
    expiryDate: String(c?.expiryDate || "").trim(),
    credentialUrl: String(c?.credentialUrl || "").trim(),
    order: i,
  })).filter((c) => c.title);

  const achievements = withOrder(raw?.achievements, (a, i) => ({
    title: String(a?.title || "").trim(),
    organization: String(a?.organization || "").trim(),
    description: String(a?.description || "").trim(),
    date: String(a?.date || "").trim(),
    order: i,
  })).filter((a) => a.title);

  const testimonials = withOrder(raw?.testimonials, (t, i) => ({
    name: String(t?.name || "").trim(),
    role: String(t?.role || "").trim(),
    company: String(t?.company || "").trim(),
    avatar: dicebear(`${baseSeed}-t-${i}`),
    message: String(t?.message || "").trim(),
    rating: typeof t?.rating === "number" ? Math.min(5, Math.max(1, t.rating)) : 5,
    order: i,
  })).filter((t) => t.name && t.message);

  const social = raw?.socialLinks || {};
  const socialLinks = {
    github: String(social.github || "").trim(),
    linkedin: String(social.linkedin || "").trim(),
    twitter: String(social.twitter || "").trim(),
    instagram: String(social.instagram || "").trim(),
    youtube: String(social.youtube || "").trim(),
    dribbble: String(social.dribbble || "").trim(),
    behance: String(social.behance || "").trim(),
    medium: String(social.medium || "").trim(),
    customLinks: Array.isArray(social.customLinks)
      ? social.customLinks.map((link) => ({
          label: String(link?.label || "").trim(),
          url: String(link?.url || "").trim(),
          icon: resolveIcon(link?.icon, link?.label),
        })).filter((l) => l.label && l.url)
      : [],
  };

  const seo = {
    metaTitle: String(raw?.seo?.metaTitle || raw?.title || `${profileName} — ${category}`).trim(),
    metaDescription: String(raw?.seo?.metaDescription || raw?.description || about.summary).trim().slice(0, 300),
    keywords: String(raw?.seo?.keywords || `${category}, portfolio, ${profileName}`).trim(),
    ogTitle: String(raw?.seo?.ogTitle || raw?.title || profileName).trim(),
    ogDescription: String(raw?.seo?.ogDescription || about.summary).trim().slice(0, 300),
  };

  const navbarRaw = raw?.navbar || {};
  const navbar = {
    logoText: String(navbarRaw.logoText || profileName.split(" ")[0] || profileName).trim(),
    logoLinkType: "section",
    logoSectionId: "hero",
    logoHref: "",
    logoOpenInNewTab: false,
    showCta: navbarRaw.showCta !== false,
    ctaLabel: String(navbarRaw.ctaLabel || "Get in Touch").trim(),
    ctaLinkType: String(navbarRaw.ctaLinkType || "section").trim(),
    ctaSectionId: String(navbarRaw.ctaSectionId || "contact").trim(),
    ctaHref: "",
    ctaOpenInNewTab: false,
    useCustomItems: false,
    items: [],
  };

  return {
    title: String(raw?.title || `${profileName} — ${category}`).trim().slice(0, 200),
    description: String(raw?.description || about.summary).trim().slice(0, 500),
    status: "published",
    visibility: "public",
    profile,
    about,
    skills,
    projects,
    publications,
    services,
    experience,
    education,
    certifications,
    achievements,
    testimonials,
    socialLinks,
    seo,
    navbar,
    sectionVisibility: Object.fromEntries(LIVE_SECTION_IDS.map((id) => [id, true])),
    sectionOrder: [...LIVE_SECTION_IDS],
  };
}

export async function generatePortfolioDemoWithAi({ category, userEmail, userName }) {
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey) {
    throw new Error("AI service is not configured. Set OPENAI_API_KEY.");
  }

  const model = new ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature: 0.7,
    openAIApiKey: openaiKey,
  });

  const prompt = `${AI_SCHEMA}

Profession / category: ${category}
${userEmail ? `Use this email for profile.email if appropriate: ${userEmail}` : ""}
${userName ? `Optional real name hint (you may use a different fictional name): ${userName}` : ""}

Generate complete cohesive demo portfolio JSON now.`;

  const response = await model.invoke([new HumanMessage(prompt)]);
  const rawText = typeof response.content === "string" ? response.content : "";
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("AI did not return valid JSON.");
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonMatch[0]);
  } catch {
    throw new Error("Failed to parse AI response as JSON.");
  }

  const seed = slugify(`${category}-${parsed?.profile?.name || userName || "demo"}`);
  return normalizeAiPortfolioDemo(parsed, { category, userEmail, userName, seed });
}
