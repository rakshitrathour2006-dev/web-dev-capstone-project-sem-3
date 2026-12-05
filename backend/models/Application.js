const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resumeUrl: { type: String, required: true },
    coverNote: { type: String, default: "" },
    status: {
      type: String,
      enum: ["applied", "shortlisted", "interview", "rejected"],
      default: "applied",
    },
    recruiterNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

// Prevents a candidate from applying to the same job more than once
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);