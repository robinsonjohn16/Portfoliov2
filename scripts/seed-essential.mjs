/**
 * Essential seed — reference data only (Templates + Pricing).
 * Run:  npm run seed:essential
 * Requires .env.local with MONGODB_URI set.
 *
 * Use this after a fresh DB or when templates/pricing are missing.
 * Templates are required for portfolios to render; pricing for /pricing and dashboard.
 */

import mongoose from "mongoose";
import connectDB from "../src/lib/db.js";
import { Template } from "../src/models/template.model.js";
import { Pricing } from "../src/models/pricing.model.js";

const APP_NAME = (process.env.NEXT_PUBLIC_APP_NAME || "portfolify.io").trim();
const BRAND_DOMAIN = (
  process.env.NEXT_PUBLIC_BRAND_DOMAIN ||
  process.env.NEXT_PUBLIC_ROOT_DOMAIN ||
  process.env.NEXT_PUBLIC_MAIN_DOMAIN ||
  "portfolify.io"
).trim().toLowerCase();

const TEMPLATES_SEED = [
  {
    name: "Elegance",
    machineName: "elegance",
    description: "Cream and amber, serif accents, generous whitespace. Perfect for designers and writers.",
    image: "https://picsum.photos/seed/elegance/800/600",
    order: 0,
    defaultCustomization: {
      primaryColor:    "#d97706",
      secondaryColor:  "#b45309",
      backgroundColor: "#faf9f6",
      textColor:       "#1c1917",
      textMutedColor:  "#78716c",
      borderRadius:    "12px",
      headingFont:     "",
      bodyFont:        "",
      fontSize:        "16",
      lineHeight:      "1.6",
      letterSpacing:   "0",
    },
  },
  {
    name: "The Minimalist",
    machineName: "minimal",
    description: "Clean, typography-focused layout. Renders with Elegance until a Minimal component exists.",
    image: "https://picsum.photos/seed/minimal/800/600",
    order: 1,
    defaultCustomization: {
      primaryColor:    "#0f172a",
      secondaryColor:  "#334155",
      backgroundColor: "#ffffff",
      textColor:       "#0f172a",
      textMutedColor:  "#64748b",
      borderRadius:    "8px",
      headingFont:     "",
      bodyFont:        "",
      fontSize:        "16",
      lineHeight:      "1.6",
      letterSpacing:   "0",
    },
  },
  {
    name: "Care",
    machineName: "care",
    description: "Trustworthy, professional, calming. Designed for medical professionals.",
    image: "https://picsum.photos/seed/care/800/600",
    order: 2,
    defaultCustomization: {
      primaryColor:    "#0284c7",
      secondaryColor:  "#0369a1",
      backgroundColor: "#f8fafc",
      textColor:       "#0f172a",
      textMutedColor:  "#475569",
      borderRadius:    "12px",
      headingFont:     "",
      bodyFont:        "",
      fontSize:        "16",
      lineHeight:      "1.6",
      letterSpacing:   "0",
    },
  },
  {
    name: "Aurora",
    machineName: "aurora",
    description: "Premium, modern personal portfolio with bold typography, animated aurora hero, and smooth interactions. Built for professionals who want to stand out.",
    image: "https://picsum.photos/seed/aurora/800/600",
    order: 3,
    defaultCustomization: {
      primaryColor:    "#7c3aed",
      secondaryColor:  "#06b6d4",
      backgroundColor: "#ffffff",
      textColor:       "#0b1020",
      textMutedColor:  "#5b6477",
      borderRadius:    "18px",
      headingFont:     "",
      bodyFont:        "",
      fontSize:        "16",
      lineHeight:      "1.6",
      letterSpacing:   "0",
    },
  },
  {
    name: "Atelier",
    machineName: "atelier",
    description: "Editorial-minimal template with elegant serif typography, GSAP scroll reveals, magnetic CTAs, and a quiet marquee skill strip. Built for designers, writers, and quiet practitioners.",
    image: "https://picsum.photos/seed/atelier/800/600",
    order: 4,
    defaultCustomization: {
      primaryColor:    "#111111",
      secondaryColor:  "#6b6b6b",
      backgroundColor: "#f5f3ee",
      textColor:       "#161513",
      textMutedColor:  "#7a766f",
      borderRadius:    "2px",
      headingFont:     "",
      bodyFont:        "",
      fontSize:        "16",
      lineHeight:      "1.55",
      letterSpacing:   "0",
    },
  },
  {
    name: "Noir",
    machineName: "noir",
    description: "Dark editorial magazine template with oversized typography, bento skills grid, and gold accents. Built for creatives who want drama and impact.",
    image: "https://picsum.photos/seed/noir/800/600",
    order: 5,
    defaultCustomization: {
      primaryColor:    "#C9A84C",
      secondaryColor:  "#8B7FFF",
      backgroundColor: "#0C0C0C",
      textColor:       "#F0EBE1",
      textMutedColor:  "#8A8070",
      borderRadius:    "4px",
      headingFont:     "",
      bodyFont:        "",
      fontSize:        "16",
      lineHeight:      "1.6",
      letterSpacing:   "0",
    },
  },
  {
    name: 'Prestige',
    machineName: 'prestige',
    description: 'High-end executive portfolio with digital silk Three.js interactions.',
    thumbnail: '/templates/prestige.png',
    category: 'Professional',
    isPremium: true,
    defaultCustomization: {
      primaryColor: '#000000',
      backgroundColor: '#ffffff',
      headingFont: 'Playfair Display',
      bodyFont: 'Inter'
    }
  },
];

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
  console.log("\n🌱  Essential seed (Templates + Pricing)\n");

  await connectDB();

  for (const t of TEMPLATES_SEED) {
    await Template.findOneAndUpdate(
      { machineName: t.machineName },
      { $set: t },
      { upsert: true, new: true }
    );
  }
  console.log(`📐  Templates: ${TEMPLATES_SEED.map((t) => t.machineName).join(", ")}`);

  for (const p of PRICING_SEED) {
    await Pricing.findOneAndUpdate(
      { machineName: p.machineName },
      { $set: p },
      { upsert: true, new: true }
    );
  }
  console.log(`💰  Pricing: ${PRICING_SEED.map((p) => p.machineName).join(", ")}`);

  console.log("\n✅  Essential seed complete.\n");
  await mongoose.disconnect();
}

seedEssential().catch((err) => {
  console.error("❌  Seed failed:", err.message);
  process.exit(1);
});
