"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUnreadNotificationCount = exports.getUserNotifications = exports.markNotificationAsRead = exports.createSubscriptionNotification = exports.createJobStatusNotification = exports.createJobApplicationNotification = exports.createNotification = void 0;
const Notification_js_1 = require("../models/Notification.js");
const logger_js_1 = require("../config/logger.js");
const createNotification = async (params) => {
    try {
        const notification = new Notification_js_1.NotificationModel({
            user: params.userId,
            title: params.title,
            message: params.message,
            type: params.type,
            typeOther: params.typeOther,
            link: params.link,
            payload: params.payload,
        });
        await notification.save();
        logger_js_1.logger.info(`Notification created for user ${params.userId}: ${params.title}`);
    }
    catch (error) {
        logger_js_1.logger.error('Error creating notification:', error);
        throw new Error('Failed to create notification');
    }
};
exports.createNotification = createNotification;
const createJobApplicationNotification = async (employerUserId, applicantName, jobTitle, jobId, applicationId) => {
    await (0, exports.createNotification)({
        userId: employerUserId,
        title: 'New Job Application',
        message: `${applicantName} has applied for ${jobTitle}`,
        type: 'JobApplication',
        link: `/jobs/${jobId}/applications/${applicationId}`,
        payload: { jobId, applicationId },
    });
};
exports.createJobApplicationNotification = createJobApplicationNotification;
const createJobStatusNotification = async (employeeUserId, status, jobTitle, jobId, applicationId, note) => {
    const statusMessages = {
        'Shortlisted': 'Your application has been shortlisted',
        'Interview': 'You have been called for interview',
        'Hired': 'Congratulations! You have been selected',
        'Rejected': 'Your application was not successful',
    };
    const message = statusMessages[status] || `Your application status has been updated to ${status}`;
    const fullMessage = note ? `${message}. Note: ${note}` : message;
    await (0, exports.createNotification)({
        userId: employeeUserId,
        title: `Application Update - ${jobTitle}`,
        message: fullMessage,
        type: 'JobStatus',
        link: `/applications/${applicationId}`,
        payload: { jobId, applicationId, status },
    });
};
exports.createJobStatusNotification = createJobStatusNotification;
const createSubscriptionNotification = async (employerUserId, title, message, subscriptionId) => {
    await (0, exports.createNotification)({
        userId: employerUserId,
        title,
        message,
        type: 'Subscription',
        link: '/subscriptions',
        payload: subscriptionId ? { subscriptionId } : undefined,
    });
};
exports.createSubscriptionNotification = createSubscriptionNotification;
const markNotificationAsRead = async (notificationId, userId) => {
    try {
        const result = await Notification_js_1.NotificationModel.updateOne({ _id: notificationId, user: userId, read: false }, { read: true, readAt: new Date() });
        return result.modifiedCount > 0;
    }
    catch (error) {
        logger_js_1.logger.error('Error marking notification as read:', error);
        return false;
    }
};
exports.markNotificationAsRead = markNotificationAsRead;
const getUserNotifications = async (userId, page = 1, limit = 20) => {
    try {
        const skip = (page - 1) * limit;
        const [notifications, total] = await Promise.all([
            Notification_js_1.NotificationModel
                .find({ user: userId })
                .sort({ read: 1, createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Notification_js_1.NotificationModel.countDocuments({ user: userId }),
        ]);
        return {
            notifications,
            total,
            hasMore: skip + notifications.length < total,
        };
    }
    catch (error) {
        logger_js_1.logger.error('Error fetching user notifications:', error);
        throw new Error('Failed to fetch notifications');
    }
};
exports.getUserNotifications = getUserNotifications;
const getUnreadNotificationCount = async (userId) => {
    try {
        return await Notification_js_1.NotificationModel.countDocuments({ user: userId, read: false });
    }
    catch (error) {
        logger_js_1.logger.error('Error fetching unread notification count:', error);
        return 0;
    }
};
exports.getUnreadNotificationCount = getUnreadNotificationCount;
//# sourceMappingURL=notificationService.js.map