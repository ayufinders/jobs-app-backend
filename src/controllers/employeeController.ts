import { Request, Response } from 'express';
import { EmployeeProfileModel, UserModel, LocationModel } from '../models/index.js';
import { validateEmployeeProfileOtherFields } from '../utils/validateOtherFields.js';
import { logger } from '../config/logger.js';
import { Types } from 'mongoose';

/**
 * Employee Profile Controller
 * Handles CRUD operations for employee profiles
 */

/**
 * Get employee profile by ID
 * GET /employees/:id
 */
export const getEmployeeProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id as string)) {
      res.status(400).json({
        success: false,
        message: 'Invalid employee ID',
      });
      return;
    }
    
    const profile = await EmployeeProfileModel.findById(id)
      .populate('user', 'phone email role')
      .populate('address')
      .select('-__v');
    
    if (!profile) {
      res.status(404).json({
        success: false,
        message: 'Employee profile not found',
      });
      return;
    }
    
    res.json({
      success: true,
      data: { employee: profile },
    });
    
  } catch (error) {
    logger.error('Get employee profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employee profile',
    });
  }
};

/**
 * Create or update employee profile
 * POST /employees
 */
export const createEmployeeProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employee') {
      res.status(403).json({
        success: false,
        message: 'Only employees can create employee profiles',
      });
      return;
    }
    
    // Check if profile already exists
    let profile = await EmployeeProfileModel.findOne({ user: req.user._id });
    
    if (profile) {
      res.status(400).json({
        success: false,
        message: 'Employee profile already exists. Use PATCH to update.',
      });
      return;
    }
    
    // Validate "Other" fields
    const validationErrors = validateEmployeeProfileOtherFields(req.body);
    if (validationErrors.length > 0) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors,
      });
      return;
    }
    
    // Validate district reference if provided
    if (req.body.address?.district) {
      const districtExists = await LocationModel.findById(req.body.address.district);
      if (!districtExists) {
        res.status(400).json({
          success: false,
          message: 'Invalid district reference',
        });
        return;
      }
    }
    
    // Create new profile
    profile = new EmployeeProfileModel({
      ...req.body,
      user: req.user._id,
    });
    
    await profile.save();
    
    // Update user profile completion status
    await UserModel.findByIdAndUpdate(req.user._id, {
      employeeProfile: profile._id,
      profileCompleted: true,
    });
    
    // Populate and return
    const populatedProfile = await EmployeeProfileModel.findById(profile._id)
      .populate('user', 'phone email role')
      .populate('address.district');
    
    logger.info(`Employee profile created: ${profile._id}`);
    
    res.status(201).json({
      success: true,
      message: 'Employee profile created successfully',
      data: { employee: populatedProfile },
    });
    
  } catch (error) {
    logger.error('Create employee profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create employee profile',
    });
  }
};

/**
 * Update employee profile
 * PATCH /employees/:id
 */
export const updateEmployeeProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (!Types.ObjectId.isValid(id as string)) {
      res.status(400).json({
        success: false,
        message: 'Invalid employee ID',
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
    
    // Find profile
    const profile = await EmployeeProfileModel.findById(id);
    
    if (!profile) {
      res.status(404).json({
        success: false,
        message: 'Employee profile not found',
      });
      return;
    }
    
    // Check ownership
    if (profile.user.toString() !== req.user._id.toString()) {
      res.status(403).json({
        success: false,
        message: 'You can only update your own profile',
      });
      return;
    }
        
    // Update profile
    const updatedProfile = await EmployeeProfileModel.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
    
    logger.info(`Employee profile updated: ${id}`);
    
    res.json({
      success: true,
      message: 'Employee profile updated successfully',
      data: { employee: updatedProfile },
    });
    
  } catch (error) {
    logger.error('Update employee profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update employee profile',
    });
  }
};

/**
 * List employee profiles with filters
 * GET /employees
 */
export const listEmployeeProfiles = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user || !["employer", "admin"].includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message:
          "Access denied. Only employers and admins can view employee list.",
      });
      return;
    }

    const {
      specialization,
      experienceRange,
      search,
      visibility = "Public",
    } = req.query as Record<string, string>;

    const filter: any = { visibility };

    if (specialization) {
      filter.specialization = specialization;
    }

    // Common experience range filter (ANY experience type)
    if (experienceRange) {
      const range = EXPERIENCE_RANGE_MAP[experienceRange];

      if (range) {
        const condition = {
          $gte: range.min,
          ...(range.max !== undefined && { $lte: range.max }),
        };

        filter.$or = [
          { clinicalYearsExact: condition },
          { teachingYearsExact: condition },
          { researchYearsExact: condition },
        ];
      }
    }

    let query = EmployeeProfileModel.find(filter);

    if (search) {
      query = EmployeeProfileModel.find({
        ...filter,
        $text: { $search: search },
      });
    }

    const [employees, total] = await Promise.all([
      query
        .populate("user", "phone email")
        .select("-resume -certificates")
        .sort(
          search
            ? { score: { $meta: "textScore" } }
            : { createdAt: -1 }
        )
        .lean(),

      EmployeeProfileModel.countDocuments(
        search ? { ...filter, $text: { $search: search } } : filter
      ),
    ]);

    res.json({
      success: true,
      data: {
        total,
        employees,
      },
    });
  } catch (error) {
    logger.error("List employee profiles error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch employee profiles",
    });
  }
};

const EXPERIENCE_RANGE_MAP: Record<
  string,
  { min: number; max?: number }
> = {
  "0-2": { min: 0, max: 2 },
  "3-5": { min: 3, max: 5 },
  "5-10": { min: 5, max: 10 },
  "10+": { min: 10 },
};