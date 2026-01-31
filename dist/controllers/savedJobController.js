"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSavedJobs = exports.unsaveJob = exports.saveJob = void 0;
const index_js_1 = require("../models/index.js");
const logger_js_1 = require("../config/logger.js");
const mongoose_1 = require("mongoose");
const saveJob = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'employee') {
            res.status(403).json({
                success: false,
                message: 'Only employees can save jobs',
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
        const job = await index_js_1.JobModel.findById(jobId);
        if (!job || job.status !== 'Published') {
            res.status(404).json({
                success: false,
                message: 'Job not found or not available',
            });
            return;
        }
        const existingSavedJob = await index_js_1.SavedJobModel.findOne({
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
        const savedJob = new index_js_1.SavedJobModel({
            employee: employeeProfile._id,
            job: jobId,
        });
        await savedJob.save();
        const populatedSavedJob = await index_js_1.SavedJobModel.findById(savedJob._id)
            .populate('job', 'jobTitle employer location jobType salaryRange publishedAt')
            .populate({
            path: 'job',
            populate: { path: 'employer', select: 'organizationName' }
        });
        logger_js_1.logger.info(`Job saved: ${jobId} by employee: ${employeeProfile._id}`);
        res.status(201).json({
            success: true,
            message: 'Job saved successfully',
            data: { savedJob: populatedSavedJob },
        });
    }
    catch (error) {
        if (error.code === 11000) {
            res.status(400).json({
                success: false,
                message: 'Job is already saved',
            });
            return;
        }
        logger_js_1.logger.error('Save job error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to save job',
        });
    }
};
exports.saveJob = saveJob;
const unsaveJob = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.Types.ObjectId.isValid(id)) {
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
        const employeeProfile = await index_js_1.EmployeeProfileModel.findOne({ user: req.user._id });
        if (!employeeProfile) {
            res.status(400).json({
                success: false,
                message: 'Employee profile not found',
            });
            return;
        }
        const savedJob = await index_js_1.SavedJobModel.findOneAndDelete({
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
        logger_js_1.logger.info(`Job unsaved: ${savedJob.job} by employee: ${employeeProfile._id}`);
        res.json({
            success: true,
            message: 'Job removed from saved list',
        });
    }
    catch (error) {
        logger_js_1.logger.error('Unsave job error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to remove saved job',
        });
    }
};
exports.unsaveJob = unsaveJob;
const getSavedJobs = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'employee') {
            res.status(403).json({
                success: false,
                message: 'Only employees can view saved jobs',
            });
            return;
        }
        const { page = '1', limit = '20' } = req.query;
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
        const [savedJobs, total] = await Promise.all([
            index_js_1.SavedJobModel.find({ employee: employeeProfile._id })
                .populate({
                path: 'job',
                match: { status: 'Published' },
                populate: { path: 'employer', select: 'organizationName typeOfOrganization' }
            })
                .populate('job', 'jobTitle location jobType salaryRange publishedAt applicationDeadline')
                .sort({ savedAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            index_js_1.SavedJobModel.countDocuments({ employee: employeeProfile._id }),
        ]);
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
    }
    catch (error) {
        logger_js_1.logger.error('Get saved jobs error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch saved jobs',
        });
    }
};
exports.getSavedJobs = getSavedJobs;
//# sourceMappingURL=savedJobController.js.map