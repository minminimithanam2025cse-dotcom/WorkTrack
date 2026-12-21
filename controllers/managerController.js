const userModel = require('../Models/userSchema');
const taskModel = require('../Models/taskSchema');
const attendanceModel = require('../Models/attendanceSchema');
const leaveModel = require('../Models/leaveSchema');
const notificationModel = require('../Models/notificationSchema');
const { normalizeDay } = require('./attendanceController');

async function getManagedEmployeesFilter(user) {
    if (user.role === "admin") {
        return { role: "employee" };
    }

    const managerDoc = await userModel.findById(user.id).select("department");
    const orConditions = [{ manager: user.id }];
    if (managerDoc && managerDoc.department) {
        orConditions.push({ department: managerDoc.department });
    }

    return {
        role: "employee",
        $or: orConditions
    };
}

// MANAGER DASHBOARD SUMMARY
const getManagerDashboard = async (req, res, next) => {
    try {
        const empFilter = await getManagedEmployeesFilter(req.user);
        const teamMembers = await userModel.find(empFilter).select("_id");
        const teamIds = teamMembers.map((m) => m._id);

        const today = normalizeDay(new Date());

        const taskFilter = req.user.role === "admin"
            ? {}
            : { $or: [{ assignedBy: req.user.id }, { assignedTo: { $in: teamIds } }] };

        const [tasks, todayAttendanceCount, pendingLeavesCount] = await Promise.all([
            taskModel.find(taskFilter).select("status"),
            attendanceModel.countDocuments({ employee: { $in: teamIds }, date: today }),
            leaveModel.countDocuments({ employee: { $in: teamIds }, status: "pending" })
        ]);

        const taskSummary = {
            total: tasks.length,
            pending: tasks.filter((t) => t.status === "pending").length,
            inProgress: tasks.filter((t) => t.status === "in-progress").length,
            completed: tasks.filter((t) => t.status === "completed").length
        };

        return res.status(200).json({
            teamCount: teamIds.length,
            todayAttendanceCount,
            pendingLeavesCount,
            taskSummary
        });
    } catch (err) {
        return next(err);
    }
};

// GET TEAM MEMBERS
const getTeamMembers = async (req, res, next) => {
    try {
        const empFilter = await getManagedEmployeesFilter(req.user);
        const team = await userModel.find(empFilter)
            .select("-password")
            .populate("department", "name")
            .populate("manager", "name email");

        return res.status(200).json(team);
    } catch (err) {
        return next(err);
    }
};

// GET TEAM TASKS
const getTeamTasks = async (req, res, next) => {
    try {
        const empFilter = await getManagedEmployeesFilter(req.user);
        const teamMembers = await userModel.find(empFilter).select("_id");
        const teamIds = teamMembers.map((m) => m._id);

        const filter = req.user.role === "admin"
            ? {}
            : { $or: [{ assignedBy: req.user.id }, { assignedTo: { $in: teamIds } }] };

        if (req.query.status) filter.status = req.query.status;
        if (req.query.priority) filter.priority = req.query.priority;

        const tasks = await taskModel.find(filter)
            .populate("assignedTo", "name email employeeId")
            .populate("assignedBy", "name email")
            .populate("department", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json(tasks);
    } catch (err) {
        return next(err);
    }
};

// GET TEAM ATTENDANCE
const getTeamAttendance = async (req, res, next) => {
    try {
        const empFilter = await getManagedEmployeesFilter(req.user);
        const teamMembers = await userModel.find(empFilter).select("_id");
        const teamIds = teamMembers.map((m) => m._id);

        const filter = { employee: { $in: teamIds } };
        if (req.query.date) {
            const normalized = normalizeDay(req.query.date);
            if (!normalized) {
                return res.status(400).json({ message: "Invalid date filter" });
            }
            filter.date = normalized;
        }
        if (req.query.status) filter.status = req.query.status;

        const attendance = await attendanceModel.find(filter)
            .populate("employee", "name email employeeId")
            .sort({ date: -1 });

        return res.status(200).json(attendance);
    } catch (err) {
        return next(err);
    }
};

// GET TEAM LEAVES
const getTeamLeaves = async (req, res, next) => {
    try {
        const empFilter = await getManagedEmployeesFilter(req.user);
        const teamMembers = await userModel.find(empFilter).select("_id");
        const teamIds = teamMembers.map((m) => m._id);

        const filter = { employee: { $in: teamIds } };
        if (req.query.status) filter.status = req.query.status;

        const leaves = await leaveModel.find(filter)
            .populate("employee", "name email employeeId")
            .populate("reviewedBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json(leaves);
    } catch (err) {
        return next(err);
    }
};

// REVIEW TEAM LEAVE (APPROVE / REJECT)
const reviewTeamLeave = async (req, res, next) => {
    try {
        const { status, reviewComment } = req.body;
        if (!status || !["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be either 'approved' or 'rejected'"
            });
        }

        const leave = await leaveModel.findById(req.params.id);
        if (!leave) {
            return res.status(404).json({ message: "Leave Not Found" });
        }

        if (req.user.role !== "admin") {
            const empFilter = await getManagedEmployeesFilter(req.user);
            const isTeamMember = await userModel.exists({
                _id: leave.employee,
                ...empFilter
            });
            if (!isTeamMember) {
                return res.status(403).json({
                    message: "Access Denied: Employee is not in your team"
                });
            }
        }

        leave.status = status;
        leave.reviewedBy = req.user.id;
        if (reviewComment !== undefined) {
            leave.reviewComment = reviewComment;
        }
        await leave.save();

        const populatedLeave = await leaveModel.findById(leave._id)
            .populate("employee", "name email employeeId")
            .populate("reviewedBy", "name email");

        await notificationModel.create({
            recipient: leave.employee,
            title: `Leave ${status === "approved" ? "Approved" : "Rejected"}`,
            message: `Your ${leave.leaveType} leave request has been ${status}.`,
            type: "leave",
            relatedId: leave._id
        }).catch(() => {});

        return res.status(200).json({
            message: `Leave ${status} successfully`,
            data: populatedLeave
        });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    getManagerDashboard,
    getTeamMembers,
    getTeamTasks,
    getTeamAttendance,
    getTeamLeaves,
    reviewTeamLeave
};
