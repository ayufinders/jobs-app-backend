"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationModel = void 0;
const mongoose_1 = require("mongoose");
const NotificationSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    message: {
        type: String,
        required: true,
        trim: true,
    },
    type: {
        type: String,
        enum: ['JobApplication', 'JobStatus', 'ProfileUpdate', 'Subscription', 'System', 'Other'],
        required: true,
    },
    typeOther: String,
    link: String,
    payload: mongoose_1.Schema.Types.Mixed,
    read: {
        type: Boolean,
        default: false,
    },
    readAt: Date,
    pushSent: {
        type: Boolean,
        default: false,
    },
    pushDeliveredAt: Date,
}, {
    timestamps: true,
});
NotificationSchema.index({ user: 1, read: 1, createdAt: -1 });
NotificationSchema.index({ user: 1, type: 1 });
exports.NotificationModel = (0, mongoose_1.model)('Notification', NotificationSchema);
//# sourceMappingURL=Notification.js.map