const { default: mongoose } = require("mongoose");

let userSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please enter your name"],
        minlength: [3, "Name must contain at least 3 characters"],
        maxlength: [30, "Name cannot exceed 30 characters"],
    },

    email: {
        type: String,
        required: [true, "Please enter your email"],
        unique: [true,"Email Already Register"],
        trim: true,
        lowercase: true
    },

    password: {
        type: String,
        required: [true, "Please enter your password"],
        minlength: [8, "Password must contain at least 8 characters"]
    },

    role: {
        type: String,
        required: [true, "Please select a role"],
        enum: {
            values: ["admin", "manager", "employee"],
            message: "Invalid user role"
        },
        default: "employee"
    },

    employeeId: {
        type: String,
        unique: [true,"EmployeeId Already Registered"],
        sparse: true,
        trim: true
    },

    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
        default: null
    },

    manager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    phone: {
        type: String,
        required:[true,"Enter the Mobile Number"],
        unique: [true,"Mobile Number Already Register"]
    },

    status: {
        type: String,
        enum: {
            values: ["active", "inactive"],
            message: "Invalid account status"
        },
        default: "active"
    }


},{ timestamps: true })

let userModel = mongoose.model("User",userSchema);



module.exports = userModel;