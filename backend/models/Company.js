const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    employerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    website: { type: String, trim: true },
    logoUrl: { type: String, default: "" },
    location: { type: String, trim: true },
    recruiterDetails: {
      name: { type: String, required: true, trim: true },
      designation: { type: String, trim: true },
      contactEmail: { type: String, required: true, trim: true },
      contactPhone: { type: String, trim: true },
    },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Company", companySchema);