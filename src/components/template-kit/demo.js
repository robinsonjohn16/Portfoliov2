/** Builds a complete sample portfolio from a short description. Used by template demos only. */
const pic = (id, w = 1200) => (id ? `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop` : "");
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function makeDemo(key, x) {
  const order = (list = []) => list.map((v, i) => ({ ...v, order: i }));
  return {
    id: `demo-${key}`,
    title: x.name,
    description: x.tagline,
    status: "published",
    visibility: "public",
    sectionVisibility: {},
    sectionOrder: x.sections || ["hero", "projects", "about", "services", "skills", "experience", "testimonials", "education", "credentials", "publications", "contact"],
    sectionTitles: x.titles || {},
    profile: {
      name: x.name, headline: x.headline, tagline: x.tagline, avatar: pic(x.avatar, 900), logo: null,
      location: x.place, email: `hello@${slug(x.name)}.example`, phone: "", website: "",
      resumeUrl: "https://example.com/resume.pdf", availability: x.open || "", languages: (x.langs || []).map(([name, level]) => ({ name, level })),
    },
    about: {
      summary: x.summary, description: x.story, aboutImage: pic(x.aboutPic || x.avatar, 900), yearsOfExperience: x.years,
      highlights: (x.points || []).map(([text, icon]) => ({ text, icon })),
    },
    skills: order((x.skills || []).map(([name, category, level]) => ({ name, category, level, icon: "" }))),
    projects: order((x.projects || []).map(([title, category, date, description, pics = [], extra = {}]) => ({
      title, slug: slug(title), category, description, startDate: date, endDate: date, thumbnail: pic(pics[0]), images: pics.map((p) => pic(p)),
      tags: [], technologies: [], client: "", role: "", featured: false, liveUrl: "https://example.com", ...extra,
    }))),
    experience: order((x.jobs || []).map(([role, company, from, to, description, achievements = []]) => ({ role, company, startDate: from, endDate: to || "", currentlyWorking: !to, description, achievements, location: x.place, type: "" }))),
    education: order((x.school || []).map(([degree, institution, from, to]) => ({ degree, institution, field: "", startDate: from, endDate: to, grade: "", description: "" }))),
    certifications: order((x.certs || []).map(([title, issuer, issueDate]) => ({ title, issuer, issueDate, credentialUrl: "https://example.com" }))),
    achievements: order((x.awards || []).map(([title, organization, date]) => ({ title, organization, date, description: "" }))),
    testimonials: order((x.quotes || []).map(([message, name, role, company, avatar]) => ({ message, name, role, company, avatar: pic(avatar, 200), rating: 5 }))),
    publications: order((x.pubs || []).map(([title, publisher, date, description]) => ({ title, publisher, date, description, author: x.name, url: "https://example.com", thumbnail: "" }))),
    services: order((x.services || []).map(([title, description, price, priceUnit, timeline]) => ({ title, description, price, priceUnit, timeline, icon: "", ctaUrl: "#contact", hidden: false }))),
    socialLinks: { instagram: "https://instagram.com", linkedin: "https://linkedin.com", ...(x.social || {}), customLinks: [] },
    navbar: { showCta: true, ctaLabel: x.cta || "Get in touch", ctaLinkType: "section", ctaSectionId: "contact" },
    contactForm: {
      isEnabled: true,
      fields: [
        { id: "name", type: "text", label: "Your name", required: true, options: [], order: 0 },
        { id: "email", type: "email", label: "Email", required: true, options: [], order: 1 },
        { id: "message", type: "textarea", label: "Message", required: true, options: [], order: 2 },
      ],
    },
  };
}
