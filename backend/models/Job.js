const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    jobType: {
      type: String,
      enum: ["full-time", "internship", "part-time", "contract"],
      required: true,
    },
    workMode: {
      type: String,
      enum: ["remote", "on-site", "hybrid"],
      required: true,
    },
    location: { type: String, required: true, trim: true },
    stipendOrSalary: { type: String, required: true, trim: true },
    experienceLevel: {
      type: String,
      enum: ["fresher", "0-1 years", "1-3 years", "3+ years"],
      default: "fresher",
    },
    skillsRequired: [{ type: String, trim: true }],
    eligibility: { type: String, trim: true },
    deadline: { type: Date, required: true },
    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "published",
    },
    isReported: { type: Boolean, default: false },
    reportReason: { type: String, default: "" },
  },
  { timestamps: true }
);

jobSchema.index({ title: "text", description: "text", skillsRequired: "text" });

module.exports = mongoose.model("Job", jobSchema);