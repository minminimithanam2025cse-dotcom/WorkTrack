const departmentModel = require('../Models/departmentSchema');

const createdepartment = async (req, res, next) => {
    try {
        const data = await departmentModel.create(req.body);
        return res.status(201).json({
            message: "Department Created Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

const getdepartments = async (req, res, next) => {
    try {
        const filter = {};
        if (req.query.status) filter.status = req.query.status;

        const data = await departmentModel.find(filter)
            .populate("manager", "name email role");

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

const getdepartmentById = async (req, res, next) => {
    try {
        const data = await departmentModel.findById(req.params.id)
            .populate("manager", "name email role");

        if (!data) {
            return res.status(404).json({ message: "Department Not Found" });
        }

        return res.status(200).json(data);
    } catch (err) {
        return next(err);
    }
};

const updateDepartment = async (req, res, next) => {
    try {
        const data = await departmentModel.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate("manager", "name email role");

        if (!data) {
            return res.status(404).json({ message: "Department Not Found" });
        }

        return res.status(200).json({
            message: "Department Updated Successfully",
            data
        });
    } catch (err) {
        return next(err);
    }
};

const deleteDepartment = async (req, res, next) => {
    try {
        const data = await departmentModel.findByIdAndDelete(req.params.id);

        if (!data) {
            return res.status(404).json({ message: "Department Not Found" });
        }

        return res.status(200).json({ message: "Department Deleted Successfully" });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    createdepartment,
    getdepartments,
    getdepartmentById,
    updateDepartment,
    deleteDepartment
};
