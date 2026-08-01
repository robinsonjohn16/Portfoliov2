/**
 * Fixture for /elegance. Deliberately exercises EVERY field the portfolio
 * schema supports, including the ones that are easy to drop: order, hidden,
 * rating, tags, caseStudy, expiryDate, timeline, mediaType/videoUrl,
 * sectionOrder and contactForm.
 */
export const defaultPortfolio = {
  id: "000000000000000000000000",
  title: "Amara Whitfield",
  description: "Brand and product design studio of one.",
  status: "published",

  profile: {
    name: "Amara Whitfield",
    headline: "Brand systems & editorial product design",
    tagline:
      "I help founders turn a rough idea into a brand that reads as inevitable — identity, type, and the interface it all lives in.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&q=80",
    logo: "",
    location: "Lisbon, Portugal",
    email: "hello@amarawhitfield.com",
    phone: "+351 912 345 678",
    website: "https://amarawhitfield.com",
    resumeUrl: "https://example.com/amara-whitfield-cv.pdf",
    availability: "Taking two projects for Q4",
    languages: [
      { name: "English", level: "Native" },
      { name: "Portuguese", level: "Fluent" },
      { name: "French", level: "Conversational" },
    ],
  },

  about: {
    summary:
      "Twelve years spent between a type foundry, a newsroom, and three product teams. I build the connective tissue — the grid, the voice, the component library — so a small team can ship work that looks like it came from a much larger one.",
    description:
      "I work in long, quiet stretches: research, then a single strong proposal, then refinement until it is boring to argue with. Most engagements run six to twelve weeks and end with a system your team can extend without me.",
    aboutImage: "https://images.unsplash.com/photo-1497015289639-54688650d173?w=900&q=80",
    yearsOfExperience: 12,
    highlights: [
      { text: "Design systems adopted by 40+ engineers", icon: "" },
      { text: "Typography and editorial art direction", icon: "" },
      { text: "Workshop facilitation for founding teams", icon: "" },
      { text: "Accessibility audits to WCAG 2.2 AA", icon: "" },
    ],
  },

  skills: [
    { name: "Figma", level: "Expert", category: "Design", icon: "", order: 0 },
    { name: "Type design", level: "Advanced", category: "Design", icon: "", order: 1 },
    { name: "Art direction", level: "Expert", category: "Design", icon: "", order: 2 },
    { name: "React", level: "Advanced", category: "Engineering", icon: "", order: 0 },
    { name: "TypeScript", level: "Intermediate", category: "Engineering", icon: "", order: 1 },
    { name: "CSS architecture", level: "Expert", category: "Engineering", icon: "", order: 2 },
    { name: "Workshops", level: "", category: "Practice", icon: "", order: 0 },
    { name: "Research", level: "Advanced", category: "Practice", icon: "", order: 1 },
  ],

  projects: [
    {
      title: "Marginalia",
      slug: "marginalia",
      description:
        "A reading app for annotators. I designed the type system, the highlight model, and the sync conflict UI, then paired with two engineers to ship it across web and iOS.",
      thumbnail: "https://images.unsplash.com/photo-1516414447565-b14be0adf13e?w=1200&q=80",
      images: [
        "https://images.unsplash.com/photo-1516414447565-b14be0adf13e?w=1200&q=80",
        "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80",
        "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80",
      ],
      category: "Product",
      client: "Marginalia Inc.",
      role: "Lead designer",
      mediaType: "image",
      videoUrl: "",
      externalUrl: "",
      tags: ["Editorial", "iOS", "Design system"],
      technologies: [
        { name: "Figma", icon: "" },
        { name: "React", icon: "" },
        { name: "Swift", icon: "" },
      ],
      liveUrl: "https://example.com/marginalia",
      githubUrl: "https://github.com/example/marginalia",
      caseStudy:
        "The hard problem was not the highlight UI — it was reconciling annotations made offline on two devices. We modelled every annotation as an append-only event, which let the interface show conflicts as a readable diff rather than a scary modal.",
      featured: true,
      startDate: "2024-02-01",
      endDate: "2024-09-01",
      order: 0,
    },
    {
      title: "Foundry Nº7",
      description:
        "Identity and specimen site for an independent type foundry. Includes a variable-font playground that renders specimens at any optical size.",
      thumbnail: "",
      images: [],
      category: "Brand",
      client: "Foundry Nº7",
      role: "Art director",
      mediaType: "video",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      tags: ["Identity"],
      technologies: [{ name: "Variable fonts", icon: "" }],
      liveUrl: "https://example.com/foundry",
      githubUrl: "",
      caseStudy: "https://example.com/foundry-case-study",
      featured: false,
      startDate: "2023-05-01",
      endDate: "2023-11-01",
      order: 1,
    },
    {
      title: "Quiet Hours",
      description:
        "A focus timer with no streaks, no badges, and no notifications. Shipped as a weekend project; still my most-used piece of software.",
      thumbnail: "",
      images: [],
      category: "Personal",
      client: "",
      role: "",
      tags: [],
      technologies: [],
      liveUrl: "",
      githubUrl: "https://github.com/example/quiet-hours",
      caseStudy: "",
      featured: false,
      startDate: "",
      endDate: "",
      order: 2,
    },
  ],

  experience: [
    {
      company: "Northbound",
      role: "Principal Designer",
      logo: "",
      location: "Remote",
      type: "Full-time",
      description:
        "Owned the design system and the editorial surface of a publishing platform serving 4M monthly readers.",
      achievements: [
        "Cut new-page build time from three days to four hours with a 60-component library",
        "Led the migration to a fluid type scale across 14 templates",
        "Mentored four designers, two of whom now lead their own surfaces",
      ],
      startDate: "2021-03-01",
      endDate: "",
      currentlyWorking: true,
      order: 0,
    },
    {
      company: "Meridian Studio",
      role: "Senior Brand Designer",
      logo: "",
      location: "Lisbon",
      type: "Full-time",
      description:
        "Identity work for cultural institutions and small software companies.",
      achievements: ["Rebranded three museums", "Built the studio's first type library"],
      startDate: "2017-06-01",
      endDate: "2021-02-01",
      currentlyWorking: false,
      order: 1,
    },
  ],

  education: [
    {
      institution: "Royal College of Art",
      logo: "",
      degree: "MA",
      field: "Visual Communication",
      location: "London, UK",
      startDate: "2013-09-01",
      endDate: "2015-06-01",
      grade: "Distinction",
      description: "Thesis on the grid systems of mid-century Portuguese newspapers.",
      order: 0,
    },
    {
      institution: "Universidade do Porto",
      logo: "",
      degree: "BA",
      field: "Design",
      location: "Porto, PT",
      startDate: "2009-09-01",
      endDate: "2013-06-01",
      grade: "17/20",
      description: "",
      order: 1,
    },
  ],

  certifications: [
    {
      title: "Certified Professional in Accessibility Core Competencies",
      issuer: "IAAP",
      logo: "",
      issueDate: "2023-04-01",
      expiryDate: "2026-04-01",
      credentialUrl: "https://example.com/credential",
      order: 0,
    },
  ],

  achievements: [
    {
      title: "D&AD Wood Pencil",
      organization: "D&AD",
      description: "For the Foundry Nº7 specimen site.",
      date: "2024-05-01",
      order: 0,
    },
  ],

  testimonials: [
    {
      name: "Ines Carvalho",
      role: "CEO",
      company: "Marginalia",
      avatar: "",
      message:
        "Amara handed us a system, not a set of screens. Six months later we are still shipping inside it without a single design review.",
      rating: 5,
      order: 0,
    },
    {
      name: "Tom Reeves",
      role: "Head of Engineering",
      company: "Northbound",
      avatar: "",
      message:
        "The clearest design documentation I have worked against in fifteen years.",
      rating: 4,
      order: 1,
    },
  ],

  publications: [
    {
      title: "Against the Hero Section",
      publisher: "Typographica",
      author: "Amara Whitfield",
      url: "https://example.com/against-the-hero-section",
      date: "2024-01-15",
      description: "On why the first screen is usually the least considered one.",
      thumbnail: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&q=80",
      order: 0,
    },
  ],

  services: [
    {
      title: "Brand identity",
      description: "Naming support, wordmark, type system, and a usage guide your team can follow.",
      price: "€12,000",
      priceUnit: "project",
      timeline: "6–8 weeks",
      ctaUrl: "https://example.com/enquire",
      icon: "",
      order: 0,
      hidden: false,
    },
    {
      title: "Design system audit",
      description: "Two weeks inside your codebase and Figma file, ending in a prioritised plan.",
      price: "€4,500",
      priceUnit: "",
      timeline: "2 weeks",
      ctaUrl: "",
      icon: "",
      order: 1,
      hidden: false,
    },
    {
      title: "Retired offering",
      description: "Should never render — `hidden` is true.",
      price: "€1",
      priceUnit: "",
      timeline: "",
      ctaUrl: "",
      icon: "",
      order: 2,
      hidden: true,
    },
  ],

  socialLinks: {
    github: "https://github.com/example",
    linkedin: "https://linkedin.com/in/example",
    twitter: "https://twitter.com/example",
    instagram: "https://instagram.com/example",
    youtube: "",
    dribbble: "https://dribbble.com/example",
    behance: "",
    medium: "https://medium.com/@example",
    customLinks: [
      { label: "Read.cv", url: "https://read.cv/example", icon: "" },
      { label: "Newsletter", url: "https://example.substack.com", icon: "" },
    ],
  },

  sectionVisibility: {
    hero: true,
    about: true,
    skills: true,
    projects: true,
    publications: true,
    services: true,
    experience: true,
    education: true,
    credentials: true,
    testimonials: true,
    contact: true,
  },
  // Non-default order — proves sectionOrder is honoured.
  sectionOrder: [
    "hero",
    "about",
    "projects",
    "skills",
    "experience",
    "education",
    "services",
    "publications",
    "credentials",
    "testimonials",
    "contact",
  ],
  sectionTitles: {
    projects: "Selected work",
  },

  navbar: {
    logoText: "AW",
    logoLinkType: "section",
    logoSectionId: "hero",
    showCta: true,
    ctaLabel: "Start a project",
    ctaLinkType: "email",
    ctaSectionId: "contact",
    useCustomItems: false,
    items: [],
  },

  contactForm: {
    isEnabled: true,
    fields: [
      { id: "name", type: "text", label: "Your name", placeholder: "Jane Doe", required: true, options: [], order: 0 },
      { id: "email", type: "email", label: "Email", placeholder: "jane@company.com", required: true, options: [], order: 1 },
      {
        id: "budget",
        type: "select",
        label: "Budget",
        placeholder: "",
        required: false,
        options: ["Under €5k", "€5k–€15k", "€15k+"],
        order: 2,
      },
      { id: "brief", type: "textarea", label: "What are you building?", placeholder: "", required: true, options: [], order: 3 },
    ],
  },
};

export default defaultPortfolio;
