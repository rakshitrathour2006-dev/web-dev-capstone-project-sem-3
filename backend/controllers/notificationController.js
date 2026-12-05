const Notification = require("../models/Notification");
const { isValidId } = require("../utils/helpers");

// GET /api/notifications
const list = async (req, res) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipientId: req.user._id }).sort({ createdAt: -1 }).limit(50),
    Notification.countDocuments({ recipientId: req.user._id, isRead: false }),
  ]);
  res.json({ notifications, unreadCount });
};

// PATCH /api/notifications/:id/read
const markRead = async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "Notification not found" });
  const n = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipientId: req.user._id },
    { isRead: true },
    { returnDocument: "after" }
  );
  if (!n) return res.status(404).json({ message: "Notification not found" });
  res.json({ notification: n });
};

// PATCH /api/notifications/read-all
const markAllRead = async (req, res) => {
  await Notification.updateMany({ recipientId: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: "All notifications marked as read" });
};

module.exports = { list, markRead, markAllRead };
