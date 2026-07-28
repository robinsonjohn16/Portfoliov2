/**
 * Starter contact-form templates.
 * Fields omit `id` / `order` — call `instantiateTemplate` before use.
 */

export const CONTACT_FORM_TEMPLATES = [
  {
    id: "simple",
    name: "Simple contact",
    description: "Name, email, and a message — the classic portfolio form.",
    badge: "Popular",
    fields: [
      { type: "text", label: "Name", placeholder: "Your name", required: true, options: [] },
      { type: "email", label: "Email", placeholder: "you@example.com", required: true, options: [] },
      { type: "textarea", label: "Message", placeholder: "How can I help?", required: true, options: [] },
    ],
  },
  {
    id: "project",
    name: "Project inquiry",
    description: "Capture budget, timeline, and project details from clients.",
    badge: "Freelance",
    fields: [
      { type: "text", label: "Name", placeholder: "Your name", required: true, options: [] },
      { type: "email", label: "Email", placeholder: "you@company.com", required: true, options: [] },
      { type: "text", label: "Company", placeholder: "Company or brand", required: false, options: [] },
      {
        type: "select",
        label: "Budget range",
        placeholder: "",
        required: true,
        options: ["Under $1k", "$1k – $5k", "$5k – $15k", "$15k+", "Not sure yet"],
      },
      {
        type: "select",
        label: "Timeline",
        placeholder: "",
        required: false,
        options: ["ASAP", "2–4 weeks", "1–2 months", "Flexible"],
      },
      {
        type: "textarea",
        label: "Project details",
        placeholder: "Goals, scope, links, and anything else I should know…",
        required: true,
        options: [],
      },
    ],
  },
  {
    id: "hire",
    name: "Hire / opportunity",
    description: "For recruiters and teams reaching out about roles.",
    badge: "Jobs",
    fields: [
      { type: "text", label: "Name", placeholder: "Your name", required: true, options: [] },
      { type: "email", label: "Work email", placeholder: "you@company.com", required: true, options: [] },
      { type: "text", label: "Company", placeholder: "Company name", required: true, options: [] },
      { type: "text", label: "Role / title", placeholder: "e.g. Senior Product Designer", required: true, options: [] },
      { type: "url", label: "Job link", placeholder: "https://…", required: false, options: [] },
      {
        type: "textarea",
        label: "Message",
        placeholder: "Share a bit about the role and why you’re reaching out…",
        required: true,
        options: [],
      },
      { type: "file", label: "Job description (optional)", placeholder: "", required: false, options: [] },
    ],
  },
  {
    id: "brief",
    name: "Creative brief",
    description: "Service type, deadline, and file uploads for design work.",
    badge: "Creative",
    fields: [
      { type: "text", label: "Name", placeholder: "Your name", required: true, options: [] },
      { type: "email", label: "Email", placeholder: "you@example.com", required: true, options: [] },
      {
        type: "select",
        label: "Service needed",
        placeholder: "",
        required: true,
        options: ["Branding", "Web design", "UI/UX", "Illustration", "Motion", "Other"],
      },
      { type: "date", label: "Ideal deadline", placeholder: "", required: false, options: [] },
      {
        type: "radio",
        label: "Project size",
        placeholder: "",
        required: false,
        options: ["Small tweak", "Full project", "Ongoing retainer"],
      },
      {
        type: "textarea",
        label: "Brief",
        placeholder: "Describe the deliverables, audience, and references…",
        required: true,
        options: [],
      },
      { type: "file", label: "Reference files", placeholder: "", required: false, options: [] },
    ],
  },
  {
    id: "lead",
    name: "Quick lead",
    description: "Short form with phone and referral source for faster replies.",
    badge: "Leads",
    fields: [
      { type: "text", label: "Name", placeholder: "Your name", required: true, options: [] },
      { type: "email", label: "Email", placeholder: "you@example.com", required: true, options: [] },
      { type: "phone", label: "Phone", placeholder: "+1 …", required: false, options: [] },
      {
        type: "radio",
        label: "How did you find me?",
        placeholder: "",
        required: false,
        options: ["Google", "LinkedIn", "Referral", "Social media", "Other"],
      },
      { type: "textarea", label: "Message", placeholder: "What are you looking for?", required: true, options: [] },
    ],
  },
];

/** Clone a template into builder-ready fields with fresh ids. */
export function instantiateTemplate(template, genId) {
  if (!template?.fields?.length || typeof genId !== "function") return [];
  return template.fields.map((f, i) => ({
    type: f.type,
    label: f.label || "",
    placeholder: f.placeholder || "",
    required: Boolean(f.required),
    options: Array.isArray(f.options) ? [...f.options] : [],
    id: genId(),
    order: i,
  }));
}
