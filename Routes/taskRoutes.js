const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../Middlewares/authMiddleware');

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require('../controllers/taskController');

router.use(authMiddleware);

router.post('/createtask', roleMiddleware('admin', 'manager'), createTask);
router.get('/gettasks', getTasks);
router.get('/gettaskById/:id', getTaskById);
router.put('/updatetask/:id', updateTask);
router.delete('/deletetask/:id', roleMiddleware('admin', 'manager'), deleteTask);

module.exports = router;
