const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    subject: {
      type: String,
      default: "General",
    },
    tags: {
      type: [String],
      default: [],
    },
    filePath: {
      type: String,
    },
    fileUrl: {
      type: String,
    },
    fileType: {
      type: String,
      default: "pdf",
    },
    status: {
      type: String,
      enum: ["approved", "pending"],
      default: "approved",
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    downloadsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resource", resourceSchema);