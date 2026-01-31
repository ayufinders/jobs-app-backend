import express from 'express';
const router = express.Router();
import { saveJob, unsaveJob, getSavedJobs } from '../controllers/savedJobController.js';
import { authMiddleware, roleGuard } from '../middlewares/auth.js';
import { validateBody, validateParams, objectIdSchema } from '../middlewares/validation.js';
import { z } from 'zod';


// Save job schema
const saveJobSchema = z.object({
  jobId: objectIdSchema,
});

// Params validation
const savedJobParamsSchema = z.object({
  id: objectIdSchema,
});

/**
 * @route   POST /saved-jobs
 * @desc    Save a job (bookmark)
 * @access  Private (Employee only)
 */
router.post('/',
  authMiddleware,
  roleGuard('employee'),
  validateBody(saveJobSchema),
  saveJob
);

/**
 * @route   DELETE /saved-jobs/:id
 * @desc    Remove saved job
 * @access  Private (Employee only)
 */
router.delete('/:id',
  authMiddleware,
  roleGuard('employee'),
  validateParams(savedJobParamsSchema),
  unsaveJob
);

/**
 * @route   GET /saved-jobs
 * @desc    Get employee's saved jobs
 * @access  Private (Employee only)
 */
router.get('/',
  authMiddleware,
  roleGuard('employee'),
  getSavedJobs
);

export default router;