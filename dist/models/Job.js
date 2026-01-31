"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobModel = void 0;
const mongoose_1 = require("mongoose");
const validateOtherFields_js_1 = require("../utils/validateOtherFields.js");
const JobSchema = new mongoose_1.Schema({
    employer: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'EmployerProfile',
        required: true,
    },
    jobTitle: {
        type: String,
        required: true,
        trim: true,
    },
    specialization: {
        type: String,
        enum: [
            'Agad Tantra evam Vidhi Vaidyaka',
            'Dravyaguna Vigyan',
            'Kaumarabhritya',
            'Kayachikitsa',
            'Kriya Sharir',
            'Panchakarma',
            'Prasuti Tantra evam Stree Roga',
            'Rachana Sharir',
            'Rasashastra evam Bhaishajya Kalpana',
            'Roga Nidan evam Vikriti Vigyan',
            'Shalakya Tantra',
            'Shalya Tantra',
            'Samhita & Siddhant',
            'Swasthavritta evam Yoga',
            'Other',
        ],
    },
    specializationOther: String,
    vacancies: {
        type: Number,
        min: 1,
        default: 1,
    },
    qualificationRequired: [{
            type: String,
            enum: ['BAMS', 'MD/MS (Ayurveda)', 'PhD', 'Fellowship', 'Diploma', 'Other'],
        }],
    qualificationOther: String,
    experienceRequiredRange: {
        type: Number,
    },
    jobType: {
        type: String,
        enum: ['Full-time', 'Part-time', 'Contractual', 'Consultant', 'Visiting Faculty', 'Other'],
        required: true,
    },
    jobTypeOther: String,
    address: {
        street: String,
        state: String,
        city: String,
    },
    salaryRange: {
        min: Number,
        max: Number,
    },
    benefits: [{
            type: String,
            enum: ['Accommodation', 'Research Grants', 'PF', 'Other', 'Not Applicable'],
        }],
    benefitsOther: String,
    description: String,
    applicationDeadline: Date,
    status: {
        type: String,
        enum: ['Draft', 'Published', 'Closed', 'Filled'],
        default: 'Draft',
    },
    publishedAt: Date,
    closedAt: Date,
    applicantsCount: {
        type: Number,
        default: 0,
    },
    postedByUser: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
    },
}, {
    timestamps: true,
});
JobSchema.pre('save', function (next) {
    const errors = (0, validateOtherFields_js_1.validateJobOtherFields)(this);
    if (errors.length > 0) {
        const error = new Error(errors.join('; '));
        error.name = 'ValidationError';
        return next(error);
    }
    if (this.isModified('status') && this.status === 'Published' && !this.publishedAt) {
        this.publishedAt = new Date();
    }
    next();
});
JobSchema.index({ employer: 1 });
JobSchema.index({ status: 1 });
JobSchema.index({ location: 1 });
JobSchema.index({ specialization: 1 });
JobSchema.index({ jobType: 1 });
JobSchema.index({ publishedAt: -1 });
JobSchema.index({ applicationDeadline: 1 });
JobSchema.index({
    jobTitle: 'text',
    description: 'text',
    responsibilities: 'text',
    department: 'text'
});
exports.JobModel = (0, mongoose_1.model)('Job', JobSchema);
//# sourceMappingURL=Job.js.map