"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = exports.signupSchema = exports.createJobSchema = exports.objectIdSchema = exports.otpSchema = exports.phoneSchema = exports.validateQuery = exports.validateParams = exports.validateBody = void 0;
const zod_1 = require("zod");
const validateBody = (schema) => {
    return (req, res, next) => {
        try {
            req.body = schema.parse(req.body);
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors: error.errors.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            else {
                res.status(400).json({
                    success: false,
                    message: 'Invalid request data',
                });
            }
        }
    };
};
exports.validateBody = validateBody;
const validateParams = (schema) => {
    return (req, res, next) => {
        try {
            const parsed = schema.parse(req.params);
            req.validatedParams = parsed;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                res.status(400).json({
                    success: false,
                    message: 'Invalid parameters',
                    errors: error.errors,
                });
            }
            else {
                res.status(400).json({
                    success: false,
                    message: 'Invalid parameters',
                });
            }
        }
    };
};
exports.validateParams = validateParams;
const validateQuery = (schema) => {
    return (req, res, next) => {
        try {
            const parsed = schema.parse(req.query);
            req.validatedQuery = parsed;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                res.status(400).json({
                    success: false,
                    message: 'Invalid query parameters',
                    errors: error.errors,
                });
            }
            else {
                res.status(400).json({
                    success: false,
                    message: 'Invalid query parameters',
                });
            }
        }
    };
};
exports.validateQuery = validateQuery;
exports.phoneSchema = zod_1.z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format');
exports.otpSchema = zod_1.z.string().regex(/^\d{6}$/, 'OTP must be 6 digits');
exports.objectIdSchema = zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId format');
exports.createJobSchema = zod_1.z.object({
    jobTitle: zod_1.z.string().min(1, 'Job title is required').max(200, 'Job title too long'),
    specialization: zod_1.z
        .enum([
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
    ])
        .optional(),
    specializationOther: zod_1.z.string().optional(),
    vacancies: zod_1.z.number().int().min(1).default(1),
    qualificationRequired: zod_1.z
        .enum(['BAMS', 'MD/MS (Ayurveda)', 'PhD', 'Fellowship', 'Diploma', 'Other'])
        .optional(),
    qualificationOther: zod_1.z.string().optional(),
    experienceRequiredRange: zod_1.z.number().optional(),
    jobType: zod_1.z.enum([
        'Full-time',
        'Part-time',
        'Contractual',
        'Consultant',
        'Visiting Faculty',
        'Other',
    ]),
    jobTypeOther: zod_1.z.string().optional(),
    address: zod_1.z
        .object({
        street: zod_1.z.string().optional(),
        state: zod_1.z.string().optional(),
        city: zod_1.z.string().optional(),
    })
        .optional(),
    salaryRange: zod_1.z
        .object({
        min: zod_1.z.number().optional(),
        max: zod_1.z.number().optional(),
    })
        .optional(),
    benefits: zod_1.z
        .array(zod_1.z.enum(['Accommodation', 'Research Grants', 'PF', 'Other', 'Not Applicable']))
        .optional(),
    benefitsOther: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    applicationDeadline: zod_1.z.preprocess((val) => {
        if (typeof val === 'string' || val instanceof Date) {
            const d = new Date(val);
            return isNaN(d.getTime()) ? undefined : d;
        }
        return undefined;
    }, zod_1.z.date().optional()),
    status: zod_1.z.enum(['Draft', 'Published', 'Closed', 'Filled']).default('Draft'),
});
exports.signupSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name is required'),
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
    role: zod_1.z.enum(['employee', 'employer']).optional(),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
});
//# sourceMappingURL=validation.js.map