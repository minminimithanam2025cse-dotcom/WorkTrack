const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware, roleMiddleware } = require('../Middlewares/authMiddleware');
const authRateLimiter = require('../Middlewares/rateLimiter');

const {
    login,
    register,
    getProfile,
    getAllUsers,
    getEmployees,
    getManagers,
    getUserById,
    updateUser,
    deleteUser
} = require('../controllers/userController');

// Public auth routes
router.post('/login', authRateLimiter, login);
router.post('/register', authRateLimiter, register);

// Protected user routes
router.get('/me', authMiddleware, getProfile);
router.get('/', authMiddleware, adminMiddleware, getAllUsers);
router.get('/employees', authMiddleware, roleMiddleware('admin', 'manager'), getEmployees);
router.get('/managers', authMiddleware, roleMiddleware('admin', 'manager'), getManagers);
router.get('/:id', authMiddleware, getUserById);
router.put('/:id', authMiddleware, updateUser);
router.delete('/:id', authMiddleware, adminMiddleware, deleteUser);

module.exports = router;
