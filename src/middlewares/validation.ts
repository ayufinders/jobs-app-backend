import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';

/**
 * Zod validation middleware factory
 * Creates validation middleware for request body, params, or query
 */
export const validateBody = <T>(schema: z.ZodSchema<T>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Invalid request data',
        });
      }
    }
  };
};

export const validateParams = <T>(schema: z.ZodSchema<T>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req.params);
      (req as any).validatedParams = parsed; // attach safely
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          message: 'Invalid parameters',
          errors: error.errors,
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Invalid parameters',
        });
      }
    }
  };
};

export const validateQuery = <T>(schema: z.ZodSchema<T>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req.query);
      (req as any).validatedQuery = parsed; // ✅ safe, no TS error
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          message: 'Invalid query parameters',
          errors: error.errors,
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Invalid query parameters',
        });
      }
    }
  };
};

// Common validation schemas
export const phoneSchema = z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format');

export const otpSchema = z.string().regex(/^\d{6}$/, 'OTP must be 6 digits');

export const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId format');

// Example: Job creation validation schema
export const createJobSchema = z.object({
  jobTitle: z.string().min(1, 'Job title is required').max(200, 'Job title too long'),

  specialization: z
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
  specializationOther: z.string().optional(),

  vacancies: z.number().int().min(1).default(1),

  qualificationRequired: z
    .enum(['BAMS', 'MD/MS (Ayurveda)', 'PhD', 'Fellowship', 'Diploma', 'Other'])
    .optional(),
  qualificationOther: z.string().optional(),

  experienceRequiredRange: z.number().optional(),

  jobType: z.enum([
    'Full-time',
    'Part-time',
    'Contractual',
    'Consultant',
    'Visiting Faculty',
    'Other',
  ]),
  jobTypeOther: z.string().optional(),

  address: z
    .object({
      street: z.string().optional(),
      state: z.string().optional(),
      city: z.string().optional(),
    })
    .optional(),

  salaryRange: z
    .object({
      min: z.number().optional(),
      max: z.number().optional(),
    })
    .optional(),

  benefits: z
    .array(z.enum(['Accommodation', 'Research Grants', 'PF', 'Other', 'Not Applicable']))
    .optional(),
  benefitsOther: z.string().optional(),

  description: z.string().optional(),

  applicationDeadline: z.preprocess((val) => {
    if (typeof val === 'string' || val instanceof Date) {
      const d = new Date(val);
      return isNaN(d.getTime()) ? undefined : d;
    }
    return undefined;
  }, z.date().optional()),

  status: z.enum(['Draft', 'Published', 'Closed', 'Filled']).default('Draft'),
});

export const signupSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['employee', 'employer']).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
