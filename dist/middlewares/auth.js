"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuth = exports.roleGuard = exports.authMiddleware = void 0;
const jwt_js_1 = require("../utils/jwt.js");
const User_js_1 = require("../models/User.js");
const logger_js_1 = require("../config/logger.js");
const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                message: 'Access token is required',
            });
            return;
        }
        const token = authHeader.substring(7);
        const payload = (0, jwt_js_1.verifyToken)(token);
        const user = await User_js_1.UserModel.findById(payload.userId);
        if (!user || user.isDeleted) {
            res.status(401).json({
                success: false,
                message: 'Invalid or expired token',
            });
            return;
        }
        req.user = user;
        next();
    }
    catch (error) {
        logger_js_1.logger.error('Authentication error:', error);
        res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
        });
    }
};
exports.authMiddleware = authMiddleware;
const roleGuard = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required',
            });
            return;
        }
        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Insufficient permissions',
            });
            return;
        }
        next();
    };
};
exports.roleGuard = roleGuard;
const optionalAuth = async (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            next();
            return;
        }
        const token = authHeader.substring(7);
        const payload = (0, jwt_js_1.verifyToken)(token);
        const user = await User_js_1.UserModel.findById(payload.userId);
        if (user && !user.isDeleted) {
            req.user = user;
        }
        next();
    }
    catch (error) {
        next();
    }
};
exports.optionalAuth = optionalAuth;
//# sourceMappingURL=auth.js.map