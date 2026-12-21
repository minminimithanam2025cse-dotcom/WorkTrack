
const mongoose = require('mongoose');

let attendanceSchema = mongoose.Schema({

    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Please select employee"]
    },

    date: {
        type: Date,
        required: [true, "Please enter attendance date"]
    },

    checkIn: {
        type: Date,
        default: null
    },

    checkOut: {
        type: Date,
        default: null
    },

    status: {
        type: String,
        enum: ["present", "absent", "late", "half-day"],
        default: "present"
    },

    workDuration: {
        type: Number,
        default: 0
    }

}, { timestamps: true });

attendanceSchema.index(
    { employee: 1, date: 1 },
    { unique: true }
);

let attendanceModel = mongoose.model("attendance", attendanceSchema);

module.exports = attendanceModel;
