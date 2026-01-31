import { Request, Response } from 'express';
import { EmployerProfileModel, UserModel } from '../models/index.js';
import { validateEmployerProfileOtherFields } from '../utils/validateOtherFields.js';
import { logger } from '../config/logger.js';
import { Types } from 'mongoose';

/**
 * Employer Profile Controller
 * Handles CRUD operations for employer profiles
 */

/**
 * Get employer profile by ID
 * GET /employers/:id
 */
export const getEmployerProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id as string)) {
      res.status(400).json({
        success: false,
        message: 'Invalid employer ID',
      });
      return;
    }
    
    const profile = await EmployerProfileModel.findById(id)
      .populate('user', 'phone email role')
      .populate('address')
      .select('-__v');
    
    if (!profile) {
      res.status(404).json({
        success: false,
        message: 'Employer profile not found',
      });
      return;
    }
    
    res.json({
      success: true,
      data: { employer: profile },
    });
    
  } catch (error) {
    logger.error('Get employer profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employer profile',
    });
  }
};

/**
 * Create employer profile
 * POST /employers
 */
export const createEmployerProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employer') {
      res.status(403).json({
        success: false,
        message: 'Only employers can create employer profiles',
      });
      return;
    }
    
    // Check if profile already exists
    let profile = await EmployerProfileModel.findOne({ user: req.user._id });
    
    if (profile) {
      res.status(400).json({
        success: false,
        message: 'Employer profile already exists. Use PATCH to update.',
      });
      return;
    }
    
    // Validate "Other" fields
    const validationErrors = validateEmployerProfileOtherFields(req.body);
    if (validationErrors.length > 0) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors,
      });
      return;
    }
    
    // Create new profile
    profile = new EmployerProfileModel({
      ...req.body,
      user: req.user._id,
    });
    
    await profile.save();
    
    // Update user profile completion status
    await UserModel.findByIdAndUpdate(req.user._id, {
      employerProfile: profile._id,
      profileCompleted: true,
    });
    
    // Populate and return
    const populatedProfile = await EmployerProfileModel.findById(profile._id)
      .populate('user', 'phone email role')
      .populate('address');
    
    logger.info(`Employer profile created: ${profile._id}`);
    
    res.status(201).json({
      success: true,
      message: 'Employer profile created successfully',
      data: { employer: populatedProfile },
    });
    
  } catch (error) {
    logger.error('Create employer profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create employer profile',
    });
  }
};

/**
 * Update employer profile
 * PATCH /employers/:id
 */
export const updateEmployerProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id as string)) {
      res.status(400).json({
        success: false,
        message: 'Invalid employer ID',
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
    const profile = await EmployerProfileModel.findById(id);
    
    if (!profile) {
      res.status(404).json({
        success: false,
        message: 'Employer profile not found',
      });
      return;
    }
    
    // Check ownership (or admin access)
    if (profile.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'You can only update your own profile',
      });
      return;
    }
    
    // Validate "Other" fields
    const updatedData = { ...profile.toObject(), ...req.body };
    const validationErrors = validateEmployerProfileOtherFields(updatedData);
    if (validationErrors.length > 0) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors,
      });
      return;
    }
    
    
    // Admin verification fields
    if (req.user.role === 'admin' && req.body.verifiedByAdmin !== undefined) {
      if (req.body.verifiedByAdmin) {
        req.body.verifiedAt = new Date();
      }
    }
    
    // Update profile
    const updatedProfile = await EmployerProfileModel.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
      .populate('user', 'phone email role')
      .populate('address');
    
    logger.info(`Employer profile updated: ${id}`);
    
    res.json({
      success: true,
      message: 'Employer profile updated successfully',
      data: { employer: updatedProfile },
    });
    
  } catch (error) {
    logger.error('Update employer profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update employer profile',
    });
  }
};