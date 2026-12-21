
const mongoose = require("mongoose");

const notificationSchema = mongoose.Schema({

    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Please select notification recipient"]
    },

    title: {
        type: String,
        required: [true, "Please enter notification title"],
        minlength: [3, "Title must contain at least 3 characters"],
        trim: true
    },

    message: {
        type: String,
        required: [true, "Please enter notification message"],
        minlength: [5, "Message must contain at least 5 characters"],
        trim: true
    },

    type: {
        type: String,
        enum: [
            "task",
            "attendance",
            "leave",
            "announcement",
            "general"
        ],
        default: "general"
    },

    isRead: {
        type: Boolean,
        default: false
    },

    relatedId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    }

}, { timestamps: true });


const notificationModel = mongoose.model(
    "notifications",
    notificationSchema
);

module.exports = notificationModel;
