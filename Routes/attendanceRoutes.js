const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../Middlewares/authMiddleware');

const {
    createAttendance,
    getAttendance,
    getAttendanceById,
    updateAttendance,
    deleteAttendance
} = require('../controllers/attendanceController');

router.use(authMiddleware);

router.post('/createattendance', createAttendance);
router.get('/getattendance', getAttendance);
router.get('/getattendanceById/:id', getAttendanceById);
router.put('/updateattendance/:id', updateAttendance);
router.delete('/deleteattendance/:id', roleMiddleware('admin', 'manager'), deleteAttendance);

module.exports = router;
