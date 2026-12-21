const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized User" });
    }

    const token = auth.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Unauthorized User" });
    }

    jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
        if (err || !decoded) {
            return res.status(401).json({ message: "Invalid Token" });
        }
        req.user = decoded;
        next();
    });
}

function roleMiddleware(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(401).json({ message: "Unauthorized User" });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access Denied: You do not have permission to perform this action"
            });
        }

        next();
    };
}

const adminMiddleware = roleMiddleware('admin');

module.exports = {
    authMiddleware,
    roleMiddleware,
    adminMiddleware
};
