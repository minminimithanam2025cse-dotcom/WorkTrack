const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../Middlewares/authMiddleware');

const {
    getManagerDashboard,
    getTeamMembers,
    getTeamTasks,
    getTeamAttendance,
    getTeamLeaves,
    reviewTeamLeave
} = require('../controllers/managerController');

router.use(authMiddleware);
router.use(roleMiddleware('manager', 'admin'));

router.get('/dashboard', getManagerDashboard);
router.get('/team', getTeamMembers);
router.get('/tasks', getTeamTasks);
router.get('/attendance', getTeamAttendance);
router.get('/leaves', getTeamLeaves);
router.put('/leaves/:id/review', reviewTeamLeave);

module.exports = router;
