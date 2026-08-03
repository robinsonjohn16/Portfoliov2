/**
 * Resume block registry — one entry per block type.
 *
 * Two families:
 *  - "bound"  blocks read live portfolio data via `sourceKey` (see seed.js / render.js).
 *  - "free"   blocks carry their own content entirely in `props`.
 *
 * `icon` is a lucide-react component NAME (string), not an import — this file
 * stays dependency-free so it can be required from a plain `node` script.
 */

export const DEFAULT_PAGE = {
  size: "a4",
  margin: 18,
  columns: 2,
  sidebarWidth: 32,
  sidebarSide: "left",
};

export const DEFAULT_THEME = {
  accent: "#2563eb",
  ink: "#0f172a",
  muted: "#64748b",
  fontFamily: "system",
  fontSize: 10.5,
  lineHeight: 1.45,
  headingCase: "none",
};

export const RESUME_BLOCKS = {
  header: {
    type: "header",
    label: "Header",
    family: "bound",
    icon: "User",
    defaultArea: "main",
    sourceKey: "profile",
    defaultProps: {
      showEmail: true,
      showPhone: true,
      showLocation: true,
      showWebsite: true,
      showAvailability: false,
    },
  },
  summary: {
    type: "summary",
    label: "Summary",
    family: "bound",
    icon: "FileText",
    defaultArea: "main",
    sourceKey: "about",
    defaultProps: { title: "Summary" },
  },
  experience: {
    type: "experience",
    label: "Experience",
    family: "bound",
    icon: "Briefcase",
    defaultArea: "main",
    sourceKey: "experience",
    defaultProps: {
      title: "Experience",
      showDates: true,
      showLocation: true,
      bulletStyle: "dot",
      maxItems: 0, // 0 = all
      descriptionMode: "bullets", // "bullets" | "paragraph"
    },
  },
  education: {
    type: "education",
    label: "Education",
    family: "bound",
    icon: "GraduationCap",
    defaultArea: "main",
    sourceKey: "education",
    defaultProps: {
      title: "Education",
      showDates: true,
      showLocation: true,
      showGrade: true,
      maxItems: 0,
    },
  },
  skills: {
    type: "skills",
    label: "Skills",
    family: "bound",
    icon: "Sparkles",
    defaultArea: "sidebar",
    sourceKey: "skills",
    defaultProps: {
      title: "Skills",
      groupByCategory: true,
      layout: "inline", // "inline" | "list" | "bars"
    },
  },
  projects: {
    type: "projects",
    label: "Projects",
    family: "bound",
    icon: "FolderKanban",
    defaultArea: "main",
    sourceKey: "projects",
    defaultProps: {
      title: "Projects",
      showDescription: true,
      showTech: true,
      showLinks: true,
      maxItems: 0,
    },
  },
  certifications: {
    type: "certifications",
    label: "Certifications",
    family: "bound",
    icon: "Award",
    defaultArea: "main",
    sourceKey: "certifications",
    defaultProps: {
      title: "Certifications",
      showIssuer: true,
      showIssueDate: true,
      maxItems: 0,
    },
  },
  achievements: {
    type: "achievements",
    label: "Achievements",
    family: "bound",
    icon: "Trophy",
    defaultArea: "main",
    sourceKey: "achievements",
    defaultProps: { title: "Achievements", showDate: true, maxItems: 0 },
  },
  publications: {
    type: "publications",
    label: "Publications",
    family: "bound",
    icon: "BookOpen",
    defaultArea: "main",
    sourceKey: "publications",
    defaultProps: {
      title: "Publications",
      showPublisher: true,
      showDate: true,
      maxItems: 0,
    },
  },
  languages: {
    type: "languages",
    label: "Languages",
    family: "bound",
    icon: "Languages",
    defaultArea: "sidebar",
    sourceKey: "profile.languages",
    defaultProps: { title: "Languages", layout: "inline" }, // "inline" | "list"
  },
  socials: {
    type: "socials",
    label: "Links",
    family: "bound",
    icon: "Link2",
    defaultArea: "sidebar",
    sourceKey: "socialLinks",
    defaultProps: { title: "Links", showIcons: true, layout: "list" }, // "list" | "inline"
  },
  heading: {
    type: "heading",
    label: "Heading",
    family: "free",
    icon: "Heading",
    defaultArea: "main",
    defaultProps: { text: "Section", level: "h2" },
  },
  text: {
    type: "text",
    label: "Text",
    family: "free",
    icon: "Type",
    defaultArea: "main",
    defaultProps: { text: "" },
  },
  list: {
    type: "list",
    label: "List",
    family: "free",
    icon: "List",
    defaultArea: "main",
    defaultProps: { items: [], style: "bullet" }, // "bullet" | "number"
  },
  divider: {
    type: "divider",
    label: "Divider",
    family: "free",
    icon: "Minus",
    defaultArea: "main",
    defaultProps: { style: "line" }, // "line" | "space"
  },
  spacer: {
    type: "spacer",
    label: "Spacer",
    family: "free",
    icon: "MoveVertical",
    defaultArea: "main",
    defaultProps: { height: 12 }, // pt
  },
};
