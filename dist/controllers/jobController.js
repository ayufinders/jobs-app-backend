"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteJob = exports.listJobs = exports.getJob = exports.updateJob = exports.createJob = void 0;
const index_js_1 = require("../models/index.js");
const validateOtherFields_js_1 = require("../utils/validateOtherFields.js");
const logger_js_1 = require("../config/logger.js");
const mongoose_1 = require("mongoose");
const createJob = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'employer') {
            res.status(403).json({
                success: false,
                message: 'Only employers can create job postings',
            });
            return;
        }
        const employerProfile = await index_js_1.EmployerProfileModel.findOne({ user: req.user._id });
        if (!employerProfile) {
            res.status(400).json({
                success: false,
                message: 'Employer profile not found. Please complete your profile first.',
            });
            return;
        }
        const validationErrors = (0, validateOtherFields_js_1.validateJobOtherFields)(req.body);
        if (validationErrors.length > 0) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors,
            });
            return;
        }
        if (req.body.status === 'Published') {
            const subscription = await index_js_1.SubscriptionModel.findOneAndUpdate({
                employer: employerProfile._id,
                status: 'Active',
                jobsLeft: { $gt: 0 },
                endDate: { $gt: new Date() },
            }, {
                $inc: { jobsLeft: -1 }
            }, {
                new: true,
                sort: { endDate: -1 }
            });
            if (!subscription) {
                res.status(402).json({
                    success: false,
                    message: 'No job credits left. Please purchase a subscription plan to post jobs.',
                    code: 'INSUFFICIENT_QUOTA'
                });
                return;
            }
            logger_js_1.logger.info(`Job quota decremented for employer ${employerProfile._id}. Remaining: ${subscription.jobsLeft}`);
        }
        let job;
        try {
            job = new index_js_1.JobModel({
                ...req.body,
                employer: employerProfile._id,
                postedByUser: req.user._id,
            });
            await job.save();
        }
        catch (error) {
            if (req.body.status === 'Published') {
                await index_js_1.SubscriptionModel.findOneAndUpdate({ employer: employerProfile._id, status: 'Active' }, { $inc: { jobsLeft: 1 } });
                logger_js_1.logger.warn(`Job quota incremented back due to job creation failure for employer ${employerProfile._id}`);
            }
            throw error;
        }
        const populatedJob = await index_js_1.JobModel.findById(job._id)
            .populate('employer', 'organizationName typeOfOrganization')
            .populate('postedByUser', 'phone email');
        logger_js_1.logger.info(`Job created: ${job._id}, status: ${job.status}`);
        res.status(201).json({
            success: true,
            message: 'Job created successfully',
            data: { job: populatedJob },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Create job error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create job',
        });
    }
};
exports.createJob = createJob;
const updateJob = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.Types.ObjectId.isValid(id)) {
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
        const job = await index_js_1.JobModel.findById(id);
        if (!job) {
            res.status(404).json({
                success: false,
                message: 'Job not found',
            });
            return;
        }
        console.log(job.employer?.toString());
        console.log(req.user._id.toString());
        if (job.postedByUser?.toString() !== req.user._id.toString()) {
            res.status(403).json({
                success: false,
                message: 'You can only update your own job postings',
            });
            return;
        }
        if (job.status === 'Draft' && req.body.status === 'Published') {
            const subscription = await index_js_1.SubscriptionModel.findOneAndUpdate({
                employer: job.employer,
                status: 'Active',
                jobsLeft: { $gt: 0 },
                endDate: { $gt: new Date() },
            }, { $inc: { jobsLeft: -1 } }, { new: true, sort: { endDate: -1 } });
            if (!subscription) {
                res.status(402).json({
                    success: false,
                    message: 'No job credits left. Please purchase a subscription plan.',
                    code: 'INSUFFICIENT_QUOTA'
                });
                return;
            }
        }
        const updatedData = { ...job.toObject(), ...req.body };
        const validationErrors = (0, validateOtherFields_js_1.validateJobOtherFields)(updatedData);
        if (validationErrors.length > 0) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors,
            });
            return;
        }
        const updatedJob = await index_js_1.JobModel.findByIdAndUpdate(id, { $set: req.body }, { new: true, runValidators: true })
            .populate('employer', 'organizationName typeOfOrganization')
            .populate('postedByUser', 'phone email');
        logger_js_1.logger.info(`Job updated: ${id}`);
        res.json({
            success: true,
            message: 'Job updated successfully',
            data: { job: updatedJob },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Update job error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update job',
        });
    }
};
exports.updateJob = updateJob;
const getJob = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                success: false,
                message: 'Invalid job ID',
            });
            return;
        }
        const job = await index_js_1.JobModel.findById(id)
            .populate('employer', 'organizationName organizationLogo email contactNumber typeOfOrganization address website contactPerson')
            .select('-__v');
        if (!job) {
            res.status(404).json({
                success: false,
                message: 'Job not found',
            });
            return;
        }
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
    }
    catch (error) {
        logger_js_1.logger.error('Get job error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch job',
        });
    }
};
exports.getJob = getJob;
const listJobs = async (req, res) => {
    try {
        const { page = '1', limit = '20', specialization, jobType, experienceRequiredRange, search, employerId, status = 'Published' } = req.query;
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const skip = (pageNum - 1) * limitNum;
        const filter = {};
        if (req.user?.role === 'employer' && employerId) {
            const employerProfile = await index_js_1.EmployerProfileModel.findOne({ user: req.user._id });
            if (employerProfile?._id.toString() === employerId) {
                filter.employer = employerId;
                if (status && status !== 'all') {
                    filter.status = status;
                }
            }
            else {
                filter.status = 'Published';
            }
        }
        else {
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
        let query = index_js_1.JobModel.find(filter);
        if (search) {
            query = index_js_1.JobModel.find({
                ...filter,
                $text: { $search: search }
            });
        }
        const [jobs, total] = await Promise.all([
            query
                .populate('employer', 'organizationName organizationLogo typeOfOrganization address')
                .select('-attachments -description -responsibilities')
                .sort(search ? { score: { $meta: 'textScore' } } : { publishedAt: -1, createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            index_js_1.JobModel.countDocuments(search ? { ...filter, $text: { $search: search } } : filter),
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
    }
    catch (error) {
        logger_js_1.logger.error('List jobs error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch jobs',
        });
    }
};
exports.listJobs = listJobs;
const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.Types.ObjectId.isValid(id)) {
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
        const job = await index_js_1.JobModel.findById(id).populate('employer');
        if (!job) {
            res.status(404).json({
                success: false,
                message: 'Job not found',
            });
            return;
        }
        await index_js_1.JobModel.findByIdAndDelete(id);
        logger_js_1.logger.info(`Job deleted: ${id}`);
        res.json({
            success: true,
            message: 'Job deleted successfully',
        });
    }
    catch (error) {
        logger_js_1.logger.error('Delete job error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete job',
        });
    }
};
exports.deleteJob = deleteJob;
//# sourceMappingURL=jobController.js.map