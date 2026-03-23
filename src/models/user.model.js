import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    // Optional: only present for credential-based accounts
    password: {
      type: String,
      select: false,
      default: null,
    },
    image: {
      type: String,
      default: null,
    },
    phonecode: {
      type: String,
      default: null,
      trim: true,
      maxlength: [30, "Phone code cannot exceed 30 characters"],
    },
    phone: {
      type: String,
      default: null,
      trim: true,
      maxlength: [30, "Phone cannot exceed 30 characters"],
    },
    emailVerified: {
      type: Date,
      default: null,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Subscription: user is linked to one package (trial or paid)
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      default: null,
    },
    // When set, trial access ends at this date (for trial package users)
    trialEndsAt: {
      type: Date,
      default: null,
    },
    // AI wallet: tokens for AI features (e.g. resume parse). Default 50 = 5 free usages (10 tokens each).
    aiTokens: {
      type: Number,
      default: 50,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const User =
  mongoose.models?.User || mongoose.model("User", userSchema);
