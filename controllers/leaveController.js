const leaveModel = require('../Models/leaveSchema');
const notificationModel = require('../Models/notificationSchema');

function calculateLeaveDays(fromDate, toDate) {
    const start = new Date(fromDate);
    const end = new Date(toDate);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    return Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

// APPLY FOR LEAVE
const createLeave = async (req, res, next) => {
    try {
        const fromDate = new Date(req.body.fromDate);
        const toDate = new Date(req.body.toDate);

        if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
            return res.status(400).json({
                message: "Please provide valid leave dates"
            });
        }

        if (toDate < fromDate) {
            return res.status(400).json({
                message: "To date cannot be earlier than from date"
            });
        }

        const totalDays = calculateLeaveDays(fromDate, toDate);
        const employeeId = req.user.role === "employee"
            ? req.user.id
            : (req.body.employee || req.user.id);

        const data = await leaveModel.create({
            employee: employeeId,
            leaveType: req.body.leaveType,
            fromDate,
            toDate,
            totalDays,
            reason: req.body.reason,
            status: "pending"
        });

        return res.status(201).json({
            message: "Leave Applied Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

// GET ALL LEAVES
const getLeaves = async (req, res, next) => {
    try {
        const filter = {};
        if (req.user.role === "employee") {
            filter.employee = req.user.id;
        } else if (req.query.employee) {
            filter.employee = req.query.employee;
        }

        if (req.query.status) filter.status = req.query.status;
        if (req.query.leaveType) filter.leaveType = req.query.leaveType;

        const data = await leaveModel.find(filter)
            .populate("employee", "name email employeeId")
            .populate("reviewedBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// GET LEAVE BY ID
const getLeaveById = async (req, res, next) => {
    try {
        const data = await leaveModel.findById(req.params.id)
            .populate("employee", "name email employeeId")
            .populate("reviewedBy", "name email");

        if (!data) {
            return res.status(404).json({ message: "Leave Not Found" });
        }

        if (req.user.role === "employee" && data.employee._id.toString() !== req.user.id) {
            return res.status(403).json({ message: "Access Denied" });
        }

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// UPDATE LEAVE STATUS OR DETAILS
const updateLeave = async (req, res, next) => {
    try {
        const existing = await leaveModel.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ message: "Leave Not Found" });
        }

        let updateData = {};

        if (req.user.role === "employee") {
            if (existing.employee.toString() !== req.user.id) {
                return res.status(403).json({ message: "Access Denied" });
            }
            if (existing.status !== "pending") {
                return res.status(400).json({ message: "Cannot modify a reviewed leave request" });
            }
            if (req.body.status || req.body.reviewedBy || req.body.reviewComment) {
                return res.status(403).json({ message: "Employees cannot review leave status" });
            }

            const { leaveType, fromDate, toDate, reason } = req.body;
            if (leaveType !== undefined) updateData.leaveType = leaveType;
            if (reason !== undefined) updateData.reason = reason;
            if (fromDate !== undefined || toDate !== undefined) {
                const nextFrom = new Date(fromDate || existing.fromDate);
                const nextTo = new Date(toDate || existing.toDate);
                if (isNaN(nextFrom.getTime()) || isNaN(nextTo.getTime()) || nextTo < nextFrom) {
                    return res.status(400).json({ message: "Please provide valid leave dates" });
                }
                updateData.fromDate = nextFrom;
                updateData.toDate = nextTo;
                updateData.totalDays = calculateLeaveDays(nextFrom, nextTo);
            }
        } else {
            updateData = { ...req.body };
            if (updateData.status && updateData.status !== "pending") {
                updateData.reviewedBy = updateData.reviewedBy || req.user.id;
            }
        }

        const data = await leaveModel.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        )
            .populate("employee", "name email employeeId")
            .populate("reviewedBy", "name email");

        if (updateData.status && ["approved", "rejected"].includes(updateData.status)) {
            await notificationModel.create({
                recipient: existing.employee,
                title: `Leave ${updateData.status === "approved" ? "Approved" : "Rejected"}`,
                message: `Your ${existing.leaveType} leave request has been ${updateData.status}.`,
                type: "leave",
                relatedId: data._id
            }).catch(() => {});
        }

        return res.status(200).json({
            message: "Leave Updated Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

// DELETE LEAVE
const deleteLeave = async (req, res, next) => {
    try {
        const existing = await leaveModel.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ message: "Leave Not Found" });
        }

        if (req.user.role !== "admin") {
            if (existing.employee.toString() !== req.user.id) {
                return res.status(403).json({ message: "Access Denied" });
            }
            if (existing.status !== "pending") {
                return res.status(400).json({ message: "Only pending leaves can be deleted" });
            }
        }

        await leaveModel.findByIdAndDelete(req.params.id);
        return res.status(200).json({ message: "Leave Deleted Successfully" });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    createLeave,
    getLeaves,
    getLeaveById,
    updateLeave,
    deleteLeave
};
