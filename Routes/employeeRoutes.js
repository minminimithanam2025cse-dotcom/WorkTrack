const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../Middlewares/authMiddleware');

const {
    getEmployeeDashboard,
    getMyTasks,
    updateMyTaskStatus,
    getMyAttendance,
    checkIn,
    checkOut,
    getMyLeaves,
    getMyNotifications
} = require('../controllers/employeeController');

router.use(authMiddleware);
router.use(roleMiddleware('employee', 'manager', 'admin'));

router.get('/dashboard', getEmployeeDashboard);
router.get('/tasks', getMyTasks);
router.patch('/tasks/:id/status', updateMyTaskStatus);
router.get('/attendance', getMyAttendance);
router.post('/attendance/checkin', checkIn);
router.put('/attendance/checkout', checkOut);
router.get('/leaves', getMyLeaves);
router.get('/notifications', getMyNotifications);

module.exports = router;
