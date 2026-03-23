import mongoose from "mongoose";

/**
 * Accounts collection — one row per provider login linked to a user.
 * Mirrors the OAuth account returned by NextAuth (Google, etc.).
 */
const accountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    provider: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    providerAccountId: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Compound unique — one account row per provider per user
accountSchema.index({ provider: 1, providerAccountId: 1 }, { unique: true });

export const Account =
  mongoose.models?.Account || mongoose.model("Account", accountSchema);
