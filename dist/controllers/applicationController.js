"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEmployeeApplications = exports.getApplicationStatus = exports.updateApplicationStatus = exports.getJobApplications = exports.createApplication = void 0;
const index_js_1 = require("../models/index.js");
const notificationService_js_1 = require("../services/notificationService.js");
const logger_js_1 = require("../config/logger.js");
const mongoose_1 = require("mongoose");
const createApplication = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'employee') {
            res.status(403).json({
                success: false,
                message: 'Only employees can apply for jobs',
            });
            return;
        }
        const { jobId } = req.body;
        if (!mongoose_1.Types.ObjectId.isValid(jobId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid job ID',
            });
            return;
        }
        const employeeProfile = await index_js_1.EmployeeProfileModel.findOne({ user: req.user._id });
        if (!employeeProfile) {
            res.status(400).json({
                success: false,
                message: 'Employee profile not found. Please complete your profile first.',
            });
            return;
        }
        const job = await index_js_1.JobModel.findById(jobId).populate('employer');
        if (!job || job.status !== 'Published') {
            res.status(404).json({
                success: false,
                message: 'Job not found or not available for applications',
            });
            return;
        }
        if (job.applicationDeadline && new Date() > job.applicationDeadline) {
            res.status(400).json({
                success: false,
                message: 'Application deadline has passed',
            });
            return;
        }
        const existingApplication = await index_js_1.ApplicationModel.findOne({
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
        const application = new index_js_1.ApplicationModel({
            jobId,
            employeeId: employeeProfile._id,
            resumeAtApplication: employeeProfile.resume,
            notesForEmployer: req.body.notesForEmployer,
        });
        const session = await index_js_1.ApplicationModel.startSession();
        try {
            await session.withTransaction(async () => {
                await application.save({ session });
                await index_js_1.JobModel.findByIdAndUpdate(jobId, { $inc: { applicantsCount: 1 } }, { session });
            });
        }
        finally {
            await session.endSession();
        }
        const employerUser = await index_js_1.UserModel.findById(job.employer);
        if (employerUser) {
            await (0, notificationService_js_1.createJobApplicationNotification)(employerUser._id, employeeProfile.fullName, job.jobTitle, job._id, application._id);
        }
        const populatedApplication = await index_js_1.ApplicationModel.findById(application._id)
            .populate('jobId', 'jobTitle employer status')
            .populate('employeeId', 'fullName specialization contactNumber email');
        logger_js_1.logger.info(`Application created: ${application._id} for job: ${jobId}`);
        res.status(201).json({
            success: true,
            message: 'Application submitted successfully',
            data: { application: populatedApplication },
        });
    }
    catch (error) {
        if (error.code === 11000) {
            res.status(400).json({
                success: false,
                message: 'You have already applied for this job',
            });
            return;
        }
        logger_js_1.logger.error('Create application error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit application',
        });
    }
};
exports.createApplication = createApplication;
const getJobApplications = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'employer') {
            res.status(403).json({
                success: false,
                message: 'Only employers can view job applications',
            });
            return;
        }
        const { jobId, status, page = '1', limit = '20' } = req.query;
        if (!jobId || !mongoose_1.Types.ObjectId.isValid(jobId)) {
            res.status(400).json({
                success: false,
                message: 'Valid job ID is required',
            });
            return;
        }
        const job = await index_js_1.JobModel.findById(jobId).populate("employer");
        if (!job || job.employer.user.toString() !== req.user._id.toString()) {
            res.status(404).json({
                success: false,
                message: 'Job not found or access denied',
            });
            return;
        }
        console.log(job);
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const skip = (pageNum - 1) * limitNum;
        const filter = { jobId };
        if (status) {
            filter.status = status;
        }
        const [applications, total] = await Promise.all([
            index_js_1.ApplicationModel.find(filter)
                .populate('employeeId', 'fullName specialization qualification profilePicture')
                .populate('jobId', 'jobTitle')
                .sort({ appliedAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            index_js_1.ApplicationModel.countDocuments(filter),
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
    }
    catch (error) {
        logger_js_1.logger.error('Get job applications error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch applications',
        });
    }
};
exports.getJobApplications = getJobApplications;
const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, note } = req.body;
        if (!mongoose_1.Types.ObjectId.isValid(id)) {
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
        const application = await index_js_1.ApplicationModel.findById(id)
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
        if (application.jobId.employer.user.toString() !== req.user._id.toString()) {
            res.status(403).json({
                success: false,
                message: 'You can only update applications for your jobs',
            });
            return;
        }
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
        const employeeUser = await index_js_1.UserModel.findById(application.employeeId);
        if (employeeUser) {
            await (0, notificationService_js_1.createJobStatusNotification)(employeeUser._id, status, application.jobId.jobTitle, application.jobId._id, application._id, note);
        }
        const populatedApplication = await index_js_1.ApplicationModel.findById(application._id)
            .populate('jobId', 'jobTitle employer')
            .populate('employeeId', 'fullName specialization contactNumber email');
        logger_js_1.logger.info(`Application status updated: ${id}, new status: ${status}`);
        res.json({
            success: true,
            message: 'Application status updated successfully',
            data: { application: populatedApplication },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Update application status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update application status',
        });
    }
};
exports.updateApplicationStatus = updateApplicationStatus;
const getApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const application = await index_js_1.ApplicationModel.findById(id);
        res.status(200).json({
            success: true,
            data: { application }
        });
    }
    catch (error) {
        logger_js_1.logger.error('Get employee applications status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch application status',
        });
    }
};
exports.getApplicationStatus = getApplicationStatus;
const getEmployeeApplications = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'employee') {
            res.status(403).json({
                success: false,
                message: 'Only employees can view their applications',
            });
            return;
        }
        const { status, page = '1', limit = '20' } = req.query;
        const employeeProfile = await index_js_1.EmployeeProfileModel.findOne({ user: req.user._id });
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
        const filter = { employeeId: employeeProfile._id };
        if (status) {
            filter.status = status;
        }
        const [applications, total] = await Promise.all([
            index_js_1.ApplicationModel.find(filter)
                .populate({
                path: 'jobId',
                populate: { path: 'employer', select: 'organizationName organizationLogo' }
            })
                .sort({ appliedAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            index_js_1.ApplicationModel.countDocuments(filter),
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
    }
    catch (error) {
        logger_js_1.logger.error('Get employee applications error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch applications',
        });
    }
};
exports.getEmployeeApplications = getEmployeeApplications;
//# sourceMappingURL=applicationController.js.map