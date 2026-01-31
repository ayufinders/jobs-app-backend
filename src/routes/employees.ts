import express from 'express';
const router = express.Router();
import { 
  getEmployeeProfile, 
  createEmployeeProfile, 
  updateEmployeeProfile,
  listEmployeeProfiles 
} from '../controllers/employeeController.js';
import { authMiddleware, roleGuard } from '../middlewares/auth.js';
import { validateParams, objectIdSchema } from '../middlewares/validation.js';
import { z } from 'zod';


// Params validation
const employeeParamsSchema = z.object({
  id: objectIdSchema,
});

/**
 * @route   GET /employees/:id
 * @desc    Get employee profile by ID
 * @access  Public
 */
router.get('/:id',
  validateParams(employeeParamsSchema),
  getEmployeeProfile
);

/**
 * @route   POST /employees
 * @desc    Create employee profile
 * @access  Private (Employee only)
 */
router.post('/',
  authMiddleware,
  roleGuard('employee'),
  createEmployeeProfile
);

/**
 * @route   PATCH /employees/:id
 * @desc    Update employee profile
 * @access  Private (Employee owner only)
 */
router.patch('/:id',
  authMiddleware,
  roleGuard('employee'),
  validateParams(employeeParamsSchema),
  updateEmployeeProfile
);

/**
 * @route   GET /employees
 * @desc    List employee profiles with filters
 * @access  Private (Employer/Admin only)
 */
router.get('/',
  authMiddleware,
  roleGuard('employer', 'admin'),
  listEmployeeProfiles
);

export default router;