import express from 'express';
const router = express.Router();
import { 
  getNotifications, 
  markAsRead, 
  getUnreadCount 
} from '../controllers/notificationController.js';
import { authMiddleware } from '../middlewares/auth.js';
import { validateParams, objectIdSchema } from '../middlewares/validation.js';
import { z } from 'zod';


// Params validation
const notificationParamsSchema = z.object({
  id: objectIdSchema,
});

/**
 * @route   GET /notifications
 * @desc    Get user notifications (paginated)
 * @access  Private
 */
router.get('/',
  authMiddleware,
  getNotifications
);

/**
 * @route   GET /notifications/unread-count
 * @desc    Get unread notification count
 * @access  Private
 */
router.get('/unread-count',
  authMiddleware,
  getUnreadCount
);

/**
 * @route   PATCH /notifications/:id/read
 * @desc    Mark notification as read
 * @access  Private
 */
router.patch('/:id/read',
  authMiddleware,
  validateParams(notificationParamsSchema),
  markAsRead
);

export default router;