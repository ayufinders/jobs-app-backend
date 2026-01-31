import express from 'express';
const router = express.Router();import { 
  createJob, 
  updateJob, 
  getJob, 
  listJobs, 
  deleteJob 
} from '../controllers/jobController.js';
import { authMiddleware, roleGuard, optionalAuth } from '../middlewares/auth.js';
import { validateBody, validateParams, objectIdSchema, createJobSchema } from '../middlewares/validation.js';
import { z } from 'zod';

// Params validation
const jobParamsSchema = z.object({
  id: objectIdSchema,
});

/**
 * @route   POST /jobs
 * @desc    Create a new job posting
 * @access  Private (Employer only)
 */
router.post('/',
  authMiddleware,
  roleGuard('employer'),
  validateBody(createJobSchema),
  createJob
);

/**
 * @route   PATCH /jobs/:id
 * @desc    Update job posting
 * @access  Private (Employer owner only)
 */
router.patch('/:id',
  authMiddleware,
  roleGuard('employer'),
  validateParams(jobParamsSchema),
  updateJob
);

/**
 * @route   GET /jobs/:id
 * @desc    Get job by ID
 * @access  Public (with optional auth for ownership check)
 */
router.get('/:id',
  optionalAuth,
  validateParams(jobParamsSchema),
  getJob
);

/**
 * @route   GET /jobs
 * @desc    List jobs with filtering and search
 * @access  Public (with optional auth)
 */
router.get('/',
  optionalAuth,
  listJobs
);

/**
 * @route   DELETE /jobs/:id
 * @desc    Delete job posting
 * @access  Private (Employer owner only)
 */
router.delete('/:id',
  authMiddleware,
  roleGuard('employer'),
  validateParams(jobParamsSchema),
  deleteJob
);

export default router;