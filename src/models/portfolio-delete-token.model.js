import mongoose from "mongoose";

const portfolioDeleteTokenSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  portfolioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Portfolio",
    required: true,
    index: true,
  },
  tokenHash: {
    type: String,
    required: true,
    unique: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 },
  },
});

if (mongoose.models?.PortfolioDeleteToken) {
  delete mongoose.models.PortfolioDeleteToken;
}

export const PortfolioDeleteToken = mongoose.model(
  "PortfolioDeleteToken",
  portfolioDeleteTokenSchema
);
