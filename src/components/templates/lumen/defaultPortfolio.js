export const defaultPortfolio = {
  id: "demo",
  profile: {
    name: "Alex Rivera",
    headline: "Editorial & Wedding Photographer",
    tagline: "Capturing light and emotion in their purest forms.",
    avatar: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&q=80&w=2000",
    email: "hello@alexrivera.com",
    phone: "+1 234 567 890",
    location: "New York, NY",
    website: "https://alexrivera.com",
    resumeUrl: "https://example.com/resume.pdf",
    availability: "Available for worldwide travel",
    languages: [
      { name: "English", level: "Native" },
      { name: "Italian", level: "Fluent" }
    ]
  },
  about: {
    summary: "I am a visual storyteller specializing in editorial portraits and fine art weddings. With over a decade of experience, I seek the quiet, unscripted moments that speak louder than poses.",
    description: "My journey started with a vintage film camera in my grandfather's attic. Today, I shoot hybrid, combining the intentionality of film with the speed of digital.\n\nWhether it's a bustling wedding day or a serene editorial shoot, my goal is to make my subjects feel seen and to create timeless images.",
    aboutImage: "https://images.unsplash.com/photo-1554046920-90dcac028a2f?auto=format&fit=crop&q=80&w=800",
    yearsOfExperience: 10,
    highlights: [
      { text: "Featured in Vogue", icon: "mdi:star" },
      { text: "Sony Artisan", icon: "mdi:camera" }
    ]
  },
  skills: [
    { name: "Sony A7RV", category: "Gear", level: 90, icon: "mdi:camera-iris", order: 1 },
    { name: "Leica M6", category: "Gear", level: "Film", icon: "mdi:camera-old", order: 2 },
    { name: "Capture One", category: "Software", level: 95, icon: "mdi:laptop", order: 3 },
    { name: "Lighting Design", category: "Technique", level: "Master", icon: "mdi:lightbulb", order: 4 }
  ],
  projects: [
    {
      title: "The Italian Summer",
      slug: "the-italian-summer",
      category: "Wedding",
      thumbnail: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200",
      images: [
        "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200",
        "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&q=80&w=1200",
        "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=1200",
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=1200",
        "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&q=80&w=1200",
        "https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&q=80&w=1200"
      ],
      description: "A three-day destination wedding on Lake Como, shot entirely on film across two villas and a midnight boat crossing.",
      client: "Sarah & James",
      role: "Lead Photographer",
      mediaType: "video",
      videoUrl: "https://example.com/film",
      caseStudy: "Scouted the location a week ahead to map the light. Shot 42 rolls of Portra 400, hand-scanned and graded to match the villa's warm stone.",
      featured: true,
      startDate: "2023-06-01",
      endDate: "2023-06-03",
      tags: ["Destination", "Film", "Editorial"],
      technologies: [{ name: "Leica M6", icon: "mdi:camera" }, { name: "Portra 400", icon: "mdi:film" }],
      liveUrl: "https://example.com/gallery",
      order: 1
    },
    {
      title: "Neon Nights",
      slug: "neon-nights",
      category: "Editorial",
      thumbnail: "https://images.unsplash.com/photo-1502899576159-f224dc2349fa?auto=format&fit=crop&q=80&w=800",
      images: [
        "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=1200",
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=1200"
      ],
      description: "Fashion editorial shot on 35mm film across Shinjuku at night.",
      client: "Vogue",
      role: "Photographer",
      featured: false,
      startDate: "2022-10-15",
      tags: ["Fashion", "Night"],
      technologies: [{ name: "Sony A7RV", icon: "mdi:camera" }],
      externalUrl: "https://example.com/feature",
      order: 2
    }
  ],
  publications: [
    {
      title: "Light & Shadow",
      publisher: "Vogue Italia",
      author: "Alex Rivera",
      date: "2023-11-01",
      description: "A feature on hybrid film and digital photography in high fashion.",
      thumbnail: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800",
      url: "https://example.com",
      order: 1
    }
  ],
  services: [
    { title: "Wedding Photography", description: "Full day coverage, second shooter, high-res gallery.", price: "$4500", priceUnit: "starting at", timeline: "4–6 week delivery", ctaUrl: "#contact", icon: "mdi:ring", order: 1 },
    { title: "Editorial Portraits", description: "2 hour session, styling consultation, 20 retouched images.", price: "$800", priceUnit: "per session", timeline: "2 week delivery", ctaUrl: "#contact", icon: "mdi:camera-portrait", order: 2 },
    { title: "Commercial Campaign", description: "Half-day or full-day rates for brand storytelling.", price: "$2500", priceUnit: "day rate", timeline: "Booked 1 month out", ctaUrl: "#contact", icon: "mdi:briefcase", order: 3 },
    { title: "Retired Package", description: "Should never render — hidden is true.", price: "$0", hidden: true, order: 4 }
  ],
  experience: [
    {
      role: "Lead Photographer",
      company: "Vogue Magazine",
      logo: "https://images.unsplash.com/photo-1554046920-90dcac028a2f?auto=format&fit=crop&q=80&w=100",
      location: "New York, NY",
      type: "Full-time",
      startDate: "2019-01-01",
      endDate: "2023-01-01",
      currentlyWorking: false,
      description: "Directed and shot editorial covers and feature spreads for international print editions.",
      achievements: [
        "Shot 5 major international covers.",
        "Led a creative team of 15+ stylists and assistants."
      ],
      order: 1
    },
    {
      role: "Freelance Creative",
      company: "Self-Employed",
      location: "Worldwide",
      type: "Freelance",
      startDate: "2015-01-01",
      currentlyWorking: true,
      description: "Specializing in high-end destination weddings, luxury brand campaigns, and fine art portraits.",
      order: 2
    }
  ],
  education: [
    {
      institution: "Rhode Island School of Design",
      degree: "BFA",
      field: "Photography",
      logo: "https://images.unsplash.com/photo-1554046920-90dcac028a2f?auto=format&fit=crop&q=80&w=100",
      location: "Providence, RI",
      startDate: "2011-09-01",
      endDate: "2015-05-01",
      grade: "Honors",
      description: "Graduated with honors. Focused on analog film processing and visual narrative.",
      order: 1
    }
  ],
  certifications: [
    {
      title: "Master of Photography",
      issuer: "Professional Photographers of America",
      issueDate: "2020-05-01",
      credentialUrl: "https://example.com",
      order: 1
    }
  ],
  achievements: [
    {
      title: "Sony World Photography Award",
      organization: "World Photography Organisation",
      description: "Shortlisted in Portraiture category.",
      date: "2022-04-01",
      order: 1
    }
  ],
  testimonials: [
    { name: "Sarah & James", message: "Alex made us feel incredibly comfortable. The photos are a work of art.", role: "Bride & Groom", company: "Private Client", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100", rating: 5, order: 1 },
    { name: "Elena V.", message: "The editorial shoot exceeded all expectations. True talent.", role: "Creative Director", company: "Vogue", rating: 5, order: 2 }
  ],
  socialLinks: {
    instagram: "https://instagram.com",
    twitter: "https://twitter.com",
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    youtube: "https://youtube.com",
    dribbble: "https://dribbble.com",
    behance: "https://behance.net",
    medium: "https://medium.com",
    customLinks: [
      { label: "Print Shop", url: "https://example.com/shop", icon: "mdi:store" }
    ]
  },
  contactForm: {
    isEnabled: true,
    fields: [
      { id: "name", type: "text", label: "Name", placeholder: "Your name", required: true, order: 1 },
      { id: "email", type: "email", label: "Email", placeholder: "you@studio.com", required: true, order: 2 },
      { id: "shoot", type: "select", label: "Shoot type", options: ["Wedding", "Editorial", "Commercial"], required: true, order: 3 },
      { id: "budget", type: "radio", label: "Budget", options: ["Under $2k", "$2k–$5k", "$5k+"], order: 4 },
      { id: "extras", type: "checkbox", label: "Add-ons", options: ["Second shooter", "Album", "Prints"], order: 5 },
      { id: "brief", type: "file", label: "Mood board", order: 6 },
      { id: "message", type: "textarea", label: "Message", placeholder: "Tell me about the day…", required: true, order: 7 }
    ]
  }
};
