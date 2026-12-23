/**
 * Draws a template on the server with a marker in every field a customer can fill in,
 * and lists the markers that never reach the page. Used by check-template.mjs.
 * Needs no build and no extra package: Next's own compiler turns the TSX into plain modules.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire, registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const TRY = ["", ".js", ".jsx", ".ts", ".tsx", "/index.tsx", "/index.ts", "/index.js"];
const onDisk = (base) => TRY.map((e) => base + e).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());

const pic = (n) => `https://example.com/${n}.jpg`;
const link = (n) => `https://example.com/${n}`;

const PORTFOLIO = {
  id: "check",
  profile: { name: "Zed Name", headline: "ZHEADLINE", tagline: "ZTAGLINE", avatar: pic("zavatar"), resumeUrl: link("zresume"), availability: "ZAVAILABLE", email: "zmail@example.com", phone: "+1 555 0000", website: link("zwebsite"), location: "ZPLACE", languages: [{ name: "ZLANGUAGE", level: "ZFLUENT" }] },
  about: { summary: "ZSUMMARY", description: "ZPARAONE\n\nZPARATWO", aboutImage: pic("zabout"), yearsOfExperience: 17, highlights: [{ text: "ZHIGHLIGHT", icon: "" }] },
  skills: [{ name: "ZSKILLA", level: "ZEXPERT", category: "ZGROUPA" }, { name: "ZSKILLB", level: 73, category: "ZGROUPB" }],
  projects: [0, 1].map((i) => ({ title: `ZPROJECT${i}`, slug: "same", description: `ZPDESC${i}`, category: `ZPKIND${i}`, client: `ZCLIENT${i}`, role: `ZPROLE${i}`, thumbnail: i ? "" : pic("zcover"), images: i ? [] : [pic("zshot")], tags: [`ZTAG${i}`], technologies: [{ name: `ZTECH${i}`, icon: "" }], liveUrl: link(`zlive${i}`), githubUrl: link(`zcode${i}`), videoUrl: link(`zvideo${i}`), externalUrl: link(`zmore${i}`), caseStudy: `ZCASE${i}`, featured: i === 0, startDate: "2019-02", endDate: "2021-03", order: i })),
  experience: [{ role: "ZJOB", company: "ZCOMPANY", logo: pic("zjoblogo"), location: "ZJOBPLACE", type: "ZJOBTYPE", description: "ZJOBDESC", achievements: ["ZJOBWIN"], startDate: "2015-01", currentlyWorking: true }],
  education: [{ institution: "ZSCHOOL", degree: "ZDEGREE", field: "ZFIELD", logo: pic("zschoollogo"), location: "ZSCHOOLPLACE", startDate: "2012-01", currentlyStudying: true, grade: "ZGRADE", description: "ZSCHOOLDESC" }],
  certifications: [{ title: "ZCERT", issuer: "ZISSUER", logo: pic("zcertlogo"), issueDate: "2020-01", expiryDate: "2031-01", credentialUrl: link("zcredential") }],
  achievements: [{ title: "ZAWARD", organization: "ZGIVER", description: "ZAWARDDESC", date: "2022-01" }],
  testimonials: [{ name: "ZCLIENTNAME", role: "ZCLIENTROLE", company: "ZCLIENTCO", message: "ZQUOTE", rating: 4, avatar: pic("zclientpic") }],
  publications: [{ title: "ZBOOK", publisher: "ZPUBLISHER", author: "ZAUTHOR", url: link("zbooklink"), date: "2023-01", description: "ZBOOKDESC", thumbnail: pic("zbookpic") }],
  services: [{ title: "ZSERVICE", description: "ZSERVICEDESC", price: "ZPRICE", priceUnit: "ZUNIT", timeline: "ZTIMELINE", ctaUrl: link("zorder"), icon: pic("zserviceicon") }, { title: "NOTSHOWN", hidden: true }],
  socialLinks: { github: link("zgithub"), linkedin: link("zlinkedin"), twitter: link("ztwitter"), instagram: link("zinstagram"), youtube: link("zyoutube"), dribbble: link("zdribbble"), behance: link("zbehance"), medium: link("zmedium"), customLinks: [{ label: "ZCUSTOM", url: link("zcustomlink") }] },
  contactForm: { isEnabled: true, fields: [{ id: "a", type: "text", label: "ZFORMFIELD" }] },
  sectionTitles: { about: "ZTABOUT", skills: "ZTSKILLS", projects: "ZTPROJECTS", publications: "ZTBOOKS", services: "ZTSERVICES", experience: "ZTJOBS", education: "ZTSCHOOL", credentials: "ZTCREDITS", testimonials: "ZTQUOTES", contact: "ZTCONTACT" },
};

/** Every marker in the data: words that start with Z, and link or picture names that start with z. */
const markers = () => [...new Set(JSON.stringify(PORTFOLIO).match(/\bZ[A-Z]{3,}\d?|(?<=example\.com\/)z\w+|zmail@example\.com|555 0000/g))].concat(["73%", "Present"]);

export async function renderCheck(name) {
  const { transformSync, loadBindings } = require("next/dist/build/swc");
  await loadBindings();
  registerHooks({
    resolve(spec, ctx, next) {
      const from = ctx.parentURL?.startsWith("file:") ? path.dirname(fileURLToPath(ctx.parentURL)) : root;
      const base = spec.startsWith("@/") ? path.join(root, "src", spec.slice(2)) : spec.startsWith(".") && !from.includes("node_modules") ? path.resolve(from, spec) : null;
      const file = base && onDisk(base);
      return file ? { url: pathToFileURL(file).href, shortCircuit: true } : next(spec, ctx);
    },
    load(url, ctx, next) {
      if (!url.startsWith("file:") || url.includes("/node_modules/") || !/\/src\/.*\.(jsx?|tsx?)$/.test(url)) return next(url, ctx);
      const file = fileURLToPath(url);
      const { code } = transformSync(fs.readFileSync(file, "utf8"), {
        filename: file,
        jsc: { parser: { syntax: "typescript", tsx: !file.endsWith(".ts") }, transform: { react: { runtime: "automatic" } }, target: "es2022" },
        module: { type: "es6" },
      });
      return { format: "module", source: code, shortCircuit: true };
    },
  });
  const { createElement } = await import(pathToFileURL(require.resolve("react")).href);
  const { renderToString } = await import(pathToFileURL(require.resolve("react-dom/server")).href);
  const page = (await import(pathToFileURL(path.join(root, "src/components/templates", name, "page.tsx")).href)).default;
  const draw = (portfolio) => renderToString(createElement(page, { portfolio, customization: {} })).replace(/<!-- -->/g, "");
  const problems = [];
  const html = draw(PORTFOLIO);
  const lost = markers().filter((m) => !html.includes(m));
  if (lost.length) problems.push(`these fields never reach the page: ${lost.join(", ")}`);
  if (html.includes("NOTSHOWN")) problems.push("a hidden service is shown");
  // Thin and odd data must still draw a page.
  const cases = { "no data": {}, "a name only": { profile: { name: "A" } }, "a project with no title": { projects: [{ description: "text" }] }, "the hero hidden": { ...PORTFOLIO, sectionVisibility: { hero: false } } };
  for (const [label, data] of Object.entries(cases)) {
    try { draw(data); } catch (e) { problems.push(`crashes with ${label}: ${e.message}`); }
  }
  return problems;
}
