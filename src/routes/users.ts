import express from 'express';
const router = express.Router();
import { getMe, updateMe } from '../controllers/userController.js';
import { authMiddleware } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validation.js';
import { z } from 'zod';


// Update user validation schema
const updateUserSchema = z.object({
  email: z.string().email().optional(),
});

/**
 * @route   GET /users/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', authMiddleware, getMe);

/**
 * @route   PATCH /users/me
 * @desc    Update current user
 * @access  Private
 */
router.patch('/me', 
  authMiddleware,
  validateBody(updateUserSchema),
  updateMe
);

export default router;