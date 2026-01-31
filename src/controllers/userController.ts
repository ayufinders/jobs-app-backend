import { Request, Response } from 'express';
import { UserModel } from '../models/index.js';
import { logger } from '../config/logger.js';

/**
 * User Controller
 * Handles user profile management
 */

/**
 * Get current user profile
 * GET /users/me
 */
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
      return;
    }
    
    const user = await UserModel.findById(req.user._id)
      .populate('employeeProfile')
      .populate('employerProfile')
      .select('-__v');
    
    res.json({
      success: true,
      data: { user },
    });
    
  } catch (error) {
    logger.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile',
    });
  }
};

/**
 * Update current user
 * PATCH /users/me
 */
export const updateMe = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
      return;
    }
    
    const { email } = req.body;
    
    // Only allow updating email
    const updateData: any = {};
    if (email !== undefined) {
      updateData.email = email;
    }
    
    if (Object.keys(updateData).length === 0) {
      res.status(400).json({
        success: false,
        message: 'No valid fields to update',
      });
      return;
    }
    
    const user = await UserModel.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).populate('employeeProfile').populate('employerProfile');
    
    logger.info(`User updated: ${req.user._id}`);
    
    res.json({
      success: true,
      message: 'User profile updated successfully',
      data: { user },
    });
    
  } catch (error) {
    logger.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user profile',
    });
  }
};