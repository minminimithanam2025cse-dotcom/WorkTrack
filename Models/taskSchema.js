
const mongoose = require("mongoose");

let taskSchema = mongoose.Schema({

    title: {
        type: String,
        required: [true, "Please enter task title"],
        minlength: [3, "Task title must contain at least 3 characters"],
        trim: true
    },

    description: {
        type: String,
        required: [true, "Please enter task description"],
        trim: true
    },

    assignedTo: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],

    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Please select manager"]
    },

    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
        default: null
    },

    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium"
    },

    status: {
        type: String,
        enum: ["pending", "in-progress", "completed"],
        default: "pending"
    },

    startDate: {
        type: Date,
        required: [true, "Please enter start date"]
    },

    dueDate: {
        type: Date,
        required: [true, "Please enter due date"]
    }

}, { timestamps: true });

let taskModel = mongoose.model("tasks", taskSchema);

module.exports = taskModel;
