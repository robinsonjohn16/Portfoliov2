import mongoose from "mongoose";

const domainSchema = new mongoose.Schema(
  {
    domain: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      index: true,
      default: "",
    },
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Portfolio",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["subdomain", "custom"],
      required: true,
      index: true,
    },
    isPrimary: {
      type: Boolean,
      default: false,
    },
    redirectTo: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// One domain string per portfolio (e.g. one robinson.portfolio.com per portfolio)
domainSchema.index({ domain: 1, portfolioId: 1 }, { unique: true });
// Most common query pattern: Domain.find({ portfolioId, type: "subdomain" })
domainSchema.index({ portfolioId: 1, type: 1 });

export const Domain =
  mongoose.models?.Domain || mongoose.model("Domain", domainSchema);
