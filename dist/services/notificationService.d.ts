import { NotificationType, ObjectId } from '../types/models.js';
export interface CreateNotificationParams {
    userId: ObjectId;
    title: string;
    message: string;
    type: NotificationType;
    typeOther?: string;
    link?: string;
    payload?: Record<string, any> | undefined;
}
export declare const createNotification: (params: CreateNotificationParams) => Promise<void>;
export declare const createJobApplicationNotification: (employerUserId: ObjectId, applicantName: string, jobTitle: string, jobId: ObjectId, applicationId: ObjectId) => Promise<void>;
export declare const createJobStatusNotification: (employeeUserId: ObjectId, status: string, jobTitle: string, jobId: ObjectId, applicationId: ObjectId, note?: string) => Promise<void>;
export declare const createSubscriptionNotification: (employerUserId: ObjectId, title: string, message: string, subscriptionId?: ObjectId) => Promise<void>;
export declare const markNotificationAsRead: (notificationId: ObjectId, userId: ObjectId) => Promise<boolean>;
export declare const getUserNotifications: (userId: ObjectId, page?: number, limit?: number) => Promise<{
    notifications: any[];
    total: number;
    hasMore: boolean;
}>;
export declare const getUnreadNotificationCount: (userId: ObjectId) => Promise<number>;
//# sourceMappingURL=notificationService.d.ts.map