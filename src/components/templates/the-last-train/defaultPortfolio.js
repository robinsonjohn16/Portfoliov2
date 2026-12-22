export const defaultPortfolio = {
  profile: {
    name: "ALEX CHEN",
    headline: "Creative Developer & Engineer",
    tagline: "Fusing cutting-edge web technologies with immersive visual design to build digital experiences that pulse with energy.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop",
    email: "hello@alexchen.dev",
    phone: "+1 (555) 019-8273",
    website: "https://alexchen.dev",
    location: "San Francisco, CA",
    resumeUrl: "https://example.com/resume.pdf",
    availability: "Available for new projects",
    languages: [{ name: "English", level: "Native" }, { name: "Mandarin", level: "Fluent" }]
  },
  about: {
    summary: "Engineering The Future",
    description: "Alex Chen is a San Francisco-based Creative Developer pushing the boundaries of interactive web experiences and high-performance applications. With a strong foundation in both design and systems engineering, the focus is always on creating seamless, lightning-fast interfaces.\n\nFrom early-stage startups to massive enterprise platforms, the code is always clean and the energy is always relentless. Recent work includes award-winning WebGL campaigns and scalable React architectures.",
    aboutImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop",
    yearsOfExperience: 8,
    highlights: [
      { text: "10+ Awwwards", icon: "mdi:trophy" },
      { text: "Open Source Contributor", icon: "mdi:github" },
      { text: "Full Stack Expert", icon: "mdi:code-braces" },
      { text: "Web3 & Blockchain", icon: "mdi:cube-outline" }
    ]
  },
  skills: [
    { name: "React & Next.js", level: "Expert", category: "Frontend", icon: "mdi:react", order: 1 },
    { name: "TypeScript", level: "Expert", category: "Language", icon: "mdi:language-typescript", order: 2 },
    { name: "WebGL / Three.js", level: "Advanced", category: "Graphics", icon: "mdi:cube", order: 3 },
    { name: "Node.js & Edge", level: "Expert", category: "Backend", icon: "mdi:nodejs", order: 4 },
    { name: "Tailwind CSS", level: "Expert", category: "Styling", icon: "mdi:tailwind", order: 5 },
    { name: "PostgreSQL", level: "Advanced", category: "Database", icon: "mdi:database", order: 6 }
  ],
  projects: [
    {
      title: "Neon Nexus Protocol",
      slug: "neon-nexus",
      description: "A decentralized finance dashboard with real-time data visualization and a cyberpunk aesthetic.",
      thumbnail: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=600&auto=format&fit=crop",
      images: [],
      category: "Web3 Application",
      client: "Nexus DAO",
      role: "Lead Developer",
      featured: true,
      startDate: "2024-03-15",
      endDate: "2024-03-15",
      liveUrl: "https://example.com",
      githubUrl: "https://github.com",
      externalUrl: "",
      videoUrl: "",
      mediaType: "Web",
      technologies: [],
      tags: ["Next.js", "Web3", "Tailwind"],
      caseStudy: "",
      order: 1
    },
    {
      title: "Cybernetic Engine",
      slug: "cybernetic-engine",
      description: "An open-source boilerplate for building high-performance 3D web experiences with React Three Fiber.",
      thumbnail: "https://images.unsplash.com/photo-1614729939124-032f0b56c9ce?q=80&w=600&auto=format&fit=crop",
      images: [],
      category: "Open Source",
      client: "Community",
      role: "Creator",
      featured: true,
      startDate: "2023-11-10",
      endDate: "2023-11-10",
      liveUrl: "https://example.com",
      githubUrl: "https://github.com",
      externalUrl: "",
      videoUrl: "",
      mediaType: "Web",
      technologies: [],
      tags: ["React Three Fiber", "WebGL"],
      caseStudy: "",
      order: 2
    },
    {
      title: "Dark Matter CLI",
      slug: "dark-matter-cli",
      description: "A lightning-fast command line interface tool for scaffolding modern frontend architectures.",
      thumbnail: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?q=80&w=600&auto=format&fit=crop",
      images: [],
      category: "Developer Tool",
      client: "Self-Released",
      role: "Engineer",
      featured: false,
      startDate: "2023-08-20",
      endDate: "2023-08-20",
      liveUrl: "https://npmjs.com",
      githubUrl: "",
      externalUrl: "",
      videoUrl: "",
      mediaType: "Software",
      technologies: [],
      tags: ["Node.js", "CLI", "Rust"],
      caseStudy: "",
      order: 3
    }
  ],
  publications: [
    {
      title: "The Rise of Edge Computing in Modern Web Apps",
      publisher: "Smashing Magazine",
      author: "Alex Chen",
      url: "https://example.com",
      date: "2024-01-12",
      description: "An in-depth guide on leveraging Edge networks to achieve zero-latency data fetching and personalized experiences.",
      thumbnail: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=400&auto=format&fit=crop",
      order: 1
    },
    {
      title: "Building Interactive 3D Interfaces with React",
      publisher: "Frontend Masters",
      author: "Alex Chen",
      url: "https://example.com",
      date: "2023-10-05",
      description: "A comprehensive video course covering the fundamentals of WebGL, Three.js, and integrating them cleanly into React architectures.",
      thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=400&auto=format&fit=crop",
      order: 2
    }
  ],
  services: [
    {
      title: "Full-Stack Development",
      description: "End-to-end application development using React, Node.js, and serverless databases. Scalable, secure, and fast.",
      price: "$150",
      priceUnit: "hr",
      ctaUrl: "mailto:hello@alexchen.dev",
      icon: "mdi:code-braces",
      order: 1
    },
    {
      title: "Creative Coding & WebGL",
      description: "Immersive 3D experiences, particle systems, and interactive shaders built directly into the browser.",
      price: "$200",
      priceUnit: "hr",
      ctaUrl: "mailto:hello@alexchen.dev",
      icon: "mdi:cube",
      order: 2
    },
    {
      title: "Technical Consulting",
      description: "Architecture reviews, performance audits, and team mentoring for complex frontend applications.",
      price: "$5000",
      priceUnit: "audit",
      ctaUrl: "mailto:hello@alexchen.dev",
      icon: "mdi:lightbulb-on",
      order: 3
    }
  ],
  experience: [
    {
      role: "Lead Frontend Engineer",
      company: "Neon Dynamics",
      logo: "",
      location: "San Francisco, CA",
      type: "Full-time",
      description: "Leading a team of 6 engineers building real-time data visualization dashboards for enterprise clients.",
      achievements: [],
      startDate: "2022-01-01",
      endDate: "",
      currentlyWorking: true,
      order: 1
    },
    {
      role: "Senior Web Developer",
      company: "Syntax Studio",
      logo: "",
      location: "Remote",
      type: "Contract",
      description: "Developed award-winning marketing sites with heavy focus on scroll-animations and WebGL.",
      achievements: [],
      startDate: "2020-03-01",
      endDate: "2021-12-15",
      currentlyWorking: false,
      order: 2
    },
    {
      role: "Software Engineer",
      company: "TechNova",
      logo: "",
      location: "New York, NY",
      type: "Full-time",
      description: "Built scalable REST APIs and React frontends for a high-traffic e-commerce platform.",
      achievements: [],
      startDate: "2018-06-01",
      endDate: "2020-02-28",
      currentlyWorking: false,
      order: 3
    }
  ],
  education: [
    {
      institution: "Georgia Institute of Technology",
      degree: "B.S. Computer Science",
      field: "Human-Computer Interaction",
      logo: "",
      location: "Atlanta, GA",
      grade: "3.9 GPA",
      description: "Specialized in UI/UX design, computer graphics, and distributed systems.",
      details: "",
      startDate: "2014-09-01",
      endDate: "2018-05-01",
      order: 1
    }
  ],
  certifications: [],
  achievements: [
    {
      title: "Site of the Day",
      organization: "Awwwards",
      description: "Awarded for the interactive 3D experience 'Neon Nexus Protocol'.",
      date: "2024-02-15",
      order: 1
    },
    {
      title: "Top Open Source Contributor",
      organization: "GitHub",
      description: "Recognized as a top contributor to the React ecosystem with over 5k stars across repositories.",
      date: "2023-12-01",
      order: 2
    }
  ],
  testimonials: [
    {
      name: "Sarah Jenkins",
      message: "Alex possesses a rare ability to bridge the gap between design and engineering. The code is flawless, and the final product is always visually stunning.",
      role: "Product Manager",
      company: "Neon Dynamics",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop",
      rating: 5,
      order: 1
    },
    {
      name: "David Chen",
      message: "Working with Alex on our re-architecture was an eye-opener. The attention to performance detail took our platform's speed to another level entirely.",
      role: "CTO",
      company: "Syntax Studio",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop",
      rating: 5,
      order: 2
    },
    {
      name: "Smashing Magazine",
      message: "One of the most exciting technical writers to emerge in recent years. Insightful, actionable, and brilliantly communicated.",
      role: "Editorial Review",
      company: "Smashing Magazine",
      avatar: "",
      rating: 4,
      order: 3
    }
  ],
  socialLinks: {
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    twitter: "https://twitter.com",
    customLinks: [
      { label: "CodePen", url: "https://codepen.io", icon: "mdi:codepen" }
    ]
  },
  navbar: {
    logoText: "ALEX C.",
    showCta: true,
    ctaLabel: "Hire Me",
    ctaHref: "#contact"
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
    contact: true
  },
  sectionOrder: ["hero", "projects", "about", "skills", "services", "experience", "publications", "credentials", "testimonials", "education", "contact"],
  id: "demo",
  contactForm: {
    isEnabled: true,
    fields: [
      { id: "name", type: "text", label: "Name", required: true },
      { id: "email", type: "email", label: "Email", required: true },
      { id: "message", type: "textarea", label: "Message", required: true }
    ]
  }
};
