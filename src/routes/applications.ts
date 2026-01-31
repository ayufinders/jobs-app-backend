import express from 'express';
const router = express.Router();
import { 
  createApplication, 
  getJobApplications, 
  updateApplicationStatus,
  getEmployeeApplications, 
  getApplicationStatus
} from '../controllers/applicationController.js';
import { authMiddleware, roleGuard } from '../middlewares/auth.js';
import { validateBody, validateParams, objectIdSchema } from '../middlewares/validation.js';
import { z } from 'zod';

// Create application schema
const createApplicationSchema = z.object({
  jobId: objectIdSchema,
  notesForEmployer: z.string().max(1000).optional(),
});

// Update application status schema
const updateApplicationStatusSchema = z.object({
  status: z.enum(['Applied', 'Shortlisted', 'Interview', 'Hired', 'Rejected']),
  note: z.string().max(500).optional(),
});

// Params validation
const applicationParamsSchema = z.object({
  id: objectIdSchema,
});

/**
 * @route   POST /applications
 * @desc    Create a new job application
 * @access  Private (Employee only)
 */
router.post('/',
  authMiddleware,
  roleGuard('employee'),
  validateBody(createApplicationSchema),
  createApplication
);

/**
 * @route   GET /applications?jobId=...
 * @desc    Get applications for a job (employer view) OR get employee's applications
 * @access  Private
 */
router.get('/', authMiddleware, (req, res) => {
  // Route to appropriate controller based on query params and user role
  if (req.query.jobId && req.user?.role === 'employer') {
    return getJobApplications(req, res);
  } else if (req.user?.role === 'employee') {
    return getEmployeeApplications(req, res);
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }
});

/**
 * @route   PATCH /applications/:id/status
 * @desc    Update application status
 * @access  Private (Employer only)
 */
router.patch('/:id/status',
  authMiddleware,
  roleGuard('employer'),
  validateParams(applicationParamsSchema),
  validateBody(updateApplicationStatusSchema),
  updateApplicationStatus
);

// Get application status
router.get('/status/:id',
  authMiddleware,
  roleGuard('employer'),
  getApplicationStatus
);

export default router;