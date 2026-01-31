"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const logger_js_1 = require("./config/logger.js");
const index_js_1 = __importDefault(require("./routes/index.js"));
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use((0, compression_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use((req, _res, next) => {
    logger_js_1.logger.info(`${req.method} ${req.path} - ${req.ip}`);
    next();
});
app.use('/api/v1', index_js_1.default);
app.get('/', (_req, res) => {
    res.json({
        success: true,
        message: 'Welcome to AyuFinders Jobs API',
        version: '1.0.0',
        documentation: '/api/v1/health',
        endpoints: {
            auth: '/api/v1/auth',
            users: '/api/v1/users',
            employees: '/api/v1/employees',
            employers: '/api/v1/employers',
            jobs: '/api/v1/jobs',
            applications: '/api/v1/applications',
            savedJobs: '/api/v1/saved-jobs',
            notifications: '/api/v1/notifications',
            plans: '/api/v1/plans',
            subscriptions: '/api/v1/subscriptions',
        },
    });
});
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found',
        path: req.path,
    });
});
app.use((err, _req, res, _next) => {
    logger_js_1.logger.error('Global error handler:', err);
    if (err && err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map((error) => error.message);
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors,
        });
    }
    if (err && err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res.status(400).json({
            success: false,
            message: `${field} already exists`,
        });
    }
    if (err && err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Invalid token',
        });
    }
    if (err && err.name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            message: 'Token expired',
        });
    }
    const statusCode = err && err.statusCode ? err.statusCode : 500;
    return res.status(statusCode).json({
        success: false,
        message: err && err.message ? err.message : 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && err && { stack: err.stack }),
    });
});
exports.default = app;
//# sourceMappingURL=app.js.map