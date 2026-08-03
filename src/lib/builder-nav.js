import {
  LayoutDashboard,
  LayoutTemplate,
  Palette,
  User,
  FolderKanban,
  Sparkles,
  Award,
  BookOpen,
  MessageSquare,
  Phone,
  Send,
  Inbox,
  PanelTop,
  BarChart3,
  BadgeDollarSign,
  Settings,
  FileText,
} from "lucide-react";

/**
 * Builder sidebar IA.
 * Use `children` for collapsible folders (e.g. Contact).
 * Visual editor lives in the top bar only — not in the sidebar.
 */
export const BUILDER_NAV_GROUPS = [
  {
    id: "home",
    title: null,
    items: [
      { id: "overview", path: "/dashboard/overview", label: "Dashboard", icon: LayoutDashboard, match: ["/dashboard", "/dashboard/overview"] },
      {
        id: "plans",
        path: "/dashboard/billing",
        label: "Plans & pricing",
        icon: BadgeDollarSign,
        match: ["/dashboard/billing", "/dashboard/pricing"],
        plansNav: true,
      },
    ],
  },
  {
    id: "content",
    title: "Content",
    items: [
      { id: "profile", path: "/dashboard/portfolio/profile", label: "Profile & skills", icon: User, match: ["/dashboard/portfolio/profile", "/dashboard/portfolio/about", "/dashboard/portfolio/experience", "/dashboard/portfolio/education"] },
      { id: "resume", path: "/dashboard/portfolio/resume", label: "Resume", icon: FileText },
      { id: "projects", path: "/dashboard/portfolio/projects", label: "Projects", icon: FolderKanban },
      { id: "services", path: "/dashboard/portfolio/services", label: "Services", icon: Sparkles },
      { id: "publications", path: "/dashboard/portfolio/publications", label: "Publications", icon: BookOpen },
      { id: "certifications", path: "/dashboard/portfolio/certifications", label: "Credentials", icon: Award },
      { id: "testimonials", path: "/dashboard/portfolio/testimonials", label: "Testimonials", icon: MessageSquare },
      {
        id: "contact-folder",
        label: "Contact",
        icon: Phone,
        children: [
          { id: "contact", path: "/dashboard/portfolio/contact", label: "Links", icon: Phone, contactTab: "links" },
          { id: "contact-form", path: "/dashboard/portfolio/contact?tab=form", label: "Contact form", icon: Send, contactTab: "form" },
          { id: "enquiries", path: "/dashboard/portfolio/contact?tab=enquiries", label: "Enquiries", icon: Inbox, contactTab: "enquiries" },
        ],
      },
      { id: "navbar", path: "/dashboard/portfolio/navbar", label: "Site menu", icon: PanelTop, match: ["/dashboard/portfolio/navbar", "/dashboard/portfolio/sections"] },
    ],
  },
  {
    id: "grow",
    title: "Grow",
    items: [
      { id: "analytics", path: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    id: "build",
    title: "Build",
    items: [
      { id: "templates", path: "/dashboard/templates", label: "Templates", icon: LayoutTemplate },
      { id: "customize", path: "/dashboard/customize", label: "Customization", icon: Palette },
    ],
  },
  {
    id: "account",
    title: "Account",
    items: [
      { id: "settings", path: "/dashboard/profile", label: "Settings", icon: Settings, exact: true },
    ],
  },
];

/** Page meta for crumb / title / subtitle (HTML Builder App). */
export const BUILDER_PAGE_META = {
  "/dashboard/editor": {
    crumb: "BUILD",
    title: "Visual editor",
    subtitle: "Drag blocks, edit copy in place, and let AI rewrite any section. Everything autosaves.",
  },
  "/dashboard/templates": {
    crumb: "BUILD",
    title: "Templates",
    subtitle: "Start from a layout built for your discipline. Switch any time — your content stays.",
  },
  "/dashboard/customize": {
    crumb: "BUILD",
    title: "Customization",
    subtitle: "Palette, type, corner radius, and glass depth. Preview updates as you tune.",
  },
  "/dashboard/portfolio/profile": {
    crumb: "CONTENT",
    title: "Profile & skills",
    subtitle: "Identity, bio, skills, experience, and education — one screen.",
  },
  "/dashboard/portfolio/about": {
    crumb: "CONTENT",
    title: "Profile & skills",
    subtitle: "Identity, bio, skills, experience, and education — one screen.",
  },
  "/dashboard/portfolio/experience": {
    crumb: "CONTENT",
    title: "Profile & skills",
    subtitle: "Identity, bio, skills, experience, and education — one screen.",
  },
  "/dashboard/portfolio/education": {
    crumb: "CONTENT",
    title: "Profile & skills",
    subtitle: "Identity, bio, skills, experience, and education — one screen.",
  },
  "/dashboard/portfolio/resume": {
    crumb: "CONTENT",
    title: "Resume",
    subtitle: "Upload your own CV or build one automatically from your portfolio.",
  },
  "/dashboard/portfolio/projects": {
    crumb: "CONTENT",
    title: "Projects",
    subtitle: "Case studies and shots that show your best work.",
  },
  "/dashboard/portfolio/projects/new": {
    crumb: "CONTENT",
    title: "New project",
    subtitle: "Add a case study with cover, story, and links.",
  },
  "/dashboard/portfolio/services": {
    crumb: "CONTENT",
    title: "Services",
    subtitle: "What clients can hire you for — rates and timelines on your site.",
  },
  "/dashboard/portfolio/services/new": {
    crumb: "CONTENT",
    title: "New service",
    subtitle: "Define an offering with pricing, timeline, and booking link.",
  },
  "/dashboard/portfolio/publications": {
    crumb: "CONTENT",
    title: "Publications",
    subtitle: "Articles, papers, and written work shown on your portfolio.",
  },
  "/dashboard/portfolio/certifications": {
    crumb: "CONTENT",
    title: "Credentials",
    subtitle: "Certifications and achievements that back up your expertise.",
  },
  "/dashboard/portfolio/testimonials": {
    crumb: "CONTENT",
    title: "Testimonials",
    subtitle: "Client and colleague reviews that build trust on your site.",
  },
  "/dashboard/portfolio/contact": {
    crumb: "CONTENT",
    title: "Contact",
    subtitle: "Links, inquiry form, and inbox — how people reach you.",
  },
  "/dashboard/portfolio/contact-form": {
    crumb: "CONTENT",
    title: "Contact form",
    subtitle: "Build the inquiry form visitors submit on your portfolio.",
  },
  "/dashboard/portfolio/contact-form/enquiries": {
    crumb: "CONTENT",
    title: "Enquiries",
    subtitle: "Messages submitted through your contact form.",
  },
  "/dashboard/portfolio/navbar": {
    crumb: "CONTENT",
    title: "Site menu",
    subtitle: "Menu links, logo & CTA, plus which sections show and in what order.",
  },
  "/dashboard/portfolio/sections": {
    crumb: "CONTENT",
    title: "Site menu",
    subtitle: "Menu links, logo & CTA, plus which sections show and in what order.",
  },
  "/dashboard/portfolio": {
    crumb: "CONTENT",
    title: "My Portfolio",
    subtitle: "Jump into any section to edit content for your live site.",
  },
  "/dashboard/analytics": {
    crumb: "GROW",
    title: "Analytics",
    subtitle: "Who visits your portfolio, what they open, and which projects turn into conversations.",
  },
  "/dashboard/domains": {
    crumb: "GROW",
    title: "Domain & SEO",
    subtitle: "Pick your address, connect a custom domain, and control how you appear in search.",
  },
  "/dashboard/billing": {
    crumb: "ACCOUNT",
    title: "Plans & billing",
    subtitle: "Choose a plan or manage your subscription, usage, and invoices.",
  },
  "/dashboard/pricing": {
    crumb: "ACCOUNT",
    title: "Plans & pricing",
    subtitle: "Upgrade for unlimited AI generations, premium templates, and client-ready case studies.",
  },
  "/dashboard/profile": {
    crumb: "ACCOUNT",
    title: "Settings",
    subtitle: "Account details, password, and danger zone.",
  },
  "/dashboard/overview": {
    crumb: "HOME",
    title: "Dashboard",
    subtitle: "Your portfolio at a glance — progress, shortcuts, and what’s live.",
  },
  "/dashboard": {
    crumb: "HOME",
    title: "Dashboard",
    subtitle: "Your portfolio at a glance — progress, shortcuts, and what’s live.",
  },
  "/dashboard/admin": {
    crumb: "ADMIN",
    title: "Admin",
    subtitle: "Ops hub — portfolios, templates, users, and system config.",
  },
  "/dashboard/admin/checker": {
    crumb: "ADMIN",
    title: "Portfolio checker",
    subtitle: "Completeness across user portfolios — missing sections and launch steps.",
  },
  "/dashboard/admin/portfolios": {
    crumb: "ADMIN",
    title: "Portfolios",
    subtitle: "Browse active sites or restore soft-deleted portfolios.",
  },
  "/dashboard/admin/templates": {
    crumb: "ADMIN",
    title: "Template setup",
    subtitle: "Manifests, presets, and Ready / Incomplete status for each template.",
  },
  "/dashboard/admin/settings": {
    crumb: "ADMIN",
    title: "System settings",
    subtitle: "Trial length and other app-wide SysConfig values.",
  },
};

/** Whether a nav item should show as active for the current pathname (+ optional search). */
export function isBuilderNavActive(item, pathname, search = "") {
  const normalized = (pathname || "").replace(/\/$/, "") || "/";
  const params = new URLSearchParams(
    typeof search === "string" && search.startsWith("?") ? search.slice(1) : search || ""
  );

  // Contact hub tabs share one route; active state follows ?tab=
  if (item.contactTab) {
    const onContact =
      normalized === "/dashboard/portfolio/contact" ||
      normalized.startsWith("/dashboard/portfolio/contact-form");
    if (!onContact) return false;
    const tab = params.get("tab") || (normalized.includes("enquiries") ? "enquiries" : normalized.includes("contact-form") ? "form" : "links");
    return tab === item.contactTab;
  }

  if (item.editorLink) {
    return normalized === "/dashboard/editor" || normalized.startsWith("/dashboard/editor");
  }

  if (Array.isArray(item.match) && item.match.length) {
    return item.match.some((m) => {
      const base = m.replace(/\/$/, "");
      if (base === "/dashboard") return normalized === "/dashboard" || normalized === "/dashboard/overview";
      return normalized === base || normalized.startsWith(`${base}/`);
    });
  }

  if (!item.path) return false;
  const base = item.path.split("?")[0].replace(/\/$/, "");

  if (item.exact || base === "/dashboard/profile") {
    return normalized === base;
  }

  if (base === "/dashboard/overview") {
    return normalized === "/dashboard" || normalized === "/dashboard/overview";
  }

  return normalized === base || normalized.startsWith(`${base}/`);
}

export function getBuilderPageMeta(pathname) {
  const normalized = (pathname || "").replace(/\/$/, "") || "/";
  if (BUILDER_PAGE_META[normalized]) return BUILDER_PAGE_META[normalized];
  const keys = Object.keys(BUILDER_PAGE_META).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (normalized.startsWith(`${key}/`) || normalized === key) {
      return BUILDER_PAGE_META[key];
    }
  }
  return { crumb: "BUILDER", title: "Builder", subtitle: "" };
}

export function resolveEditorPath(portfolioId) {
  if (!portfolioId) return "/dashboard/editor";
  return `/dashboard/editor?id=${portfolioId}`;
}
