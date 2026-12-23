/**
 * Essential seed — reference data only (Pricing + template shells).
 * Run:  npm run seed:essential
 * Only add missing templates:  npm run seed:essential -- --new-only
 *
 * A template that ships a manifest.ts and has no settings in the database yet gets them from that file.
 * Settings already in the database are never changed here. For those, and for templates without a
 * manifest.ts, use Dashboard → Template setup (/dashboard/admin/templates).
 */

import fs from "node:fs";
import mongoose from "mongoose";
import connectDB from "../src/lib/db.js";
import { Template } from "../src/models/template.model.js";
import { Pricing } from "../src/models/pricing.model.js";
import { listTemplateComponentKeys } from "../src/lib/template-resolve.js";

const APP_NAME = (process.env.NEXT_PUBLIC_APP_NAME || "portfolify.io").trim();
const BRAND_DOMAIN = (
  process.env.NEXT_PUBLIC_BRAND_DOMAIN ||
  process.env.NEXT_PUBLIC_ROOT_DOMAIN ||
  process.env.NEXT_PUBLIC_MAIN_DOMAIN ||
  "portfolify.io"
).trim().toLowerCase();

const TEMPLATE_SHELLS = {
  elegance: {
    name: "Elegance",
    description:
      "Cream and amber, serif accents, generous whitespace. Perfect for designers and writers.",
    image: "/templates/covers/elegance.jpg",
    order: 0,
  },
  writer: {
    name: "Writer",
    description:
      "Editorial monochrome, Playfair headlines, asymmetric card corners, framed layout.",
    image: "/templates/covers/writer.jpg",
    order: 1,
  },
  creative: {
    name: "Creative",
    description:
      "Bold orange accents, parallax hero cards, motion-rich layout for designers and makers.",
    image: "/templates/covers/creative.jpg",
    order: 2,
  },
  care: {
    name: "Care",
    description:
      "Soft clinical blues, floating pill nav, portrait hero. Built for doctors, therapists, and clinics.",
    image: "/templates/covers/care.jpg",
    order: 3,
  },
  "forgotten-hotel": {
    name: "Forgotten Hotel",
    description:
      "Cinematic hotel check-in. Rooms become projects; reservation desk is contact.",
    image: "/templates/covers/forgotten-hotel.jpg",
    order: 20,
  },
  "orbital-07": {
    name: "Orbital 07",
    description:
      "Space-station walkthrough. Modules map to projects; uplink is contact.",
    image: "/templates/covers/orbital-07.jpg",
    order: 21,
  },
  "clockmakers-paradox": {
    name: "Clockmaker's Paradox",
    description: "Brass clock chamber. Time chapters become project beats.",
    image: "/templates/covers/clockmakers-paradox.jpg",
    order: 22,
  },
  "archive-of-secrets": {
    name: "Archive of Secrets",
    description:
      "Editorial scroll archive. Case files become projects and dossiers.",
    image: "/templates/covers/archive-of-secrets.jpg",
    order: 23,
  },
  "museum-of-lost-futures": {
    name: "Museum of Lost Futures",
    description:
      "Interactive museum atrium. Exhibits become projects and plaques.",
    image: "/templates/covers/museum-of-lost-futures.jpg",
    order: 24,
  },
  "the-last-train": {
    name: "The Last Train",
    description: "Endless train journey. Carriages and stops map to projects.",
    image: "/templates/covers/the-last-train.jpg",
    order: 25,
  },
  monolith: {
    name: "Monolith",
    description:
      "Poured concrete, giant letters and shadows that follow your cursor. For architects and bold studios.",
    image: "/templates/covers/monolith.jpg",
    order: 26,
  },
  transit: {
    name: "Transit",
    description:
      "A metro map drawn from your own projects, with moving trains. For service, product and city designers.",
    image: "/templates/covers/transit.jpg",
    order: 27,
  },
  matchbox: {
    name: "Matchbox",
    description:
      "Vintage matchbox labels, sun rays and trays that slide open. For illustrators, food brands and makers.",
    image: "/templates/covers/matchbox.jpg",
    order: 28,
  },
  risograph: {
    name: "Risograph",
    description:
      "Three spot inks, halftone photos and happy misprints. For poster makers, musicians and small studios.",
    image: "/templates/covers/risograph.jpg",
    order: 29,
  },
  vinyl: {
    name: "Vinyl",
    description:
      "A 1970s record shop with a spinning disc and sleeves you pull out. For musicians, DJs and producers.",
    image: "/templates/covers/vinyl.jpg",
    order: 30,
  },
  departures: {
    name: "Departures",
    description:
      "A split-flap airport board that spells your name, with boarding passes for projects. For travellers and storytellers.",
    image: "/templates/covers/departures.jpg",
    order: 31,
  },
  deskmate: {
    name: "Deskmate",
    description:
      "A 1990s computer desktop with windows you can drag around. For developers and playful makers.",
    image: "/templates/covers/deskmate.jpg",
    order: 32,
  },
  papercut: {
    name: "Papercut",
    description:
      "Hills, clouds and flowers cut from layered paper, with soft shadows. For authors, teachers and family brands.",
    image: "/templates/covers/papercut.jpg",
    order: 33,
  },
  mosaic: {
    name: "Mosaic",
    description:
      "Bold circles, arcs and squares that tile into a new pattern for every project. For designers and studios.",
    image: "/templates/covers/mosaic.jpg",
    order: 34,
  },
  summit: {
    name: "Summit",
    description:
      "A living contour map with your projects as camps on the route. For outdoor people, guides and planners.",
    image: "/templates/covers/summit.jpg",
    order: 35,
  },
  pow: {
    name: "Pow",
    description:
      "A printed comic with speed lines, speech balloons and sound effects. For illustrators and loud ideas.",
    image: "/templates/covers/pow.jpg",
    order: 36,
  },
  arcana: {
    name: "Arcana",
    description:
      "A hand-drawn tarot deck where each project is a card you turn. For artists, writers and quiet brands.",
    image: "/templates/covers/arcana.jpg",
    order: 37,
  },
  arcade: {
    name: "Arcade",
    description:
      "A pixel game world with levels, hearts and a hero you can move. For game makers and developers.",
    image: "/templates/covers/arcade.jpg",
    order: 38,
  },
  rosewindow: {
    name: "Rose Window",
    description:
      "A stained glass window built from your name, with colour falling across the page. For craft and heritage.",
    image: "/templates/covers/rosewindow.jpg",
    order: 39,
  },
  hornokplease: {
    name: "Horn OK Please",
    description:
      "Indian truck art with peacocks, lotus borders and loud lettering. For makers, food and bold personalities.",
    image: "/templates/covers/hornokplease.jpg",
    order: 40,
  },
  airmail: {
    name: "Airmail",
    description:
      "A striped envelope, a sheet of perforated stamps and postcards from every job. For photographers and travellers.",
    image: "/templates/covers/airmail.jpg",
    order: 41,
  },
  matinee: {
    name: "Matinee",
    description:
      "Mid-century film titles cut from paper, with a poster for every project. For film, music and bold work.",
    image: "/templates/covers/matinee.jpg",
    order: 42,
  },
  herbarium: {
    name: "Herbarium",
    description:
      "A garden grows from your own skills and projects, every plant drawn fresh. For nature, food and wellbeing.",
    image: "/templates/covers/herbarium.jpg",
    order: 43,
  },
  patchbay: {
    name: "Patch Bay",
    description:
      "A hardware synthesizer with working keys, knobs for skills and cartridges for projects. For music, sound and tech.",
    image: "/templates/covers/patchbay.jpg",
    order: 44,
  },
  blueprint: {
    name: "Blueprint",
    description:
      "Working drawings where a building rises from your skills. For architects, engineers and builders.",
    image: "/templates/covers/blueprint.jpg",
    order: 45,
  },
  blueplate: {
    name: "Blue Plate",
    description:
      "A roadside diner with a bulb sign, plates for projects and a real menu for services. For food and hospitality.",
    image: "/templates/covers/blueplate.jpg",
    order: 46,
  },
  poleposition: {
    name: "Pole Position",
    description:
      "A race car livery with sweeping stripes, a start grid of projects and rev counters. For speed, sport and engineering.",
    image: "/templates/covers/poleposition.jpg",
    order: 47,
  },
  palmcourt: {
    name: "Palm Court",
    description:
      "A mid-century house by the pool with palms, sunburst clocks and breeze-block walls. For interiors, travel and hospitality.",
    image: "/templates/covers/palmcourt.jpg",
    order: 48,
  },
  blockprint: {
    name: "Block Print",
    description:
      "Hand-printed cotton with paisley, lotus and carved flower blocks in your own colours. For fashion, craft and food.",
    image: "/templates/covers/blockprint.jpg",
    order: 49,
  },
  longdusk: {
    name: "Long Dusk",
    description:
      "One landscape for the whole page: the sun sets and the stars come out as you scroll. For film, travel and quiet confidence.",
    image: "/templates/covers/longdusk.jpg",
    order: 50,
  },
  tillroll: {
    name: "Till Roll",
    description:
      "Your name stays on the counter while one long printed receipt scrolls past. For writers, shops and dry humour.",
    image: "/templates/covers/tillroll.jpg",
    order: 51,
  },
  stickerbomb: {
    name: "Stickerbomb",
    description:
      "Die-cut stickers you can pick up and move, all around your name. For illustrators and playful brands.",
    image: "/templates/covers/stickerbomb.jpg",
    order: 52,
  },
  elastic: {
    name: "Elastic",
    description:
      "Nothing but type: your name stretches under the pointer and widths show your range. For designers and writers.",
    image: "/templates/covers/elastic.jpg",
    order: 53,
  },
  chronograph: {
    name: "Chronograph",
    description:
      "A watch that tells the real time, with projects as watch faces and skills as turning gears. For engineers and craft.",
    image: "/templates/covers/chronograph.jpg",
    order: 54,
  },
  paintchip: {
    name: "Paint Chip",
    description:
      "A fan deck of colour cards, dripping walls and tins of skill. For colour people, interiors and design.",
    image: "/templates/covers/paintchip.jpg",
    order: 55,
  },
};

