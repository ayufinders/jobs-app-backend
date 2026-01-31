import { NotificationModel } from '../models/Notification.js';
import { NotificationType, ObjectId } from '../types/models.js';
import { logger } from '../config/logger.js';

/**
 * Notification Service
 * Handles creation and management of in-app notifications
 */

export interface CreateNotificationParams {
  userId: ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  typeOther?: string;
  link?: string;
  payload?: Record<string, any> | undefined;
}

/**
 * Create a new notification for a user
 */
export const createNotification = async (params: CreateNotificationParams): Promise<void> => {
  try {
    const notification = new NotificationModel({
      user: params.userId,
      title: params.title,
      message: params.message,
      type: params.type,
      typeOther: params.typeOther,
      link: params.link,
      payload: params.payload,
    });
    
    await notification.save();
    
    // TODO: Add push notification logic here
    // await sendPushNotification(notification);
    
    logger.info(`Notification created for user ${params.userId}: ${params.title}`);
  } catch (error) {
    logger.error('Error creating notification:', error);
    throw new Error('Failed to create notification');
  }
};

/**
 * Create job application notification for employer
 */
export const createJobApplicationNotification = async (
  employerUserId: ObjectId,
  applicantName: string,
  jobTitle: string,
  jobId: ObjectId,
  applicationId: ObjectId
): Promise<void> => {
  await createNotification({
    userId: employerUserId,
    title: 'New Job Application',
    message: `${applicantName} has applied for ${jobTitle}`,
    type: 'JobApplication',
    link: `/jobs/${jobId}/applications/${applicationId}`,
    payload: { jobId, applicationId },
  });
};

/**
 * Create job status update notification for employee
 */
export const createJobStatusNotification = async (
  employeeUserId: ObjectId,
  status: string,
  jobTitle: string,
  jobId: ObjectId,
  applicationId: ObjectId,
  note?: string
): Promise<void> => {
  const statusMessages: Record<string, string> = {
    'Shortlisted': 'Your application has been shortlisted',
    'Interview': 'You have been called for interview',
    'Hired': 'Congratulations! You have been selected',
    'Rejected': 'Your application was not successful',
  };
  
  const message = statusMessages[status] || `Your application status has been updated to ${status}`;
  const fullMessage = note ? `${message}. Note: ${note}` : message;
  
  await createNotification({
    userId: employeeUserId,
    title: `Application Update - ${jobTitle}`,
    message: fullMessage,
    type: 'JobStatus',
    link: `/applications/${applicationId}`,
    payload: { jobId, applicationId, status },
  });
};

/**
 * Create subscription-related notification
 */
export const createSubscriptionNotification = async (
  employerUserId: ObjectId,
  title: string,
  message: string,
  subscriptionId?: ObjectId
): Promise<void> => {
  await createNotification({
    userId: employerUserId,
    title,
    message,
    type: 'Subscription',
    link: '/subscriptions',
    payload: subscriptionId ? { subscriptionId } : undefined,
  });
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (
  notificationId: ObjectId,
  userId: ObjectId
): Promise<boolean> => {
  try {
    const result = await NotificationModel.updateOne(
      { _id: notificationId, user: userId, read: false },
      { read: true, readAt: new Date() }
    );
    
    return result.modifiedCount > 0;
  } catch (error) {
    logger.error('Error marking notification as read:', error);
    return false;
  }
};

/**
 * Get paginated notifications for a user
 */
export const getUserNotifications = async (
  userId: ObjectId,
  page = 1,
  limit = 20
): Promise<{ notifications: any[]; total: number; hasMore: boolean }> => {
  try {
    const skip = (page - 1) * limit;
    
    const [notifications, total] = await Promise.all([
      NotificationModel
        .find({ user: userId })
        .sort({ read: 1, createdAt: -1 }) // Unread first, then by date
        .skip(skip)
        .limit(limit)
        .lean(),
      NotificationModel.countDocuments({ user: userId }),
    ]);
    
    return {
      notifications,
      total,
      hasMore: skip + notifications.length < total,
    };
  } catch (error) {
    logger.error('Error fetching user notifications:', error);
    throw new Error('Failed to fetch notifications');
  }
};

/**
 * Get unread notification count for a user
 */
export const getUnreadNotificationCount = async (userId: ObjectId): Promise<number> => {
  try {
    return await NotificationModel.countDocuments({ user: userId, read: false });
  } catch (error) {
    logger.error('Error fetching unread notification count:', error);
    return 0;
  }
};

