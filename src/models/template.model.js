import mongoose from "mongoose";

const templateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    machineName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [50, "Machine name cannot exceed 50 characters"],
    },
    description: {
      type: String,
      default: "",
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    defaultCustomization: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
    customizationFields: {
      type: [mongoose.Schema.Types.Mixed],
      default: () => [],
    },
    /** Curated color combos — applied into portfolio.customization on click */
    colorPresets: {
      type: [mongoose.Schema.Types.Mixed],
      default: () => [],
    },
    isDarkMode: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Next.js hot reload can keep a stale compiled model missing newer paths (e.g. colorPresets).
if (mongoose.models?.Template && !mongoose.models.Template.schema.path("colorPresets")) {
  delete mongoose.models.Template;
}

export const Template =
  mongoose.models?.Template || mongoose.model("Template", templateSchema);
