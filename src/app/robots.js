import { APP_CONFIG } from "@/lib/config";

// Only ever hit for the main marketing site — proxy.js rewrites /robots.txt
// on portfolio subdomains/custom domains to the dedicated portfolio-seo route.
const ROOT_HOST = APP_CONFIG.mainDomain.split(":")[0];

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/api/",
        "/login",
        "/verify-email",
        "/preview",
        "/confirm-delete-portfolio",
        "/edit",
      ],
    },
    sitemap: `https://${ROOT_HOST}/sitemap.xml`,
  };
}
