import express from 'express';
const router = express.Router();
import { 
  getEmployerProfile, 
  createEmployerProfile, 
  updateEmployerProfile 
} from '../controllers/employerController.js';
import { authMiddleware, roleGuard } from '../middlewares/auth.js';
import { validateParams, objectIdSchema } from '../middlewares/validation.js';
import { z } from 'zod';


// Params validation
const employerParamsSchema = z.object({
  id: objectIdSchema,
});

/**
 * @route   GET /employers/:id
 * @desc    Get employer profile by ID
 * @access  Public
 */
router.get('/:id',
  validateParams(employerParamsSchema),
  getEmployerProfile
);

/**
 * @route   POST /employers
 * @desc    Create employer profile
 * @access  Private (Employer only)
 */
router.post('/',
  authMiddleware,
  roleGuard('employer'),
  createEmployerProfile
);

/**
 * @route   PATCH /employers/:id
 * @desc    Update employer profile
 * @access  Private (Employer owner or Admin)
 */
router.patch('/:id',
  authMiddleware,
  roleGuard('employer', 'admin'),
  validateParams(employerParamsSchema),
  updateEmployerProfile
);

export default router;