const PRICING_SEED = [
  {
    name: "Free",
    machineName: "free",
    tagline: "Get started in seconds",
    description: `Perfect for trying ${APP_NAME} and sharing your work with a single portfolio.`,
    priceMonthly: 0,
    priceYearly: 0,
    features: [
      "1 portfolio",
      `${APP_NAME} subdomain (you.${BRAND_DOMAIN})`,
      "All core templates",
      "AI-powered generation from resume",
      "Basic customization",
      "Community support",
    ],
    isHighlighted: false,
    badge: "",
    order: 0,
    ctaText: "Get started free",
    ctaHref: "/",
  },
  {
    name: "Pro",
    machineName: "pro",
    tagline: "For serious professionals",
    description: "Unlock custom domains, premium templates, and priority support.",
    priceMonthly: 9,
    priceYearly: 90,
    features: [
      "Unlimited portfolios",
      "Unlimited custom domains",
      "Premium templates",
      "Advanced AI customization",
      "HD image exports",
      "Priority support 24/7",
    ],
    isHighlighted: true,
    badge: "Most popular",
    order: 1,
    ctaText: "Start Pro",
    ctaHref: "/dashboard",
  },
];

/** Settings from the template's own manifest.ts, or null when it has none. */
async function manifestSettings(machineName) {
  const file = new URL(`../src/components/templates/${machineName}/manifest.ts`, import.meta.url);
  if (!fs.existsSync(file)) return null;
  // Manifests are plain data, so removing the TypeScript extras is not needed.
  const m = await import(`data:text/javascript;base64,${Buffer.from(fs.readFileSync(file, "utf8")).toString("base64")}`);
  return {
    defaultCustomization: m.TEMPLATE_DEFAULT_CUSTOMIZATION ?? {},
    customizationFields: m.TEMPLATE_CUSTOMIZATION_FIELDS ?? [],
    colorPresets: m.TEMPLATE_COLOR_PRESETS ?? [],
  };
}

