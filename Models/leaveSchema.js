
const mongoose = require("mongoose");

const leaveSchema = mongoose.Schema({

    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Please select employee"]
    },

    leaveType: {
        type: String,
        enum: ["casual", "sick", "earned", "emergency"],
        required: [true, "Please select leave type"]
    },

    fromDate: {
        type: Date,
        required: [true, "Please enter leave starting date"]
    },

    toDate: {
        type: Date,
        required: [true, "Please enter leave ending date"]
    },

    totalDays: {
        type: Number,
        required: [true, "Please enter total leave days"],
        min: [1, "Leave must be at least one day"]
    },

    reason: {
        type: String,
        required: [true, "Please enter leave reason"],
        minlength: [5, "Reason must contain at least 5 characters"],
        trim: true
    },

    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },

    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    reviewComment: {
        type: String,
        default: "",
        trim: true
    }

}, { timestamps: true });


const leaveModel = mongoose.model("leave", leaveSchema);

module.exports = leaveModel;
