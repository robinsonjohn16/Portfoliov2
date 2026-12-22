/** Puts one full and one almost empty site per template in the test database, and writes their addresses for the browser tests. */
import { note } from "./note.mjs";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import mongoose from "mongoose";
import { connect, makeSite, makeUser, tag } from "./world.mjs";
import { Template } from "../../src/models/template.model.js";

const dir = "src/components/templates";
const photo = "/robot.png"; // any picture that ships with the app
const full = (name) => ({
  title: `${name} site`,
  profile: { name: "Asha Verma", headline: "Product Designer", tagline: "Calm tools for busy people", avatar: photo, location: "Pune, India", email: "asha@example.test", phone: "+91 00000 00000", website: "https://example.test", availability: "Open to work", languages: [{ name: "Hindi", level: "Native" }] },
  about: { summary: "I design products people return to.", description: "Ten years across health, banking and travel.", aboutImage: photo, highlights: [{ text: "40 launches", icon: "Rocket" }], yearsOfExperience: 10 },
  skills: ["Research", "Prototyping", "Design systems", "Accessibility"].map((s, order) => ({ name: s, level: "Expert", category: "Design", icon: "Star", order })),
  projects: ["Harbour", "A project with a deliberately long title to test wrapping", "Lantern"].map((title, order) => ({ title, slug: `p${order}`, description: "What it was, why it mattered, what changed.", thumbnail: photo, images: [photo, photo], category: "App", client: "Client", role: "Lead", tags: ["ux"], technologies: [{ name: "Figma", icon: "" }], liveUrl: "example.test", githubUrl: "https://github.com/example", caseStudy: "The full story.", featured: order === 0, startDate: "2024", endDate: "2025", order })),
  experience: [{ company: "Northwind", role: "Lead Designer", location: "Remote", type: "Full-time", description: "Led a team of six.", achievements: ["Doubled sign-ups"], startDate: "2021", currentlyWorking: true, order: 0 }],
  education: [{ institution: "NID", degree: "B.Des", field: "Interaction", startDate: "2010", endDate: "2014", grade: "A", order: 0 }],
  certifications: [{ title: "Accessibility", issuer: "IAAP", issueDate: "2023", credentialUrl: "https://example.test/c", order: 0 }],
  achievements: [{ title: "Design award", organization: "Guild", date: "2024", description: "Gold", order: 0 }],
  testimonials: [{ name: "Ravi", role: "CEO", company: "Harbour", message: "A joy to work with.", rating: 5, order: 0 }],
  publications: [{ title: "On calm", publisher: "Journal", url: "https://example.test/p", date: "2024", order: 0 }],
  services: [{ title: "Audit", description: "A week of findings.", price: "500", priceUnit: "INR", timeline: "1 week", ctaUrl: "https://example.test/book", icon: "Search", order: 0 }],
  socialLinks: { github: "https://github.com/example", linkedin: "https://linkedin.com/in/example", customLinks: [{ label: "Blog", url: "https://example.test/blog", icon: "" }] },
  contactForm: { isEnabled: true, fields: [{ id: "name", type: "text", label: "Your name", required: true, order: 0 }, { id: "email", type: "email", label: "Email", required: true, order: 1 }] },
});

/** True when the template draws a 3D scene, in its own folder or in the shared folder of the same name. */
const is3D = (name) =>
  [`${dir}/${name}`, `src/components/${name}`].filter(existsSync).some((folder) =>
    readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((f) => /\.[jt]sx?$/.test(f)).some((f) => /from ["'](three|@react-three\/)/.test(readFileSync(`${folder}/${f}`, "utf8")))
  );

await connect();
const user = await makeUser("templates");
const run = tag();
const sites = [];
const names = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
for (const [i, name] of names.entries()) {
  const manifest = existsSync(`${dir}/${name}/manifest.json`) ? JSON.parse(readFileSync(`${dir}/${name}/manifest.json`, "utf8")) : {};
  const { defaultCustomization = {}, customizationFields = [], colorPresets = [], isDarkMode = false } = manifest;
  const template = await Template.findOneAndUpdate({ machineName: name }, { $set: { name, order: i, defaultCustomization, customizationFields, colorPresets, isDarkMode } }, { upsert: true, returnDocument: "after" });
  for (const [kind, fields] of [["full", full(name)], ["empty", { profile: { name: "Asha Verma" } }]]) {
    const { host } = await makeSite(user, `t${i}-${kind}-${run}`, { templateId: template._id, ...fields });
    sites.push({ name, kind, heavy: is3D(name), url: `http://${host}/` });
  }
}
writeFileSync("test/.sites.json", JSON.stringify(sites));
const { templatePages, templateRules } = JSON.parse(readFileSync("test/known-issues.json", "utf8"));
note(`${names.length} templates found, each with a full and an empty profile. Old faults still excused: ${Object.values(templatePages).filter((t) => t.error).length} on a page, ${Object.keys(templateRules).length} in the template rules`);
await mongoose.disconnect();
