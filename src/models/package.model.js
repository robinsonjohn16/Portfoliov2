import mongoose from "mongoose";

/**
 * Packages collection — defines subscription plan types (trial, paid).
 * Each user is linked to one package via User.packageId.
 * Use slug "trial" | "paid" to distinguish; isTrial is a convenience flag.
 */
const packageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      enum: { values: ["trial", "paid"], message: "Slug must be 'trial' or 'paid'" },
    },
    isTrial: {
      type: Boolean,
      required: true,
      default: false,
    },
    description: {
      type: String,
      default: "",
      maxlength: [300, "Description cannot exceed 300 characters"],
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export const Package =
  mongoose.models?.Package || mongoose.model("Package", packageSchema);
