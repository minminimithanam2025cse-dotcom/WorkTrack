const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');

const userRoutes = require('./Routes/userRoutes');
const departmentRoutes = require('./Routes/departmentRoutes');
const taskRoutes = require('./Routes/taskRoutes');
const attendanceRoutes = require('./Routes/attendanceRoutes');
const leaveRoutes = require('./Routes/leaveRoutes');
const notificationRoutes = require('./Routes/notificationRoutes');
const employeeRoutes = require('./Routes/employeeRoutes');
const managerRoutes = require('./Routes/managerRoutes');

const app = express();

app.use(express.json());
app.use(helmet());

// CORS middleware for frontend integration
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', process.env.CLIENT_ORIGIN || '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

app.get('/api/health', (req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    res.status(200).json({
        status: 'ok',
        database: dbConnected ? 'connected' : 'disconnected'
    });
});

app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/manager', managerRoutes);

// 404 fallback
app.use((req, res) => {
    res.status(404).json({ message: 'Route Not Found' });
});

// Global error handler
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ message: 'Invalid JSON payload' });
    }
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({ message: messages.join(', ') });
    }
    if (err.name === 'CastError' || err instanceof mongoose.Error.CastError) {
        return res.status(400).json({ message: `Invalid ${err.path || 'ID'} format` });
    }
    if (err.code === 11000) {
        const duplicateField = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'Field';
        return res.status(409).json({ message: `${duplicateField} already exists` });
    }
    return res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error'
    });
});

module.exports = app;
