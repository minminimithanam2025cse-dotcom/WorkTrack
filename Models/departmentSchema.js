const { default: mongoose } = require("mongoose");

let departmentSchema = mongoose.Schema({
     name: {
        type: String,
        required: [true, "Please enter department name"],
        unique: true,
        trim: true
    },
    description: {
        type: String,
        required: [true, "Please enter description"]
    },
    manager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    }

},{timestamps:true});

let departmentModel = mongoose.model("Department", departmentSchema)

module.exports = departmentModel;