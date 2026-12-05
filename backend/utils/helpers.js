const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const User = require("../models/User");

// "react, node ,react" or ["react","node"] -> ["react","node"]
const toList = (value) => {
  const arr = Array.isArray(value) ? value : String(value ?? "").split(",");
  return [...new Set(arr.map((s) => String(s).trim()).filter(Boolean))];
};

// Escape user text before putting it inside a RegExp
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isValidId = (id) => mongoose.isValidObjectId(id);

// Treat a deadline like "2026-12-31" as the END of that day
const parseDeadline = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCHours(23, 59, 59, 999);
  return d;
};

const httpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const notify = async (recipientId, { title, message, type = "application_status", link = "" }) => {
  try {
    await Notification.create({ recipientId, title, message, type, link });
  } catch (error) {
    console.error("Notification failed:", error.message);
  }
};

const notifyAdmins = async (payload) => {
  const admins = await User.find({ role: "admin", isActive: true }).select("_id");
  await Promise.all(admins.map((a) => notify(a._id, { type: "moderation", ...payload })));
};

module.exports = { toList, escapeRegex, isValidId, parseDeadline, httpError, notify, notifyAdmins };
