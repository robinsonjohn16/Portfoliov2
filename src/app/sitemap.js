import { APP_CONFIG } from "@/lib/config";

// Only ever hit for the main marketing site — proxy.js rewrites /sitemap.xml
// on portfolio subdomains/custom domains to the dedicated portfolio-seo route.
const ROOT_HOST = APP_CONFIG.mainDomain.split(":")[0];

const MARKETING_PAGES = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/pricing", changeFrequency: "weekly", priority: 0.9 },
  { path: "/templates", changeFrequency: "weekly", priority: 0.9 },
  { path: "/demo", changeFrequency: "weekly", priority: 0.8 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/login", changeFrequency: "yearly", priority: 0.2 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/cookies", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap() {
  const base = `https://${ROOT_HOST}`;
  const now = new Date();
  return MARKETING_PAGES.map(({ path, changeFrequency, priority }) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
}
