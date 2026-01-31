import { Schema, model } from 'mongoose';
import { INotification } from '../types/models.js';

/**
 * Notification model for in-app notifications
 * Supports push notifications and deep linking
 */
const NotificationSchema = new Schema<INotification>({
  user: {
    type: Schema.Types.ObjectId,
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
  payload: Schema.Types.Mixed,
  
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

// Indexes
NotificationSchema.index({ user: 1, read: 1, createdAt: -1 });
NotificationSchema.index({ user: 1, type: 1 });

export const NotificationModel = model<INotification>('Notification', NotificationSchema);