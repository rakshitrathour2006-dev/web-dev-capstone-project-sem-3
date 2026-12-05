const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["candidate", "employer", "admin"],
      default: "candidate",
    },
    isApproved: { type: Boolean, default: true }, // Set to false on signup if employers need approval
    isActive: { type: Boolean, default: true },   // Admin can deactivate/ban users
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);