const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../Middlewares/authMiddleware');

const {
    createNotification,
    getNotifications,
    getNotificationById,
    updateNotification,
    markAllAsRead,
    deleteNotification
} = require('../controllers/notificationController');

router.use(authMiddleware);

router.post('/createnotification', roleMiddleware('admin', 'manager'), createNotification);
router.get('/getnotifications', getNotifications);
router.patch('/read-all', markAllAsRead);
router.get('/getnotificationById/:id', getNotificationById);
router.put('/updatenotification/:id', updateNotification);
router.delete('/deletenotification/:id', deleteNotification);

module.exports = router;
