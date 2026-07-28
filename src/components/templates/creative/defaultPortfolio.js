const JADU_IMAGE = "/src/assets/images/jadu_elixirs_1782581987808.jpg";
const INDIA_HEMP_IMAGE = "/src/assets/images/india_hemp_organics_1782582001230.jpg";
const VIDEO_EDITS_IMAGE = "/src/assets/images/video_edits_1782582017473.jpg";
const ARC_FRAME_IMAGE = "/src/assets/images/arc_frame_architects_1782582032242.jpg";
const PORTRAIT_IMAGE = "/src/assets/images/aaradhya_portrait_1782582048522.jpg";

export const defaultPortfolio = {
  profile: {
    name: "Aaradhya Chaudhry",
    headline: "Design that sells. Edits that hook.",
    tagline: "One creative, full pipeline, zero handoff chaos.",
    avatar: PORTRAIT_IMAGE,
    email: "chaudhry.aaradhya@gmail.com",
    phone: "+1-555-0199",
    website: "https://aaradhyachaudhry.com",
    location: "Mumbai, India",
    resumeUrl: "#",
    availability: "Available for Work",
    languages: ["English", "Hindi"]
  },
  about: {
    summary: "I turn brand strategy into things people actually stop for, design systems that scale, videos that keep watching.",
    description: "I don't fill briefs, I solve problems. Whether you need a comprehensive visual identity reboot, high-touch primary packaging design, or short-form retention video sequences, I own the entire pipeline. This eliminates traditional designer-to-editor handoff friction completely, preserving original intent.\n\nMy aesthetic is deeply rooted in neo-grotesque structural clarity balanced with warm, energetic color pops and high-impact typography. I believe commercial graphic work should not simply exist—it should captivate and secure immediate user attention in saturated digital streams.",
    aboutImage: PORTRAIT_IMAGE,
    yearsOfExperience: 6,
    highlights: [
      { text: "Seamless direct-to-consumer layouts", icon: "Palette" },
      { text: "High-retention cinematic timelines", icon: "Film" },
      { text: "Optimized multi-channel campaigns", icon: "Sparkles" }
    ]
  },
  skills: [
    { name: "Photoshop", level: 95, category: "Design Tools", icon: "Ps", order: 1 },
    { name: "Illustrator", level: 90, category: "Design Tools", icon: "Ai", order: 2 },
    { name: "Premiere Pro", level: 85, category: "Video Editing", icon: "Pr", order: 3 },
    { name: "Framer", level: 80, category: "Web Design", icon: "Fr", order: 4 },
    { name: "After Effects", level: 85, category: "Motion Graphics", icon: "Ae", order: 5 },
    { name: "AI Tools", level: 95, category: "AI Workflows", icon: "AI", order: 6 },
    { name: "Notion", level: 90, category: "Productivity", icon: "No", order: 7 },
    { name: "Claude AI", level: 95, category: "AI Workflows", icon: "Cl", order: 8 }
  ],
  projects: [
    {
      title: "Jadu Elixirs",
      slug: "jadu-elixirs",
      description: "An organic craft beverage experience where bold, pop-art illustrations meet nostalgic, vibrant layouts.",
      thumbnail: JADU_IMAGE,
      images: [JADU_IMAGE],
      category: "design",
      client: "Jadu Beverages Ltd",
      role: "Lead Creative Designer",
      featured: true,
      startDate: "2024-01-01",
      endDate: "2024-03-15",
      liveUrl: "https://jaduelixirs.com",
      githubUrl: "",
      externalUrl: "",
      videoUrl: "",
      mediaType: "image",
      technologies: [{ name: "Illustrator" }, { name: "Photoshop" }, { name: "Figma" }],
      tags: ["Brand Strategy", "Visual Identity Systems", "Packaging Design", "Logo Design"],
      caseStudy: "Designed a cohesive visual identity that delivered a 45% revenue lift.",
      order: 1
    },
    {
      title: "India Hemp Organics",
      slug: "india-hemp-organics",
      description: "Premium, wellness-focused product photography and sophisticated natural packaging systems.",
      thumbnail: INDIA_HEMP_IMAGE,
      images: [INDIA_HEMP_IMAGE],
      category: "packaging",
      client: "India Hemp Organics",
      role: "Lead Designer & Photographer",
      featured: true,
      startDate: "2024-04-01",
      endDate: "2024-05-30",
      liveUrl: "https://indiahemporganics.com",
      githubUrl: "",
      externalUrl: "",
      videoUrl: "",
      mediaType: "image",
      technologies: [{ name: "Photoshop" }, { name: "Lightroom" }, { name: "Dimension" }],
      tags: ["Packaging", "Digital Assets", "Amazon Store branding"],
      caseStudy: "Featured in Vogue for visual refinement and innovative eco-friendly print finishes.",
      order: 2
    },
    {
      title: "Video Edits",
      slug: "video-edits",
      description: "High-retention social-first edits designed frame by frame to keep viewers glued from second one.",
      thumbnail: VIDEO_EDITS_IMAGE,
      images: [VIDEO_EDITS_IMAGE],
      category: "video",
      client: "Multiple Creators",
      role: "Senior Video Editor",
      featured: true,
      startDate: "2023-09-01",
      endDate: "2024-06-01",
      liveUrl: "https://youtube.com/creative-edits",
      githubUrl: "",
      externalUrl: "",
      videoUrl: "",
      mediaType: "video",
      technologies: [{ name: "Premiere Pro" }, { name: "After Effects" }, { name: "Audition" }],
      tags: ["Video Editing", "Sound Design", "Color Grading"],
      caseStudy: "Generated over 2.1M combined organic views across primary marketing channels.",
      order: 3
    },
    {
      title: "Arc Frame Architects",
      slug: "arc-frame-architects",
      description: "A premium monogram brand mark engraved on warm textures representing structure and space.",
      thumbnail: ARC_FRAME_IMAGE,
      images: [ARC_FRAME_IMAGE],
      category: "design",
      client: "Arc Frame Studio",
      role: "Brand Architect",
      featured: false,
      startDate: "2023-06-01",
      endDate: "2023-08-01",
      liveUrl: "https://arcframe.in",
      githubUrl: "",
      externalUrl: "",
      videoUrl: "",
      mediaType: "image",
      technologies: [{ name: "Illustrator" }, { name: "InDesign" }],
      tags: ["Logo Design", "Corporate Stationery", "Visual Style Guide"],
      caseStudy: "Crafted minimal responsive logo variations optimized for engraving and digital scales.",
      order: 4
    }
  ],
  publications: [
    {
      title: "The Neo-Grotesque Visual Wave in Modern Beverage Packaging",
      publisher: "Dieline Journal",
      author: "Aaradhya Chaudhry",
      url: "https://thedieline.com",
      date: "2025-11-12",
      description: "Analyzing how bright geometric blocks and Swiss-style sans typography capture attention in saturated commercial retail environments.",
      thumbnail: JADU_IMAGE,
      order: 1
    }
  ],
  services: [
    { title: "Brand Design", description: "Cohesive visual systems, style guidelines, and scalable layout books.", price: 1500, priceUnit: "project", ctaUrl: "#contact", icon: "Palette", order: 1 },
    { title: "Video Editing", description: "Cinematic commercial ads, short-form sequences, and dynamic sound design.", price: 800, priceUnit: "video", ctaUrl: "#contact", icon: "Film", order: 2 },
    { title: "Logo Design", description: "Distinctive vector emblems crafted with geometric rigor and grid layouts.", price: 600, priceUnit: "logo", ctaUrl: "#contact", icon: "Compass", order: 3 },
    { title: "Packaging Design", description: "Tactile layout structures, premium custom dielines, and unboxing details.", price: 1200, priceUnit: "design", ctaUrl: "#contact", icon: "Package", order: 4 },
    { title: "Framer Design", description: "Production-ready, highly animated websites built natively for speed.", price: 2000, priceUnit: "site", ctaUrl: "#contact", icon: "Monitor", order: 5 },
    { title: "Landing Pages", description: "Conversion-optimized product screens balancing aesthetics and utility.", price: 1000, priceUnit: "page", ctaUrl: "#contact", icon: "Target", order: 6 },
    { title: "UI Design", description: "Beautiful application interfaces designed for seamless mobile-first usage.", price: 1800, priceUnit: "app", ctaUrl: "#contact", icon: "Layers", order: 7 }
  ],
  experience: [
    {
      role: "Lead Designer",
      company: "India Hemp Organics",
      logo: INDIA_HEMP_IMAGE,
      location: "Bangalore, India",
      type: "Full-time",
      description: "Managing full visual identity cycles, primary packaging rollouts, e-commerce assets, and social-first short-form editing pipeline.",
      achievements: [
        "Rebooted active retail shelf presence for 12 core product SKUs.",
        "Created promotional visual framework generating +25% DTC sales lift."
      ],
      startDate: "2024-06-01",
      endDate: null,
      currentlyWorking: true,
      order: 1
    },
    {
      role: "Senior Graphic Designer",
      company: "Deep Rooted",
      logo: PORTRAIT_IMAGE,
      location: "Mumbai, India",
      type: "Full-time",
      description: "Led visual conceptualization for direct-to-consumer campaigns, brand packaging refreshes, and motion graphic assets.",
      achievements: [
        "Shipped over 140 bespoke high-performing marketing assets per month.",
        "Managed design delivery alignment with secondary engineering team."
      ],
      startDate: "2023-01-01",
      endDate: "2024-05-31",
      currentlyWorking: false,
      order: 2
    },
    {
      role: "Team Lead",
      company: "Kimp",
      logo: PORTRAIT_IMAGE,
      location: "Remote",
      type: "Full-time",
      description: "Guided a high-velocity remote team of graphic designers and video editors catering to premium global marketing agencies.",
      achievements: [
        "Improved agency asset throughput time by 30% without loss of quality.",
        "Established design review checklists for international packaging prints."
      ],
      startDate: "2022-03-01",
      endDate: "2022-12-31",
      currentlyWorking: false,
      order: 3
    },
    {
      role: "Independent Creator",
      company: "Freelance Practice",
      logo: PORTRAIT_IMAGE,
      location: "Mumbai, India",
      type: "Freelance",
      description: "Collaborated with over 25 worldwide brands providing brand kits, presentation design, and cinematic video editing.",
      achievements: [
        "Pioneered a specialized design-to-editing continuous delivery workflow.",
        "Sourced and converted 20+ inbound high-ticket leads organically."
      ],
      startDate: "2020-01-01",
      endDate: "2022-02-28",
      currentlyWorking: false,
      order: 4
    }
  ],
  education: [
    {
      institution: "National Institute of Design (NID)",
      degree: "Bachelor of Design",
      field: "Graphic Design",
      logo: PORTRAIT_IMAGE,
      location: "Ahmedabad, India",
      grade: "A",
      description: "Rigorous training in visual systems, editorial typography, spatial design, and brand identity strategies.",
      startDate: "2016-07-01",
      endDate: "2020-05-31",
      details: "Completed thesis with distinction, focusing on sustainable packaging layouts for local agricultural co-operatives.",
      order: 1
    }
  ],
  certifications: [
    {
      title: "Advanced Visual Identity & Brand Systems",
      issuer: "Design League",
      logo: PORTRAIT_IMAGE,
      issueDate: "2021-08-15",
      expiryDate: null,
      credentialUrl: "#"
    }
  ],
  achievements: [
    {
      title: "Best Young Packaging Designer Nominee",
      organization: "Packaging India Association",
      description: "Nominated under top-3 national designers for outstanding print identity layouts for local organic growers.",
      date: "2023-11-20"
    }
  ],
  testimonials: [
    {
      name: "Ar. Praveen Manohar",
      message: "Aaradhya is a rare talent who truly understood our vision for 3fold Design. He bridges the gap between deep brand strategy and dynamic video production with absolute ease and high aesthetic quality.",
      role: "Co-founder",
      company: "3fold Design",
      avatar: PORTRAIT_IMAGE,
      rating: 5,
      order: 1
    },
    {
      name: "Siddharth Verma",
      message: "The visual system created for Jadu Elixirs instantly gave us retail authority. Aaradhya takes full ownership of the creative pipeline, delivering assets that brands actually use to drive real conversions.",
      role: "Product Marketing Manager",
      company: "Jadu Beverages",
      avatar: PORTRAIT_IMAGE,
      rating: 5,
      order: 2
    },
    {
      name: "Neha Chaudhuri",
      message: "Working with Aaradhya eliminated all handoff friction. He doesn't just fill briefs; he dissects user retention, designs for performance, and edits with extreme rhythm and focus.",
      role: "Founder",
      company: "Organics India",
      avatar: PORTRAIT_IMAGE,
      rating: 5,
      order: 3
    }
  ],
  socialLinks: {
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
    behance: "https://behance.net",
    github: "",
    customLinks: [
      { label: "Dribbble", url: "https://dribbble.com", icon: "Dribbble" }
    ]
  },
  navbar: {
    logoText: "Aaradhya Chaudhry",
    logoHref: "/",
    logoOpenInNewTab: false,
    showCta: true,
    ctaLabel: "Contact Me",
    ctaHref: "#contact",
    ctaOpenInNewTab: false,
    useCustomItems: false,
    items: [
      { label: "Work", href: "#projects" },
      { label: "Services", href: "#services" },
      { label: "Experience", href: "#experience" },
      { label: "About", href: "#about" }
    ]
  }
};
