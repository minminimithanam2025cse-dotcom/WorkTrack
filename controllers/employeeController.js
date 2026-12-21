const userModel = require('../Models/userSchema');
const taskModel = require('../Models/taskSchema');
const attendanceModel = require('../Models/attendanceSchema');
const leaveModel = require('../Models/leaveSchema');
const notificationModel = require('../Models/notificationSchema');
const { normalizeDay, calculateWorkDuration } = require('./attendanceController');

// EMPLOYEE DASHBOARD SUMMARY
const getEmployeeDashboard = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const today = normalizeDay(new Date());
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

        const [profile, tasks, monthAttendance, todayAttendance, leaves, unreadNotifications] = await Promise.all([
            userModel.findById(userId)
                .select("-password")
                .populate("department", "name")
                .populate("manager", "name email"),
            taskModel.find({ assignedTo: userId }).select("status"),
            attendanceModel.find({ employee: userId, date: { $gte: monthStart } }),
            attendanceModel.findOne({ employee: userId, date: today }),
            leaveModel.find({ employee: userId }).select("status totalDays"),
            notificationModel.countDocuments({ recipient: userId, isRead: false })
        ]);

        if (!profile) {
            return res.status(404).json({ message: "User Not Found" });
        }

        const taskSummary = {
            total: tasks.length,
            pending: tasks.filter((t) => t.status === "pending").length,
            inProgress: tasks.filter((t) => t.status === "in-progress").length,
            completed: tasks.filter((t) => t.status === "completed").length
        };

        const attendanceSummary = {
            present: monthAttendance.filter((a) => a.status === "present").length,
            late: monthAttendance.filter((a) => a.status === "late").length,
            halfDay: monthAttendance.filter((a) => a.status === "half-day").length,
            absent: monthAttendance.filter((a) => a.status === "absent").length,
            totalHours: Number(
                monthAttendance.reduce((sum, a) => sum + (a.workDuration || 0), 0).toFixed(2)
            ),
            today: todayAttendance
        };

        const leaveSummary = {
            total: leaves.length,
            pending: leaves.filter((l) => l.status === "pending").length,
            approved: leaves.filter((l) => l.status === "approved").length,
            rejected: leaves.filter((l) => l.status === "rejected").length
        };

        return res.status(200).json({
            profile,
            taskSummary,
            attendanceSummary,
            leaveSummary,
            unreadNotifications
        });
    } catch (err) {
        return next(err);
    }
};

// GET MY TASKS
const getMyTasks = async (req, res, next) => {
    try {
        const filter = { assignedTo: req.user.id };
        if (req.query.status) filter.status = req.query.status;
        if (req.query.priority) filter.priority = req.query.priority;

        const tasks = await taskModel.find(filter)
            .populate("assignedBy", "name email")
            .populate("department", "name")
            .sort({ dueDate: 1 });

        return res.status(200).json(tasks);
    } catch (err) {
        return next(err);
    }
};

// UPDATE MY TASK STATUS
const updateMyTaskStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!status) {
            return res.status(400).json({ message: "Status is required" });
        }

        const task = await taskModel.findOneAndUpdate(
            { _id: req.params.id, assignedTo: req.user.id },
            { status },
            { new: true, runValidators: true }
        )
            .populate("assignedBy", "name email")
            .populate("department", "name");

        if (!task) {
            return res.status(404).json({ message: "Task Not Found or Not Assigned to You" });
        }

        return res.status(200).json({
            message: "Task Status Updated Successfully",
            data: task
        });
    } catch (err) {
        return next(err);
    }
};

// GET MY ATTENDANCE
const getMyAttendance = async (req, res, next) => {
    try {
        const attendance = await attendanceModel.find({ employee: req.user.id })
            .sort({ date: -1 });

        return res.status(200).json(attendance);
    } catch (err) {
        return next(err);
    }
};

// CHECK IN FOR TODAY
const checkIn = async (req, res, next) => {
    try {
        const today = normalizeDay(new Date());
        const existing = await attendanceModel.findOne({
            employee: req.user.id,
            date: today
        });

        if (existing) {
            return res.status(409).json({
                message: "Already checked in for today",
                data: existing
            });
        }

        const now = new Date();
        const data = await attendanceModel.create({
            employee: req.user.id,
            date: today,
            checkIn: now,
            status: req.body.status || "present"
        });

        return res.status(201).json({
            message: "Checked In Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

// CHECK OUT FOR TODAY
const checkOut = async (req, res, next) => {
    try {
        const today = normalizeDay(new Date());
        const existing = await attendanceModel.findOne({
            employee: req.user.id,
            date: today
        });

        if (!existing || !existing.checkIn) {
            return res.status(400).json({ message: "No check-in record found for today" });
        }

        if (existing.checkOut) {
            return res.status(409).json({
                message: "Already checked out for today",
                data: existing
            });
        }

        const now = new Date();
        existing.checkOut = now;
        existing.workDuration = calculateWorkDuration(existing.checkIn, now);
        await existing.save();

        return res.status(200).json({
            message: "Checked Out Successfully",
            data: existing
        });
    } catch (err) {
        return next(err);
    }
};

// GET MY LEAVES
const getMyLeaves = async (req, res, next) => {
    try {
        const filter = { employee: req.user.id };
        if (req.query.status) filter.status = req.query.status;

        const leaves = await leaveModel.find(filter)
            .populate("reviewedBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json(leaves);
    } catch (err) {
        return next(err);
    }
};

// GET MY NOTIFICATIONS
const getMyNotifications = async (req, res, next) => {
    try {
        const notifications = await notificationModel.find({ recipient: req.user.id })
            .sort({ createdAt: -1 });

        return res.status(200).json(notifications);
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    getEmployeeDashboard,
    getMyTasks,
    updateMyTaskStatus,
    getMyAttendance,
    checkIn,
    checkOut,
    getMyLeaves,
    getMyNotifications
};
