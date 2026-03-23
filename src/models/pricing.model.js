import mongoose from "mongoose";

const pricingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    machineName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [50, "Machine name cannot exceed 50 characters"],
    },
    tagline: {
      type: String,
      default: "",
      maxlength: [120, "Tagline cannot exceed 120 characters"],
    },
    description: {
      type: String,
      default: "",
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    priceMonthly: {
      type: Number,
      default: 0,
      min: 0,
    },
    priceYearly: {
      type: Number,
      default: 0,
      min: 0,
    },
    features: {
      type: [String],
      default: [],
    },
    isHighlighted: {
      type: Boolean,
      default: false,
    },
    badge: {
      type: String,
      default: "",
      trim: true,
      maxlength: [40, "Badge cannot exceed 40 characters"],
    },
    order: {
      type: Number,
      default: 0,
    },
    ctaText: {
      type: String,
      default: "Get started",
      trim: true,
      maxlength: [60, "CTA text cannot exceed 60 characters"],
    },
    ctaHref: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

export const Pricing =
  mongoose.models?.Pricing || mongoose.model("Pricing", pricingSchema);
