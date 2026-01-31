import express from 'express';
const router = express.Router();
import { 
  getPlans, 
  purchaseSubscription, 
  getEmployerSubscriptions,
  getCurrentSubscription 
} from '../controllers/subscriptionController.js';
import { authMiddleware, roleGuard } from '../middlewares/auth.js';
import { validateBody, objectIdSchema } from '../middlewares/validation.js';
import { z } from 'zod';


// Purchase subscription schema
const purchaseSubscriptionSchema = z.object({
  planId: objectIdSchema,
  paymentRef: z.string().min(1, 'Payment reference is required').optional(),
});

/**
 * @route   GET /plans
 * @desc    Get all available subscription plans
 * @access  Public
 */
router.get('/plans', getPlans);

/**
 * @route   POST /subscriptions/purchase
 * @desc    Purchase a subscription
 * @access  Private (Employer only)
 */
router.post('/purchase',
  authMiddleware,
  roleGuard('employer'),
  validateBody(purchaseSubscriptionSchema),
  purchaseSubscription
);

/**
 * @route   GET /subscriptions
 * @desc    Get employer's subscriptions
 * @access  Private (Employer only)
 */
router.get('/',
  authMiddleware,
  roleGuard('employer'),
  getEmployerSubscriptions
);

/**
 * @route   GET /subscriptions/current
 * @desc    Get current active subscription
 * @access  Private (Employer only)
 */
router.get('/current',
  authMiddleware,
  roleGuard('employer'),
  getCurrentSubscription
);

export default router;