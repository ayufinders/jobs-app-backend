import { Request, Response } from 'express';
import { JobModel, EmployerProfileModel, SubscriptionModel } from '../models/index.js';
import { validateJobOtherFields } from '../utils/validateOtherFields.js';
import { logger } from '../config/logger.js';
import { Types } from 'mongoose';

/**
 * Job Controller
 * Handles job posting CRUD with subscription quota enforcement
 */

/**
 * Create a new job posting
 * POST /jobs
 */
export const createJob = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employer') {
      res.status(403).json({
        success: false,
        message: 'Only employers can create job postings',
      });
      return;
    }
    
    // Get employer profile
    const employerProfile = await EmployerProfileModel.findOne({ user: req.user._id });
    if (!employerProfile) {
      res.status(400).json({
        success: false,
        message: 'Employer profile not found. Please complete your profile first.',
      });
      return;
    }
    
    // Validate "Other" fields
    const validationErrors = validateJobOtherFields(req.body);
    if (validationErrors.length > 0) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors,
      });
      return;
    }
    
    
    // CRITICAL: Enforce subscription quota for published jobs
    if (req.body.status === 'Published') {
      /**
       * Atomic decrement of job quota using findOneAndUpdate
       * This prevents race conditions when multiple jobs are created simultaneously
       * Note: For true ACID transactions, MongoDB replica set is recommended
       */
      const subscription = await SubscriptionModel.findOneAndUpdate(
        {
          employer: employerProfile._id,
          status: 'Active',
          jobsLeft: { $gt: 0 }, // Only find subscriptions with remaining quota
          endDate: { $gt: new Date() }, // Not expired
        },
        {
          $inc: { jobsLeft: -1 } // Atomically decrement
        },
        {
          new: true,
          sort: { endDate: -1 } // Use the latest subscription first
        }
      );
      
      if (!subscription) {
        res.status(402).json({ // 402 Payment Required
          success: false,
          message: 'No job credits left. Please purchase a subscription plan to post jobs.',
          code: 'INSUFFICIENT_QUOTA'
        });
        return;
      }
      
      logger.info(`Job quota decremented for employer ${employerProfile._id}. Remaining: ${subscription.jobsLeft}`);
    }
    
    // Create job
    let job;
    try {
      job = new JobModel({
        ...req.body,
        employer: employerProfile._id,
        postedByUser: req.user._id,
      });
      
      await job.save();
      
    } catch (error) {
      // If job creation fails after quota decrement, increment it back (best effort)
      if (req.body.status === 'Published') {
        await SubscriptionModel.findOneAndUpdate(
          { employer: employerProfile._id, status: 'Active' },
          { $inc: { jobsLeft: 1 } }
        );
        logger.warn(`Job quota incremented back due to job creation failure for employer ${employerProfile._id}`);
      }
      throw error;
    }
    
    // Populate and return
    const populatedJob = await JobModel.findById(job._id)
      .populate('employer', 'organizationName typeOfOrganization')
      .populate('postedByUser', 'phone email');
    
    logger.info(`Job created: ${job._id}, status: ${job.status}`);
    
    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: { job: populatedJob },
    });
    
  } catch (error) {
    logger.error('Create job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create job',
    });
  }
};

/**
 * Update job posting
 * PATCH /jobs/:id
 */
export const updateJob = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id as string)) {
      res.status(400).json({
        success: false,
        message: 'Invalid job ID',
      });
      return;
    }

    if (!req.user || req.user.role !== 'employer') {
      res.status(403).json({
        success: false,
        message: 'Only employers can update jobs',
      });
      return;
    }
    
    // Find job
    const job = await JobModel.findById(id);
    if (!job) {
      res.status(404).json({
        success: false,
        message: 'Job not found',
      });
      return;
    }
    
    // Check ownership
    console.log(job.employer?.toString())
    console.log(req.user._id.toString())
    if (job.postedByUser?.toString() !== req.user._id.toString()) {
      res.status(403).json({
        success: false,
        message: 'You can only update your own job postings',
      });
      return;
    }
    
    // If changing from Draft to Published, check subscription quota
    if (job.status === 'Draft' && req.body.status === 'Published') {
      const subscription = await SubscriptionModel.findOneAndUpdate(
        {
          employer: job.employer,
          status: 'Active',
          jobsLeft: { $gt: 0 },
          endDate: { $gt: new Date() },
        },
        { $inc: { jobsLeft: -1 } },
        { new: true, sort: { endDate: -1 } }
      );
      
      if (!subscription) {
        res.status(402).json({
          success: false,
          message: 'No job credits left. Please purchase a subscription plan.',
          code: 'INSUFFICIENT_QUOTA'
        });
        return;
      }
    }
    
    // Validate "Other" fields
    const updatedData = { ...job.toObject(), ...req.body };
    const validationErrors = validateJobOtherFields(updatedData);
    if (validationErrors.length > 0) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors,
      });
      return;
    }
    
    // Update job
    const updatedJob = await JobModel.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
      .populate('employer', 'organizationName typeOfOrganization')
      .populate('postedByUser', 'phone email');
    
    logger.info(`Job updated: ${id}`);
    
    res.json({
      success: true,
      message: 'Job updated successfully',
      data: { job: updatedJob },
    });
    
  } catch (error) {
    logger.error('Update job error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Failed to update job',
    });
  }
};

