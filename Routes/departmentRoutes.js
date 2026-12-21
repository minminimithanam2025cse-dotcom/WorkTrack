const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../Middlewares/authMiddleware');

const {
    createdepartment,
    getdepartments,
    getdepartmentById,
    updateDepartment,
    deleteDepartment
} = require('../controllers/departmentController');

router.use(authMiddleware);

router.post('/createdepartment', adminMiddleware, createdepartment);
router.get('/getdepartments', getdepartments);
router.get('/getdepartmentById/:id', getdepartmentById);
router.put('/updatedepartment/:id', adminMiddleware, updateDepartment);
router.delete('/deletedepartment/:id', adminMiddleware, deleteDepartment);

module.exports = router;
