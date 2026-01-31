import { Request, Response } from 'express';
import { 
  getUserNotifications, 
  markNotificationAsRead, 
  getUnreadNotificationCount 
} from '../services/notificationService.js';
import { logger } from '../config/logger.js';
import { Types } from 'mongoose';

/**
 * Notification Controller
 * Handles in-app notification management
 */

/**
 * Get user notifications (paginated, unread first)
 * GET /notifications
 */
export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
      return;
    }
    
    const { page = '1', limit = '20' } = req.query as Record<string, string>;
    
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    
    const result = await getUserNotifications(req.user._id, pageNum, limitNum);
    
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
    
  } catch (error) {
    logger.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
    });
  }
};

/**
 * Mark notification as read
 * PATCH /notifications/:id/read
 */
export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id as string)) {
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
    
    const success = await markNotificationAsRead(id as string, req.user._id);
    
    if (!success) {
      res.status(404).json({
        success: false,
        message: 'Notification not found or already read',
      });
      return;
    }
    
    logger.info(`Notification marked as read: ${id} by user: ${req.user._id}`);
    
    res.json({
      success: true,
      message: 'Notification marked as read',
    });
    
  } catch (error) {
    logger.error('Mark notification as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark notification as read',
    });
  }
};

/**
 * Get unread notification count
 * GET /notifications/unread-count
 */
export const getUnreadCount = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
      return;
    }
    
    const count = await getUnreadNotificationCount(req.user._id);
    
    res.json({
      success: true,
      data: { unreadCount: count },
    });
    
  } catch (error) {
    logger.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch unread count',
    });
  }
};