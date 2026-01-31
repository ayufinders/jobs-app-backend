"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUnreadCount = exports.markAsRead = exports.getNotifications = void 0;
const notificationService_js_1 = require("../services/notificationService.js");
const logger_js_1 = require("../config/logger.js");
const mongoose_1 = require("mongoose");
const getNotifications = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'User not authenticated',
            });
            return;
        }
        const { page = '1', limit = '20' } = req.query;
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const result = await (0, notificationService_js_1.getUserNotifications)(req.user._id, pageNum, limitNum);
        res.json({
            success: true,
            data: {
                notifications: result.notifications,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total: result.total,
                    pages: Math.ceil(result.total / limitNum),
                    hasMore: result.hasMore,
                },
            },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Get notifications error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch notifications',
        });
    }
};
exports.getNotifications = getNotifications;
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                success: false,
                message: 'Invalid notification ID',
            });
            return;
        }
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'User not authenticated',
            });
            return;
        }
        const success = await (0, notificationService_js_1.markNotificationAsRead)(id, req.user._id);
        if (!success) {
            res.status(404).json({
                success: false,
                message: 'Notification not found or already read',
            });
            return;
        }
        logger_js_1.logger.info(`Notification marked as read: ${id} by user: ${req.user._id}`);
        res.json({
            success: true,
            message: 'Notification marked as read',
        });
    }
    catch (error) {
        logger_js_1.logger.error('Mark notification as read error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark notification as read',
        });
    }
};
exports.markAsRead = markAsRead;
const getUnreadCount = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'User not authenticated',
            });
            return;
        }
        const count = await (0, notificationService_js_1.getUnreadNotificationCount)(req.user._id);
        res.json({
            success: true,
            data: { unreadCount: count },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Get unread count error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch unread count',
        });
    }
};
exports.getUnreadCount = getUnreadCount;
//# sourceMappingURL=notificationController.js.map