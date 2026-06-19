import mongoose from "mongoose";

const verificationTokenSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  codeHash: {
    type: String,
    required: true,
  },
  attempts: {
    type: Number,
    default: 0,
  },
  type: {
    type: String,
    enum: ["email_verification"],
    default: "email_verification",
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 }, // MongoDB TTL — auto-deletes expired docs
  },
});

if (mongoose.models?.VerificationToken) {
  delete mongoose.models.VerificationToken;
}

export const VerificationToken = mongoose.model(
  "VerificationToken",
  verificationTokenSchema
);
