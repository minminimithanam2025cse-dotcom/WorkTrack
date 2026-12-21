const taskModel = require('../Models/taskSchema');
const notificationModel = require('../Models/notificationSchema');

// CREATE TASK
const createTask = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            assignedBy: req.body.assignedBy || req.user.id
        };

        const startDate = new Date(payload.startDate);
        const dueDate = new Date(payload.dueDate);
        if (isNaN(startDate.getTime()) || isNaN(dueDate.getTime())) {
            return res.status(400).json({ message: "Please provide valid startDate and dueDate" });
        }
        if (dueDate < startDate) {
            return res.status(400).json({ message: "Due date cannot be earlier than start date" });
        }

        const data = await taskModel.create(payload);

        // Notify assigned employees without failing task creation if notification fails.
        if (Array.isArray(data.assignedTo) && data.assignedTo.length > 0) {
            const notifications = data.assignedTo.map((recipientId) => ({
                recipient: recipientId,
                title: "New Task Assigned",
                message: `You have been assigned a new task: ${data.title}`,
                type: "task",
                relatedId: data._id
            }));
            await notificationModel.insertMany(notifications).catch(() => {});
        }

        return res.status(201).json({
            message: "Task Created Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

// GET ALL TASKS
const getTasks = async (req, res, next) => {
    try {
        const filter = {};
        if (req.user.role === "employee") {
            filter.assignedTo = req.user.id;
        }
        if (req.query.status) filter.status = req.query.status;
        if (req.query.priority) filter.priority = req.query.priority;
        if (req.query.department) filter.department = req.query.department;

        const data = await taskModel.find(filter)
            .populate("assignedTo", "name email employeeId")
            .populate("assignedBy", "name email")
            .populate("department", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// GET TASK BY ID
const getTaskById = async (req, res, next) => {
    try {
        const data = await taskModel.findById(req.params.id)
            .populate("assignedTo", "name email employeeId")
            .populate("assignedBy", "name email")
            .populate("department", "name");

        if (!data) {
            return res.status(404).json({ message: "Task Not Found" });
        }

        if (req.user.role === "employee") {
            const isAssigned = data.assignedTo.some(
                (emp) => emp._id.toString() === req.user.id
            );
            if (!isAssigned) {
                return res.status(403).json({ message: "Access Denied" });
            }
        }

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

// UPDATE TASK
const updateTask = async (req, res, next) => {
    try {
        const existingTask = await taskModel.findById(req.params.id);
        if (!existingTask) {
            return res.status(404).json({ message: "Task Not Found" });
        }

        let updateData = { ...req.body };

        if (req.user.role === "employee") {
            const isAssigned = existingTask.assignedTo.some(
                (empId) => empId.toString() === req.user.id
            );
            if (!isAssigned) {
                return res.status(403).json({ message: "Access Denied" });
            }
            if (!req.body.status) {
                return res.status(400).json({ message: "Employees can only update task status" });
            }
            updateData = { status: req.body.status };
        } else if (updateData.startDate || updateData.dueDate) {
            const nextStart = new Date(updateData.startDate || existingTask.startDate);
            const nextDue = new Date(updateData.dueDate || existingTask.dueDate);
            if (isNaN(nextStart.getTime()) || isNaN(nextDue.getTime())) {
                return res.status(400).json({ message: "Please provide valid dates" });
            }
            if (nextDue < nextStart) {
                return res.status(400).json({ message: "Due date cannot be earlier than start date" });
            }
        }

        const data = await taskModel.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        )
            .populate("assignedTo", "name email employeeId")
            .populate("assignedBy", "name email")
            .populate("department", "name");

        return res.status(200).json({
            message: "Task Updated Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

// DELETE TASK
const deleteTask = async (req, res, next) => {
    try {
        const data = await taskModel.findByIdAndDelete(req.params.id);

        if (!data) {
            return res.status(404).json({ message: "Task Not Found" });
        }

        return res.status(200).json({ message: "Task Deleted Successfully" });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};
