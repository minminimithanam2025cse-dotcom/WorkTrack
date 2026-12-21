const attendanceModel = require('../Models/attendanceSchema');

function normalizeDay(dateInput) {
    const parsed = dateInput ? new Date(dateInput) : new Date();
    if (isNaN(parsed.getTime())) {
        return null;
    }
    parsed.setHours(0, 0, 0, 0);
    return parsed;
}

function calculateWorkDuration(checkIn, checkOut) {
    if (!checkIn || !checkOut) return 0;
    const inTime = new Date(checkIn).getTime();
    const outTime = new Date(checkOut).getTime();
    if (isNaN(inTime) || isNaN(outTime) || outTime < inTime) {
        return 0;
    }
    return Number(((outTime - inTime) / (1000 * 60 * 60)).toFixed(2));
}

// CREATE ATTENDANCE
const createAttendance = async (req, res, next) => {
    try {
        const normalizedDate = normalizeDay(req.body.date);
        if (!normalizedDate) {
            return res.status(400).json({ message: "Please provide a valid attendance date" });
        }

        const employeeId = req.user.role === "employee"
            ? req.user.id
            : (req.body.employee || req.user.id);

        const attendanceData = {
            ...req.body,
            employee: employeeId,
            date: normalizedDate
        };

        if (attendanceData.checkIn && attendanceData.checkOut) {
            attendanceData.workDuration = calculateWorkDuration(
                attendanceData.checkIn,
                attendanceData.checkOut
            );
        }

        const data = await attendanceModel.create(attendanceData);

        return res.status(201).json({
            message: "Attendance Created Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

// GET ALL ATTENDANCE
const getAttendance = async (req, res, next) => {
    try {
        const filter = {};
        if (req.user.role === "employee") {
            filter.employee = req.user.id;
        } else if (req.query.employee) {
            filter.employee = req.query.employee;
        }

        if (req.query.status) filter.status = req.query.status;
        if (req.query.date) {
            const normalized = normalizeDay(req.query.date);
            if (!normalized) {
                return res.status(400).json({ message: "Invalid date filter" });
            }
            filter.date = normalized;
        }

        const data = await attendanceModel.find(filter)
            .populate("employee", "name email employeeId")
            .sort({ date: -1 });

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// GET ATTENDANCE BY ID
const getAttendanceById = async (req, res, next) => {
    try {
        const data = await attendanceModel.findById(req.params.id)
            .populate("employee", "name email employeeId");

        if (!data) {
            return res.status(404).json({ message: "Attendance Not Found" });
        }

        if (req.user.role === "employee" && data.employee._id.toString() !== req.user.id) {
            return res.status(403).json({ message: "Access Denied" });
        }

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// UPDATE ATTENDANCE
const updateAttendance = async (req, res, next) => {
    try {
        const existing = await attendanceModel.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ message: "Attendance Not Found" });
        }

        if (req.user.role === "employee" && existing.employee.toString() !== req.user.id) {
            return res.status(403).json({ message: "Access Denied" });
        }

        const updateData = { ...req.body };

        if (updateData.date) {
            const normalizedDate = normalizeDay(updateData.date);
            if (!normalizedDate) {
                return res.status(400).json({ message: "Invalid attendance date" });
            }
            updateData.date = normalizedDate;
        }

        const effectiveCheckIn = updateData.checkIn !== undefined ? updateData.checkIn : existing.checkIn;
        const effectiveCheckOut = updateData.checkOut !== undefined ? updateData.checkOut : existing.checkOut;

        if (effectiveCheckIn && effectiveCheckOut && updateData.workDuration === undefined) {
            updateData.workDuration = calculateWorkDuration(effectiveCheckIn, effectiveCheckOut);
        }

        const data = await attendanceModel.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate("employee", "name email employeeId");

        return res.status(200).json({
            message: "Attendance Updated Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

// DELETE ATTENDANCE
const deleteAttendance = async (req, res, next) => {
    try {
        const data = await attendanceModel.findByIdAndDelete(req.params.id);

        if (!data) {
            return res.status(404).json({ message: "Attendance Not Found" });
        }

        return res.status(200).json({ message: "Attendance Deleted Successfully" });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    createAttendance,
    getAttendance,
    getAttendanceById,
    updateAttendance,
    deleteAttendance,
    normalizeDay,
    calculateWorkDuration
};
