import { Request, Response } from 'express';
import { ApplicationModel, JobModel, EmployeeProfileModel, UserModel } from '../models/index.js';
import { createJobApplicationNotification, createJobStatusNotification } from '../services/notificationService.js';
import { logger } from '../config/logger.js';
import { Types } from 'mongoose';

/**
 * Application Controller
 * Handles job applications and status management
 */

/**
 * Create a new job application
 * POST /applications
 */
export const createApplication = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employee') {
      res.status(403).json({
        success: false,
        message: 'Only employees can apply for jobs',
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
    const job = await JobModel.findById(jobId).populate('employer');
    if (!job || job.status !== 'Published') {
      res.status(404).json({
        success: false,
        message: 'Job not found or not available for applications',
      });
      return;
    }
    
    // Check application deadline
    if (job.applicationDeadline && new Date() > job.applicationDeadline) {
      res.status(400).json({
        success: false,
        message: 'Application deadline has passed',
      });
      return;
    }
    
    // Check if already applied (unique index will also prevent this)
    const existingApplication = await ApplicationModel.findOne({
      jobId,
      employeeId: employeeProfile._id
    });
    
    if (existingApplication) {
      res.status(400).json({
        success: false,
        message: 'You have already applied for this job',
      });
      return;
    }
    
    // Create application
    const application = new ApplicationModel({
      jobId,
      employeeId: employeeProfile._id,
      resumeAtApplication: employeeProfile.resume, // Save current resume
      notesForEmployer: req.body.notesForEmployer,
    });
    
    // Use transaction-like approach: save application and increment counter atomically
    const session = await ApplicationModel.startSession();
    
    try {
      await session.withTransaction(async () => {
        await application.save({ session });
        
        // Atomically increment applicants count
        await JobModel.findByIdAndUpdate(
          jobId,
          { $inc: { applicantsCount: 1 } },
          { session }
        );
      });
    } finally {
      await session.endSession();
    }
    
    // Create notification for employer
    const employerUser = await UserModel.findById(job.employer);
    if (employerUser) {
      await createJobApplicationNotification(
        employerUser._id,
        employeeProfile.fullName,
        job.jobTitle,
        job._id,
        application._id
      );
    }
    
    // Populate and return
    const populatedApplication = await ApplicationModel.findById(application._id)
      .populate('jobId', 'jobTitle employer status')
      .populate('employeeId', 'fullName specialization contactNumber email');
    
    logger.info(`Application created: ${application._id} for job: ${jobId}`);
    
    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: { application: populatedApplication },
    });
    
  } catch (error) {
    if ((error as any).code === 11000) {
      res.status(400).json({
        success: false,
        message: 'You have already applied for this job',
      });
      return;
    }
    
    logger.error('Create application error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit application',
    });
  }
};

/**
 * Get applications for a job (employer view)
 * GET /applications?jobId=...
 */
export const getJobApplications = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employer') {
      res.status(403).json({
        success: false,
        message: 'Only employers can view job applications',
      });
      return;
    }
    
    const { jobId, status, page = '1', limit = '20' } = req.query as Record<string, string>;
    
    if (!jobId || !Types.ObjectId.isValid(jobId)) {
      res.status(400).json({
        success: false,
        message: 'Valid job ID is required',
      });
      return;
    }
    
    // Check if employer owns the job
    const job = await JobModel.findById(jobId).populate("employer");
    if (!job || (job.employer as any).user.toString() !== req.user._id.toString()) {
      res.status(404).json({
        success: false,
        message: 'Job not found or access denied',
      });
      return;
    }
    console.log(job)

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;
    
    // Build filter
    const filter: any = { jobId };
    if (status) {
      filter.status = status;
    }
    
    const [applications, total] = await Promise.all([
      ApplicationModel.find(filter)
        .populate('employeeId', 'fullName specialization qualification profilePicture')
        .populate('jobId', 'jobTitle')
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      ApplicationModel.countDocuments(filter),
    ]);

    
    
    res.json({
      success: true,
      data: {
        applications,
        job: {
          _id: job._id,
          jobTitle: job.jobTitle,
          applicantsCount: job.applicantsCount,
        },
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
          hasMore: skip + applications.length < total,
        },
      },
    });
    
  } catch (error) {
    logger.error('Get job applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications',
    });
  }
};

/**
 * Update application status
 * PATCH /applications/:id/status
 */
export const updateApplicationStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;
    
    if (!Types.ObjectId.isValid(id as string)) {
      res.status(400).json({
        success: false,
        message: 'Invalid application ID',
      });
      return;
    }
    
    if (!req.user || req.user.role !== 'employer') {
      res.status(403).json({
        success: false,
        message: 'Only employers can update application status',
      });
      return;
    }
    
    const validStatuses = ['Applied', 'Shortlisted', 'Interview', 'Hired', 'Rejected'];
    if (!status || !validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', '),
      });
      return;
    }
    
    // Find application with job and employee details
    const application = await ApplicationModel.findById(id)
      .populate({
        path: 'jobId',
        populate: { path: 'employer', select: 'user' }
      })
      .populate('employeeId', 'user fullName');
    
    if (!application) {
      res.status(404).json({
        success: false,
        message: 'Application not found',
      });
      return;
    }
    
    // Check if employer owns the job
    if ((application.jobId as any).employer.user.toString() !== req.user._id.toString()) {
      res.status(403).json({
        success: false,
        message: 'You can only update applications for your jobs',
      });
      return;
    }
    
    // Update application status
    application.status = status;
    if (!application.statusHistory) {
      application.statusHistory = [];
    }
    
    application.statusHistory.push({
      status,
      changedBy: req.user._id,
      note,
      changedAt: new Date(),
    });
    
    await application.save();
    
    // Create notification for employee
    const employeeUser = await UserModel.findById(application.employeeId);
    if (employeeUser) {
      await createJobStatusNotification(
        employeeUser._id,
        status,
        (application.jobId as any).jobTitle,
        (application.jobId as any)._id,
        application._id,
        note
      );
    }
    
    // Populate and return
    const populatedApplication = await ApplicationModel.findById(application._id)
      .populate('jobId', 'jobTitle employer')
      .populate('employeeId', 'fullName specialization contactNumber email');
    
    logger.info(`Application status updated: ${id}, new status: ${status}`);
    
    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: { application: populatedApplication },
    });
    
  } catch (error) {
    logger.error('Update application status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update application status',
    });
  }
};


export const getApplicationStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const {id} = req.params;

    const application = await ApplicationModel.findById(id);
    res.status(200).json({
      success: true,
      data: {application}
    })
  } catch (error) {
    logger.error('Get employee applications status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch application status',
    });
  }
}

/**
 * Get employee's applications
 * GET /applications (without jobId query param)
 */
export const getEmployeeApplications = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employee') {
      res.status(403).json({
        success: false,
        message: 'Only employees can view their applications',
      });
      return;
    }
    
    const { status, page = '1', limit = '20' } = req.query as Record<string, string>;
    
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
    
    // Build filter
    const filter: any = { employeeId: employeeProfile._id };
    if (status) {
      filter.status = status;
    }
    
    const [applications, total] = await Promise.all([
      ApplicationModel.find(filter)
        .populate({
          path: 'jobId',
          populate: { path: 'employer', select: 'organizationName organizationLogo' }
        })
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      ApplicationModel.countDocuments(filter),
    ]);
    
    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
          hasMore: skip + applications.length < total,
        },
      },
    });
    
  } catch (error) {
    logger.error('Get employee applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications',
    });
  }
};