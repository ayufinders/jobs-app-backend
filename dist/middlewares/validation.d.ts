import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
export declare const validateBody: <T>(schema: z.ZodSchema<T>) => (req: Request, res: Response, next: NextFunction) => void;
export declare const validateParams: <T>(schema: z.ZodSchema<T>) => (req: Request, res: Response, next: NextFunction) => void;
export declare const validateQuery: <T>(schema: z.ZodSchema<T>) => (req: Request, res: Response, next: NextFunction) => void;
export declare const phoneSchema: z.ZodString;
export declare const otpSchema: z.ZodString;
export declare const objectIdSchema: z.ZodString;
export declare const createJobSchema: z.ZodObject<{
    jobTitle: z.ZodString;
    specialization: z.ZodOptional<z.ZodEnum<["Agad Tantra evam Vidhi Vaidyaka", "Dravyaguna Vigyan", "Kaumarabhritya", "Kayachikitsa", "Kriya Sharir", "Panchakarma", "Prasuti Tantra evam Stree Roga", "Rachana Sharir", "Rasashastra evam Bhaishajya Kalpana", "Roga Nidan evam Vikriti Vigyan", "Shalakya Tantra", "Shalya Tantra", "Samhita & Siddhant", "Swasthavritta evam Yoga", "Other"]>>;
    specializationOther: z.ZodOptional<z.ZodString>;
    vacancies: z.ZodDefault<z.ZodNumber>;
    qualificationRequired: z.ZodOptional<z.ZodEnum<["BAMS", "MD/MS (Ayurveda)", "PhD", "Fellowship", "Diploma", "Other"]>>;
    qualificationOther: z.ZodOptional<z.ZodString>;
    experienceRequiredRange: z.ZodOptional<z.ZodNumber>;
    jobType: z.ZodEnum<["Full-time", "Part-time", "Contractual", "Consultant", "Visiting Faculty", "Other"]>;
    jobTypeOther: z.ZodOptional<z.ZodString>;
    address: z.ZodOptional<z.ZodObject<{
        street: z.ZodOptional<z.ZodString>;
        state: z.ZodOptional<z.ZodString>;
        city: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        state?: string | undefined;
        street?: string | undefined;
        city?: string | undefined;
    }, {
        state?: string | undefined;
        street?: string | undefined;
        city?: string | undefined;
    }>>;
    salaryRange: z.ZodOptional<z.ZodObject<{
        min: z.ZodOptional<z.ZodNumber>;
        max: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        min?: number | undefined;
        max?: number | undefined;
    }, {
        min?: number | undefined;
        max?: number | undefined;
    }>>;
    benefits: z.ZodOptional<z.ZodArray<z.ZodEnum<["Accommodation", "Research Grants", "PF", "Other", "Not Applicable"]>, "many">>;
    benefitsOther: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    applicationDeadline: z.ZodEffects<z.ZodOptional<z.ZodDate>, Date | undefined, unknown>;
    status: z.ZodDefault<z.ZodEnum<["Draft", "Published", "Closed", "Filled"]>>;
}, "strip", z.ZodTypeAny, {
    jobType: "Other" | "Consultant" | "Full-time" | "Part-time" | "Contractual" | "Visiting Faculty";
    jobTitle: string;
    vacancies: number;
    status: "Draft" | "Published" | "Closed" | "Filled";
    address?: {
        state?: string | undefined;
        street?: string | undefined;
        city?: string | undefined;
    } | undefined;
    qualificationOther?: string | undefined;
    specialization?: "Other" | "Agad Tantra evam Vidhi Vaidyaka" | "Dravyaguna Vigyan" | "Kaumarabhritya" | "Kayachikitsa" | "Kriya Sharir" | "Panchakarma" | "Prasuti Tantra evam Stree Roga" | "Rachana Sharir" | "Rasashastra evam Bhaishajya Kalpana" | "Roga Nidan evam Vikriti Vigyan" | "Shalakya Tantra" | "Shalya Tantra" | "Samhita & Siddhant" | "Swasthavritta evam Yoga" | undefined;
    specializationOther?: string | undefined;
    jobTypeOther?: string | undefined;
    qualificationRequired?: "Other" | "BAMS" | "MD/MS (Ayurveda)" | "PhD" | "Fellowship" | "Diploma" | undefined;
    experienceRequiredRange?: number | undefined;
    salaryRange?: {
        min?: number | undefined;
        max?: number | undefined;
    } | undefined;
    benefits?: ("Other" | "Not Applicable" | "Accommodation" | "Research Grants" | "PF")[] | undefined;
    benefitsOther?: string | undefined;
    description?: string | undefined;
    applicationDeadline?: Date | undefined;
}, {
    jobType: "Other" | "Consultant" | "Full-time" | "Part-time" | "Contractual" | "Visiting Faculty";
    jobTitle: string;
    address?: {
        state?: string | undefined;
        street?: string | undefined;
        city?: string | undefined;
    } | undefined;
    qualificationOther?: string | undefined;
    specialization?: "Other" | "Agad Tantra evam Vidhi Vaidyaka" | "Dravyaguna Vigyan" | "Kaumarabhritya" | "Kayachikitsa" | "Kriya Sharir" | "Panchakarma" | "Prasuti Tantra evam Stree Roga" | "Rachana Sharir" | "Rasashastra evam Bhaishajya Kalpana" | "Roga Nidan evam Vikriti Vigyan" | "Shalakya Tantra" | "Shalya Tantra" | "Samhita & Siddhant" | "Swasthavritta evam Yoga" | undefined;
    specializationOther?: string | undefined;
    jobTypeOther?: string | undefined;
    vacancies?: number | undefined;
    qualificationRequired?: "Other" | "BAMS" | "MD/MS (Ayurveda)" | "PhD" | "Fellowship" | "Diploma" | undefined;
    experienceRequiredRange?: number | undefined;
    salaryRange?: {
        min?: number | undefined;
        max?: number | undefined;
    } | undefined;
    benefits?: ("Other" | "Not Applicable" | "Accommodation" | "Research Grants" | "PF")[] | undefined;
    benefitsOther?: string | undefined;
    description?: string | undefined;
    applicationDeadline?: unknown;
    status?: "Draft" | "Published" | "Closed" | "Filled" | undefined;
}>;
export declare const signupSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    role: z.ZodOptional<z.ZodEnum<["employee", "employer"]>>;
}, "strip", z.ZodTypeAny, {
    email: string;
    name: string;
    password: string;
    role?: "employee" | "employer" | undefined;
}, {
    email: string;
    name: string;
    password: string;
    role?: "employee" | "employer" | undefined;
}>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
//# sourceMappingURL=validation.d.ts.map