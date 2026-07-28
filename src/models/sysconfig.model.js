import mongoose from "mongoose";

/**
 * Key/value app settings editable from admin (trial length, etc.).
 * Seeded defaults live in `@/lib/sysconfig`.
 */
const sysConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: [80, "Key cannot exceed 80 characters"],
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    type: {
      type: String,
      enum: ["number", "string", "boolean"],
      default: "string",
    },
    label: {
      type: String,
      default: "",
      maxlength: [120, "Label cannot exceed 120 characters"],
    },
    description: {
      type: String,
      default: "",
      maxlength: [400, "Description cannot exceed 400 characters"],
    },
    group: {
      type: String,
      default: "general",
      trim: true,
      maxlength: [40, "Group cannot exceed 40 characters"],
    },
  },
  { timestamps: true }
);

export const SysConfig =
  mongoose.models?.SysConfig || mongoose.model("SysConfig", sysConfigSchema);
