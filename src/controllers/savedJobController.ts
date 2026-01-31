import { Request, Response } from 'express';
import { SavedJobModel, JobModel, EmployeeProfileModel } from '../models/index.js';
import { logger } from '../config/logger.js';
import { Types } from 'mongoose';

/**
 * Saved Job Controller
 * Handles job bookmarking functionality for employees
 */

/**
 * Save a job (bookmark)
 * POST /saved-jobs
 */
export const saveJob = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employee') {
      res.status(403).json({
        success: false,
        message: 'Only employees can save jobs',
      });
      return;
    }
    
    const { jobId } = req.body;
    
    if (!Types.ObjectId.isValid(jobId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid job ID',
      });
      return;
    }
    
    // Get employee profile
    const employeeProfile = await EmployeeProfileModel.findOne({ user: req.user._id });
    if (!employeeProfile) {
      res.status(400).json({
        success: false,
        message: 'Employee profile not found. Please complete your profile first.',
      });
      return;
    }
    
    // Check if job exists and is published
    const job = await JobModel.findById(jobId);
    if (!job || job.status !== 'Published') {
      res.status(404).json({
        success: false,
        message: 'Job not found or not available',
      });
      return;
    }
    
    // Check if already saved
    const existingSavedJob = await SavedJobModel.findOne({
      employee: employeeProfile._id,
      job: jobId
    });
    
    if (existingSavedJob) {
      res.status(400).json({
        success: false,
        message: 'Job is already saved',
      });
      return;
    }
    
    // Create saved job
    const savedJob = new SavedJobModel({
      employee: employeeProfile._id,
      job: jobId,
    });
    
    await savedJob.save();
    
    // Populate and return
    const populatedSavedJob = await SavedJobModel.findById(savedJob._id)
      .populate('job', 'jobTitle employer location jobType salaryRange publishedAt')
      .populate({
        path: 'job',
        populate: { path: 'employer', select: 'organizationName' }
      });
    
    logger.info(`Job saved: ${jobId} by employee: ${employeeProfile._id}`);
    
    res.status(201).json({
      success: true,
      message: 'Job saved successfully',
      data: { savedJob: populatedSavedJob },
    });
    
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'Job is already saved',
      });
      return;
    }
    
    logger.error('Save job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save job',
    });
  }
};

/**
 * Remove saved job (unbookmark)
 * DELETE /saved-jobs/:id
 */
export const unsaveJob = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id as string)) {
      res.status(400).json({
        success: false,
        message: 'Invalid saved job ID',
      });
      return;
    }
    
    if (!req.user || req.user.role !== 'employee') {
      res.status(403).json({
        success: false,
        message: 'Only employees can manage saved jobs',
      });
      return;
    }
    
    // Get employee profile
    const employeeProfile = await EmployeeProfileModel.findOne({ user: req.user._id });
    if (!employeeProfile) {
      res.status(400).json({
        success: false,
        message: 'Employee profile not found',
      });
      return;
    }
    
    // Find and delete saved job
    const savedJob = await SavedJobModel.findOneAndDelete({
      _id: id,
      employee: employeeProfile._id
    });
    
    if (!savedJob) {
      res.status(404).json({
        success: false,
        message: 'Saved job not found',
      });
      return;
    }
    
    logger.info(`Job unsaved: ${savedJob.job} by employee: ${employeeProfile._id}`);
    
    res.json({
      success: true,
      message: 'Job removed from saved list',
    });
    
  } catch (error) {
    logger.error('Unsave job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove saved job',
    });
  }
};

/**
 * Get employee's saved jobs
 * GET /saved-jobs
 */
export const getSavedJobs = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employee') {
      res.status(403).json({
        success: false,
        message: 'Only employees can view saved jobs',
      });
      return;
    }
    
    const { page = '1', limit = '20' } = req.query as Record<string, string>;
    
    // Get employee profile
    const employeeProfile = await EmployeeProfileModel.findOne({ user: req.user._id });
    if (!employeeProfile) {
      res.status(400).json({
        success: false,
        message: 'Employee profile not found',
      });
      return;
    }
    
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;
    
    const [savedJobs, total] = await Promise.all([
      SavedJobModel.find({ employee: employeeProfile._id })
        .populate({
          path: 'job',
          match: { status: 'Published' }, // Only show published jobs
          populate: { path: 'employer', select: 'organizationName typeOfOrganization' }
        })
        .populate('job', 'jobTitle location jobType salaryRange publishedAt applicationDeadline')
        .sort({ savedAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      SavedJobModel.countDocuments({ employee: employeeProfile._id }),
    ]);
    
    // Filter out saved jobs where the job was deleted or unpublished
    const validSavedJobs = savedJobs.filter(savedJob => savedJob.job);
    
    res.json({
      success: true,
      data: {
        savedJobs: validSavedJobs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
          hasMore: skip + savedJobs.length < total,
        },
      },
    });
    
  } catch (error) {
    logger.error('Get saved jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch saved jobs',
    });
  }
};