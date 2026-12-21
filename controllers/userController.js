const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const userModel = require('../Models/userSchema');

const register = async (req, res, next) => {
    try {
        const { password, ...rest } = req.body;

        if (!password || typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const createdUser = await userModel.create({
            ...rest,
            password: hashedPassword
        });

        const userObj = createdUser.toObject();
        delete userObj.password;

        return res.status(201).json({
            message: "User Created Successfully",
            data: userObj
        });
    } catch (err) {
        return next(err);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await userModel.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({ message: "User Not Found" });
        }

        if (user.status === "inactive") {
            return res.status(403).json({ message: "Account is inactive" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Password is Incorrect" });
        }

        const payload = {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
            name: user.name
        };

        const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: "1d" });

        return res.status(200).json({
            message: "User Login Successfully",
            token,
            Token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                employeeId: user.employeeId,
                department: user.department,
                manager: user.manager,
                status: user.status
            }
        });
    } catch (err) {
        return next(err);
    }
};

// GET LOGGED-IN USER PROFILE
const getProfile = async (req, res, next) => {
    try {
        const user = await userModel.findById(req.user.id)
            .select("-password")
            .populate("department", "name")
            .populate("manager", "name email");

        if (!user) {
            return res.status(404).json({ message: "User Not Found" });
        }

        return res.status(200).json(user);
    } catch (err) {
        return next(err);
    }
};

// GET ALL USERS (ADMIN)
const getAllUsers = async (req, res, next) => {
    try {
        const filter = {};
        if (req.query.role) filter.role = req.query.role;
        if (req.query.department) filter.department = req.query.department;
        if (req.query.status) filter.status = req.query.status;

        const data = await userModel.find(filter)
            .select("-password")
            .populate("department", "name")
            .populate("manager", "name email");

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// GET ALL EMPLOYEES
const getEmployees = async (req, res, next) => {
    try {
        const data = await userModel.find({ role: "employee" })
            .select("-password")
            .populate("department", "name")
            .populate("manager", "name email");

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// GET ALL MANAGERS
const getManagers = async (req, res, next) => {
    try {
        const data = await userModel.find({ role: "manager" })
            .select("-password")
            .populate("department", "name");

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// GET USER BY ID
const getUserById = async (req, res, next) => {
    try {
        if (req.user.role === "employee" && req.user.id !== req.params.id) {
            return res.status(403).json({ message: "Access Denied" });
        }

        const data = await userModel.findById(req.params.id)
            .select("-password")
            .populate("department", "name")
            .populate("manager", "name email");

        if (!data) {
            return res.status(404).json({ message: "User Not Found" });
        }

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// UPDATE USER
const updateUser = async (req, res, next) => {
    try {
        if (req.user.role !== "admin" && req.user.id !== req.params.id) {
            return res.status(403).json({ message: "Access Denied" });
        }

        // Never allow password updates through this API.
        const { password, ...updateData } = req.body;

        // Non-admins cannot escalate their own role or account status.
        if (req.user.role !== "admin") {
            delete updateData.role;
            delete updateData.status;
        }

        const data = await userModel.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        )
            .select("-password")
            .populate("department", "name")
            .populate("manager", "name email");

        if (!data) {
            return res.status(404).json({ message: "User Not Found" });
        }

        return res.status(200).json({
            message: "User Updated Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

// DELETE USER
const deleteUser = async (req, res, next) => {
    try {
        const data = await userModel.findByIdAndDelete(req.params.id);

        if (!data) {
            return res.status(404).json({ message: "User Not Found" });
        }

        return res.status(200).json({ message: "User Deleted Successfully" });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    login,
    register,
    getProfile,
    getAllUsers,
    getEmployees,
    getManagers,
    getUserById,
    updateUser,
    deleteUser
};
