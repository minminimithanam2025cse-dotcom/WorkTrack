const { rateLimit } = require('express-rate-limit');

const authRateLimiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    message: { message: "Please try after 5 Minutes" }
});

module.exports = authRateLimiter;
