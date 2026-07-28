import mongoose from "mongoose";

const fileAttachmentSchema = new mongoose.Schema(
  {
    fieldId: { type: String, required: true },
    fieldLabel: { type: String, default: "" },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, default: "" },
    size: { type: Number, required: true }, // bytes
    url: { type: String, required: true },
  },
  { _id: false }
);

const contactSubmissionSchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Portfolio",
      required: true,
      index: true,
    },
    // key-value pairs of fieldId → value
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    files: { type: [fileAttachmentSchema], default: [] },
    // sum of all file sizes in this submission (bytes)
    totalFileSizeBytes: { type: Number, default: 0 },
    isRead: { type: Boolean, default: false, index: true },
    submitterIp: { type: String, default: "" },
  },
  {
    timestamps: true,
  }
);

contactSubmissionSchema.index({ portfolioId: 1, createdAt: -1 });

export const ContactSubmission =
  mongoose.models?.ContactSubmission ||
  mongoose.model("ContactSubmission", contactSubmissionSchema);