/**
 * Get job by ID
 * GET /jobs/:id
 */
export const getJob = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id as string)) {
      res.status(400).json({
        success: false,
        message: 'Invalid job ID',
      });
      return;
    }
    
    const job = await JobModel.findById(id)
      .populate('employer', 'organizationName organizationLogo email contactNumber typeOfOrganization address website contactPerson')
      .select('-__v');
    
    if (!job) {
      res.status(404).json({
        success: false,
        message: 'Job not found',
      });
      return;
    }
    
    // Only show published jobs to non-owners
    if (job.status !== 'Published' && 
        (!req.user || job.postedByUser?.toString() !== req.user._id.toString())) {
      res.status(404).json({
        success: false,
        message: 'Job not found',
      });
      return;
    }
    
    res.json({
      success: true,
      data: { job },
    });
    
  } catch (error) {
    logger.error('Get job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job',
    });
  }
};

/**
 * List jobs with filtering and search
 * GET /jobs
 */
export const listJobs = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      page = '1',
      limit = '20',
      specialization,
      jobType,
      experienceRequiredRange,
      search,
      employerId,
      status = 'Published'
    } = req.query as Record<string, string>;
    
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;
    
    // Build filter
    const filter: any = {};
    
    // Only show published jobs unless user is viewing their own jobs
    if (req.user?.role === 'employer' && employerId) {
      const employerProfile = await EmployerProfileModel.findOne({ user: req.user._id });
      if (employerProfile?._id.toString() === employerId) {
        // Allow employer to see all their jobs
        filter.employer = employerId;
        if (status && status !== 'all') {
          filter.status = status;
        }
      } else {
        filter.status = 'Published';
      }
    } else {
      filter.status = 'Published';
    }
    
    
    
    if (specialization) {
      filter.specialization = specialization;
    }
    
    if (jobType) {
      filter.jobType = jobType;
    }
    
    if (experienceRequiredRange) {
      filter.experienceRequiredRange = experienceRequiredRange;
    }
    
    if (employerId && !req.user?.role) {
      filter.employer = employerId;
    }
    
    // Text search
    let query = JobModel.find(filter);
    
    if (search) {
      query = JobModel.find({
        ...filter,
        $text: { $search: search }
      });
    }
    
    const [jobs, total] = await Promise.all([
      query
        .populate('employer', 'organizationName organizationLogo typeOfOrganization address')
        .select('-attachments -description -responsibilities') // Exclude heavy fields from list
        .sort(search ? { score: { $meta: 'textScore' } } : { publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      JobModel.countDocuments(search ? { ...filter, $text: { $search: search } } : filter),
    ]);
    
    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
          hasMore: skip + jobs.length < total,
        },
      },
    });
    
  } catch (error) {
    logger.error('List jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch jobs',
    });
  }
};

/**
 * Delete job posting
 * DELETE /jobs/:id
 */
export const deleteJob = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id as string)) {
      res.status(400).json({
        success: false,
        message: 'Invalid job ID',
      });
      return;
    }
    
    if (!req.user || req.user.role !== 'employer') {
      res.status(403).json({
        success: false,
        message: 'Only employers can delete jobs',
      });
      return;
    }
    
    // Find job
    const job = await JobModel.findById(id).populate('employer');
    if (!job) {
      res.status(404).json({
        success: false,
        message: 'Job not found',
      });
      return;
    }
    
    
    await JobModel.findByIdAndDelete(id);
    
    logger.info(`Job deleted: ${id}`);
    
    res.json({
      success: true,
      message: 'Job deleted successfully',
    });
    
  } catch (error) {
    logger.error('Delete job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete job',
    });
  }
};