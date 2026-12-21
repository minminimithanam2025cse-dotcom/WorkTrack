const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../Middlewares/authMiddleware');

const {
    createLeave,
    getLeaves,
    getLeaveById,
    updateLeave,
    deleteLeave
} = require('../controllers/leaveController');

router.use(authMiddleware);

router.post('/applyleave', createLeave);
router.get('/getleaves', getLeaves);
router.get('/getleaveById/:id', getLeaveById);
router.put('/updateleave/:id', updateLeave);
router.delete('/deleteleave/:id', deleteLeave);

module.exports = router;
