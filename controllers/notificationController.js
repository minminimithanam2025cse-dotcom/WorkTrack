const notificationModel = require('../Models/notificationSchema');

// CREATE NOTIFICATION
const createNotification = async (req, res, next) => {
    try {
        const data = await notificationModel.create(req.body);

        return res.status(201).json({
            message: "Notification Created Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

// GET ALL NOTIFICATIONS
const getNotifications = async (req, res, next) => {
    try {
        const filter = {};
        if (req.user.role !== "admin") {
            filter.recipient = req.user.id;
        } else if (req.query.recipient) {
            filter.recipient = req.query.recipient;
        }

        if (req.query.isRead !== undefined) {
            filter.isRead = req.query.isRead === "true";
        }
        if (req.query.type) {
            filter.type = req.query.type;
        }

        const data = await notificationModel.find(filter)
            .populate("recipient", "name email role")
            .sort({ createdAt: -1 });

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// GET NOTIFICATION BY ID
const getNotificationById = async (req, res, next) => {
    try {
        const data = await notificationModel.findById(req.params.id)
            .populate("recipient", "name email role");

        if (!data) {
            return res.status(404).json({ message: "Notification Not Found" });
        }

        if (req.user.role !== "admin" && data.recipient._id.toString() !== req.user.id) {
            return res.status(403).json({ message: "Access Denied" });
        }

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// UPDATE NOTIFICATION
const updateNotification = async (req, res, next) => {
    try {
        const existing = await notificationModel.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ message: "Notification Not Found" });
        }

        if (req.user.role !== "admin" && existing.recipient.toString() !== req.user.id) {
            return res.status(403).json({ message: "Access Denied" });
        }

        const updateData = req.user.role === "admin"
            ? req.body
            : { isRead: req.body.isRead !== undefined ? req.body.isRead : true };

        const data = await notificationModel.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            message: "Notification Updated Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

// MARK ALL NOTIFICATIONS AS READ
const markAllAsRead = async (req, res, next) => {
    try {
        const result = await notificationModel.updateMany(
            { recipient: req.user.id, isRead: false },
            { $set: { isRead: true } }
        );

        return res.status(200).json({
            message: "Notifications marked as read",
            modifiedCount: result.modifiedCount
        });
    } catch (err) {
        return next(err);
    }
};

// DELETE NOTIFICATION
const deleteNotification = async (req, res, next) => {
    try {
        const existing = await notificationModel.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ message: "Notification Not Found" });
        }

        if (req.user.role !== "admin" && existing.recipient.toString() !== req.user.id) {
            return res.status(403).json({ message: "Access Denied" });
        }

        await notificationModel.findByIdAndDelete(req.params.id);

        return res.status(200).json({ message: "Notification Deleted Successfully" });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    createNotification,
    getNotifications,
    getNotificationById,
    updateNotification,
    markAllAsRead,
    deleteNotification
};
