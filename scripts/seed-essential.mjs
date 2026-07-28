/**
 * Essential seed — reference data only (Pricing + template shells).
 * Run:  npm run seed:essential
 *
 * Template customization (defaultCustomization + customizationFields) is NOT seeded here.
 * Use Dashboard → Template setup (/dashboard/admin/templates) to import manifest JSON.
 */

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
    image: "https://picsum.photos/seed/elegance/800/600",
    order: 0,
  },
  writer: {
    name: "Writer",
    description:
      "Editorial monochrome, Playfair headlines, asymmetric card corners, framed layout.",
    image: "https://picsum.photos/seed/writer/800/600",
    order: 1,
  },
  creative: {
    name: "Creative",
    description:
      "Bold orange accents, parallax hero cards, motion-rich layout for designers and makers.",
    image: "https://picsum.photos/seed/creative/800/600",
    order: 2,
  },
  care: {
    name: "Care",
    description:
      "Soft clinical blues, floating pill nav, portrait hero. Built for doctors, therapists, and clinics.",
    image: "https://picsum.photos/seed/care/800/600",
    order: 3,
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

async function seedEssential() {
  console.log("\n🌱  Essential seed (Template shells + Pricing)\n");

  await connectDB();

  const componentKeys = listTemplateComponentKeys().filter((k) => k !== "test");

  for (const machineName of componentKeys) {
    const shell = TEMPLATE_SHELLS[machineName] || {
      name: machineName.charAt(0).toUpperCase() + machineName.slice(1),
      description: "",
      image: "",
      order: 0,
    };

    const existing = await Template.findOne({ machineName });
    if (!existing) {
      await Template.create({
        machineName,
        name: shell.name,
        description: shell.description,
        image: shell.image,
        order: shell.order,
        defaultCustomization: {},
        customizationFields: [],
      });
    } else {
      existing.name = shell.name;
      existing.description = shell.description;
      existing.image = shell.image;
      existing.order = shell.order;
      await existing.save();
    }
  }
  console.log(
    `📐  Template shells: ${componentKeys.join(", ")} (customization via admin setup)`
  );

  for (const p of PRICING_SEED) {
    await Pricing.findOneAndUpdate(
      { machineName: p.machineName },
      { $set: p },
      { upsert: true, new: true }
    );
  }
  console.log(`💰  Pricing: ${PRICING_SEED.map((p) => p.machineName).join(", ")}`);

  console.log("\n✅  Essential seed complete.\n");
  console.log("   → Import customization: /dashboard/admin/templates\n");
  await mongoose.disconnect();
}

seedEssential().catch((err) => {
  console.error("❌  Seed failed:", err.message);
  process.exit(1);
});