/** `--new-only`: add the templates the database does not have yet and change nothing else. */
async function addNewTemplates() {
  await connectDB();
  const have = new Set((await Template.find({}, { machineName: 1 }).lean()).map((t) => t.machineName));
  const missing = Object.keys(TEMPLATE_SHELLS).filter((name) => !have.has(name));
  for (const machineName of missing) {
    await Template.create({
      machineName,
      ...TEMPLATE_SHELLS[machineName],
      defaultCustomization: {},
      customizationFields: [],
      ...(await manifestSettings(machineName)),
    });
  }
  console.log(`Already there: ${have.size}. Added ${missing.length}: ${missing.join(", ") || "none"}`);
  await mongoose.disconnect();
}

async function seedEssential() {
  console.log("\n🌱  Essential seed (Template shells + Pricing)\n");

  await connectDB();

  const componentKeys = listTemplateComponentKeys().filter((k) => k !== "test");

  const filled = [];
  for (const machineName of componentKeys) {
    const shell = TEMPLATE_SHELLS[machineName] || {
      name: machineName.charAt(0).toUpperCase() + machineName.slice(1),
      description: "",
      image: "",
      order: 0,
    };

    const existing = await Template.findOne({ machineName });
    const settings = existing?.customizationFields?.length ? null : await manifestSettings(machineName);
    if (settings) filled.push(machineName);
    if (!existing) {
      await Template.create({
        machineName,
        name: shell.name,
        description: shell.description,
        image: shell.image,
        order: shell.order,
        defaultCustomization: {},
        customizationFields: [],
        ...settings,
      });
    } else {
      existing.name = shell.name;
      existing.description = shell.description;
      existing.image = shell.image;
      existing.order = shell.order;
      if (settings) existing.set(settings);
      await existing.save();
    }
  }
  console.log(
    `📐  Template shells: ${componentKeys.join(", ")}`
  );
  console.log(`🎨  Settings filled from manifest.ts: ${filled.join(", ") || "none"}`);

  for (const p of PRICING_SEED) {
    await Pricing.findOneAndUpdate(
      { machineName: p.machineName },
      { $set: p },
      { upsert: true, new: true }
    );
  }
  console.log(`💰  Pricing: ${PRICING_SEED.map((p) => p.machineName).join(", ")}`);

  console.log("\n✅  Essential seed complete.\n");
  console.log("   → Change template settings: /dashboard/admin/templates\n");
  await mongoose.disconnect();
}

(process.argv.includes("--new-only") ? addNewTemplates : seedEssential)().catch((err) => {
  console.error("❌  Seed failed:", err.message);
  process.exit(1);
});
