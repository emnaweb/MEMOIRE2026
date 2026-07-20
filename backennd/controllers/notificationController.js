const Notification = require('../models/Notifcation');

// =======================
// GET ALL NOTIFICATIONS
// =======================
exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ userId: req.user.id })
            .sort({ createdAt: -1 })
            .limit(50);

        const unreadCount = await Notification.countDocuments({
            userId: req.user.id,
            read: false
        });

        res.json({ notifications, unreadCount });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// =======================
// MARK ONE AS READ
// =======================
exports.markAsRead = async (req, res) => {
    try {
        const notif = await Notification.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { read: true },
            { new: true }
        );

        if (!notif) {
            return res.status(404).json({ message: "Notification not found" });
        }

        res.json({ message: "Marked as read", notification: notif });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// =======================
// MARK ALL AS READ
// =======================
exports.markAllAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { userId: req.user.id, read: false },
            { read: true }
        );

        res.json({ message: "All notifications marked as read" });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// =======================
// DELETE NOTIFICATION
// =======================
exports.deleteNotification = async (req, res) => {
    try {
        await Notification.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        res.json({ message: "Notification deleted" });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// =======================
// DELETE ALL (clear)
// =======================
exports.clearAll = async (req, res) => {
    try {
        await Notification.deleteMany({ userId: req.user.id });
        res.json({ message: "All notifications cleared" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};