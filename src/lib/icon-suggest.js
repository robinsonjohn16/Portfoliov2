/**
 * Suggest an Iconify icon id (e.g. "logos:react") from a human label like "React.js".
 * Uses a local alias map first, then Iconify search API.
 */

const ICON_ALIASES = {
  react: "logos:react",
  "react.js": "logos:react",
  reactjs: "logos:react",
  "next.js": "simple-icons:nextdotjs",
  nextjs: "simple-icons:nextdotjs",
  next: "simple-icons:nextdotjs",
  node: "logos:nodejs",
  "node.js": "logos:nodejs",
  nodejs: "logos:nodejs",
  javascript: "logos:javascript",
  js: "logos:javascript",
  typescript: "logos:typescript-icon",
  ts: "logos:typescript-icon",
  python: "logos:python",
  java: "logos:java",
  kotlin: "logos:kotlin-icon",
  swift: "logos:swift",
  go: "mdi:language-go",
  golang: "mdi:language-go",
  rust: "mdi:language-rust",
  php: "logos:php",
  ruby: "logos:ruby",
  rails: "logos:rails",
  "ruby on rails": "logos:rails",
  html: "logos:html-5",
  css: "logos:css-3",
  sass: "logos:sass",
  scss: "logos:sass",
  tailwind: "simple-icons:tailwindcss",
  tailwindcss: "simple-icons:tailwindcss",
  bootstrap: "logos:bootstrap",
  vue: "logos:vue",
  "vue.js": "logos:vue",
  nuxt: "logos:nuxt-icon",
  angular: "logos:angular-icon",
  svelte: "logos:svelte-icon",
  docker: "logos:docker-icon",
  kubernetes: "logos:kubernetes",
  aws: "logos:aws",
  azure: "logos:azure-icon",
  gcp: "logos:google-cloud",
  "google cloud": "logos:google-cloud",
  firebase: "logos:firebase",
  mongodb: "logos:mongodb-icon",
  mongo: "logos:mongodb-icon",
  postgresql: "logos:postgresql",
  postgres: "logos:postgresql",
  mysql: "logos:mysql-icon",
  redis: "logos:redis",
  graphql: "logos:graphql",
  figma: "logos:figma",
  sketch: "logos:sketch",
  photoshop: "logos:adobe-photoshop",
  illustrator: "logos:adobe-illustrator",
  github: "logos:github-icon",
  gitlab: "logos:gitlab",
  bitbucket: "logos:bitbucket",
  jira: "logos:jira",
  slack: "logos:slack-icon",
  notion: "logos:notion-icon",
  wordpress: "logos:wordpress-icon",
  shopify: "logos:shopify",
  stripe: "logos:stripe",
  express: "simple-icons:express",
  nestjs: "logos:nestjs",
  django: "logos:django-icon",
  flask: "simple-icons:flask",
  fastapi: "simple-icons:fastapi",
  spring: "logos:spring-icon",
  laravel: "logos:laravel",
  flutter: "logos:flutter",
  "react native": "logos:react",
  expo: "logos:expo-icon",
  android: "logos:android-icon",
  ios: "logos:apple",
  apple: "logos:apple",
  linux: "logos:linux-tux",
  ubuntu: "logos:ubuntu",
  nginx: "logos:nginx",
  vite: "logos:vitejs",
  webpack: "logos:webpack",
  prisma: "logos:prisma",
  supabase: "logos:supabase-icon",
  vercel: "logos:vercel-icon",
  netlify: "logos:netlify",
  terraform: "logos:terraform-icon",
  ansible: "logos:ansible",
  jenkins: "logos:jenkins-icon",
  cypress: "logos:cypress-icon",
  jest: "logos:jest",
  playwright: "logos:playwright",
  selenium: "logos:selenium",
  pandas: "simple-icons:pandas",
  numpy: "simple-icons:numpy",
  tensorflow: "logos:tensorflow",
  pytorch: "logos:pytorch-icon",
  openai: "simple-icons:openai",
  chatgpt: "simple-icons:openai",
  figjam: "logos:figma",
  communication: "mdi:account-voice",
  leadership: "mdi:account-group",
  teamwork: "mdi:account-group",
  design: "mdi:palette",
  ui: "mdi:palette-swatch",
  ux: "mdi:palette-swatch",
  agile: "mdi:chart-timeline-variant",
  scrum: "mdi:chart-timeline-variant",
  marketing: "mdi:bullhorn",
  sales: "mdi:chart-line",
  analytics: "mdi:chart-bar",
  seo: "mdi:search-web",
  writing: "mdi:pencil",
  content: "mdi:text-box",
  video: "mdi:video",
  photography: "mdi:camera",
  music: "mdi:music",
  finance: "mdi:finance",
  accounting: "mdi:calculator",
  excel: "mdi:microsoft-excel",
  powerpoint: "mdi:microsoft-powerpoint",
  word: "mdi:microsoft-word",
  office: "mdi:microsoft-office",
  // Companies & orgs
  google: "logos:google-icon",
  microsoft: "logos:microsoft-icon",
  meta: "logos:meta-icon",
  facebook: "logos:facebook",
  amazon: "logos:aws",
  apple: "logos:apple",
  netflix: "logos:netflix",
  spotify: "logos:spotify-icon",
  uber: "logos:uber-icon",
  airbnb: "logos:airbnb-icon",
  twitter: "logos:twitter",
  x: "simple-icons:x",
  linkedin: "logos:linkedin-icon",
  instagram: "logos:instagram-icon",
  youtube: "logos:youtube-icon",
  tiktok: "logos:tiktok-icon",
  snapchat: "logos:snapchat",
  pinterest: "logos:pinterest",
  reddit: "logos:reddit-icon",
  discord: "logos:discord-icon",
  twitch: "logos:twitch",
  paypal: "logos:paypal",
  coinbase: "logos:coinbase",
  ibm: "logos:ibm",
  oracle: "logos:oracle",
  sap: "logos:sap",
  salesforce: "logos:salesforce",
  adobe: "logos:adobe",
  intel: "logos:intel",
  nvidia: "logos:nvidia",
  amd: "logos:amd",
  dell: "logos:dell",
  hp: "logos:hp",
  samsung: "logos:samsung",
  sony: "logos:sony",
  tesla: "logos:tesla",
  spacex: "simple-icons:spacex",
  // Education & certs
  mit: "simple-icons:mit",
  harvard: "simple-icons:harvard",
  stanford: "simple-icons:stanford",
  oxford: "simple-icons:oxford",
  cambridge: "simple-icons:cambridge",
  coursera: "logos:coursera-icon",
  udemy: "logos:udemy-icon",
  edx: "logos:edx",
  "aws certified": "logos:aws",
  "google cloud certified": "logos:google-cloud",
  "microsoft certified": "logos:microsoft-icon",
  // Generic org types
  university: "mdi:school",
  college: "mdi:school",
  school: "mdi:school",
  startup: "mdi:rocket-launch",
  freelance: "mdi:account-tie",
  consulting: "mdi:briefcase-account",
  agency: "mdi:domain",
  nonprofit: "mdi:heart",
  government: "mdi:bank",
  hospital: "mdi:hospital-building",
  award: "mdi:trophy",
  hackathon: "mdi:code-braces",
  competition: "mdi:medal",
  scholarship: "mdi:school-outline",
  publication: "mdi:book-open-page-variant",
  patent: "mdi:certificate",
  // Project / link labels
  portfolio: "mdi:briefcase-outline",
  blog: "mdi:post-outline",
  website: "mdi:web",
  resume: "mdi:file-document-outline",
  cv: "mdi:file-document-outline",
  email: "mdi:email-outline",
  phone: "mdi:phone",
  telegram: "logos:telegram",
  whatsapp: "logos:whatsapp-icon",
  calendly: "simple-icons:calendly",
  behance: "logos:behance",
  dribbble: "logos:dribbble-icon",
  medium: "logos:medium-icon",
  devto: "logos:devdotto",
  stackoverflow: "logos:stackoverflow-icon",
  kaggle: "logos:kaggle-icon",
  leetcode: "simple-icons:leetcode",
};

const searchCache = new Map();

function normalizeLabel(label) {
  return String(label || "")
    .trim()
    .toLowerCase()
    .replace(/\.js$/i, "")
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function aliasLookup(normalized) {
  if (!normalized) return "";
  if (ICON_ALIASES[normalized]) return ICON_ALIASES[normalized];

  // Prefer longest key match so "tailwind css" → tailwind, not css
  let bestKey = "";
  let bestIcon = "";
  for (const [key, icon] of Object.entries(ICON_ALIASES)) {
    if (
      normalized === key ||
      normalized.includes(key) ||
      key.includes(normalized)
    ) {
      if (key.length > bestKey.length) {
        bestKey = key;
        bestIcon = icon;
      }
    }
  }
  return bestIcon;
}

/** Sync icon lookup for templates (alias map only — no network). */
export function resolveIconFromLabelSync(label) {
  return aliasLookup(normalizeLabel(label));
}

function pickBestSearchResult(icons, query) {
  if (!icons?.length) return "";
  const q = normalizeLabel(query);
  const scored = icons.map((id) => {
    const lower = id.toLowerCase();
    let score = 0;
    if (lower.startsWith("logos:")) score += 40;
    if (lower.startsWith("simple-icons:")) score += 35;
    if (lower.startsWith("mdi:")) score += 20;
    if (lower.includes(q.replace(/\s/g, ""))) score += 30;
    if (lower.includes(q.split(" ")[0])) score += 15;
    return { id, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.id || icons[0];
}

/**
 * @param {string} label - e.g. "React", "Node.js"
 * @returns {Promise<string>} Iconify id or empty string
 */
export async function suggestIconForLabel(label) {
  const normalized = normalizeLabel(label);
  if (!normalized) return "";

  const alias = aliasLookup(normalized);
  if (alias) return alias;

  if (searchCache.has(normalized)) return searchCache.get(normalized);

  try {
    const res = await fetch(
      `https://api.iconify.design/search?query=${encodeURIComponent(normalized)}&limit=32`
    );
    if (!res.ok) return "";
    const data = await res.json();
    const icons = Array.isArray(data?.icons) ? data.icons : [];
    const best = pickBestSearchResult(icons, normalized);
    searchCache.set(normalized, best);
    return best;
  } catch {
    return "";
  }
}

/** Normalize legacy string technologies to { name, icon } objects. */
export function normalizeTechnology(item) {
  if (typeof item === "string") return { name: item, icon: "" };
  return {
    name: item?.name ?? "",
    icon: item?.icon ?? "",
  };
}

export function normalizeTechnologies(list) {
  if (!Array.isArray(list)) return [];
  return list.map(normalizeTechnology).filter((t) => t.name);
}

/** Normalize legacy string highlights to { text, icon } objects. */
export function normalizeHighlight(item) {
  if (typeof item === "string") return { text: item, icon: "" };
  return {
    text: item?.text ?? "",
    icon: item?.icon ?? "",
  };
}

export function normalizeHighlights(list) {
  if (!Array.isArray(list)) return [];
  return list.map(normalizeHighlight).filter((h) => h.text);
}
