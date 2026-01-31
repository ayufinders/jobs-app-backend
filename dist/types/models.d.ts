import { Types, HydratedDocument } from "mongoose";
export type ObjectId = Types.ObjectId | string;
export type Role = "employee" | "employer" | "admin";
export type Gender = "Male" | "Female" | "Other";
export type ExperienceRange = "0-2" | "3-5" | "5-10" | "10+";
export type Designation = "Consultant" | "Assistant Professor" | "Associate Professor" | "Professor" | "Research Scholar" | "Other";
export type Qualification = "BAMS" | "MD/MS (Ayurveda)" | "PhD" | "Fellowship" | "Diploma" | "Other";
export type Specialization = 'Agad Tantra evam Vidhi Vaidyaka' | 'Dravyaguna Vigyan' | 'Kaumarabhritya' | 'Kayachikitsa' | 'Kriya Sharir' | 'Panchakarma' | 'Prasuti Tantra evam Stree Roga' | 'Rachana Sharir' | 'Rasashastra evam Bhaishajya Kalpana' | 'Roga Nidan evam Vikriti Vigyan' | 'Shalakya Tantra' | 'Shalya Tantra' | 'Samhita & Siddhant' | 'Swasthavritta evam Yoga' | 'Other';
export type JobType = "Full-time" | "Part-time" | "Contractual" | "Consultant" | "Visiting Faculty" | "Other";
export type WorkArea = "Teaching" | "Research" | "Clinical Practice" | "Pharma" | "Abroad" | "Other";
export type OrgType = "Medical college & Hospital" | "Hospital / Clinic" | "Telemedicine / Digital Health Platform" | "Pharmaceutical & Industry" | "Corporate" | "Other";
export type Recognition = "NCISM" | "University" | "Other" | "Not Applicable";
export type Benefit = "Accommodation" | "Research Grants" | "PF" | "Other" | "Not Applicable";
export type NotificationType = "JobApplication" | "JobStatus" | "ProfileUpdate" | "Subscription" | "System" | "Other";
export interface IFileRef {
    url: string;
    name?: string;
    uploadedAt?: Date;
}
export interface IUser {
    _id?: ObjectId;
    __v?: string;
    role: Role;
    phone: string;
    name: string;
    email: string | null;
    password: string;
    isVerified?: boolean;
    googleId: string;
    picture?: string;
    employeeProfile?: ObjectId | null;
    employerProfile?: ObjectId | null;
    profileCompleted?: boolean;
    isDeleted?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
export type IUserDoc = HydratedDocument<IUser>;
export interface IOtp {
    _id?: ObjectId;
    phone: string;
    otpHash: string;
    expiresAt: Date;
    consumed?: boolean;
    attempts?: number;
    deviceInfo?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
export type IOtpDoc = HydratedDocument<IOtp>;
export interface ILocation {
    _id?: ObjectId;
    pin: string;
    country: string;
    state: string;
    district: string;
    createdAt?: Date;
    updatedAt?: Date;
}
export type ILocationDoc = HydratedDocument<ILocation>;
export interface IEmployeeProfile {
    _id?: ObjectId;
    user: ObjectId;
    fullName: string;
    dob?: Date;
    gender?: Gender;
    contactNumber?: string;
    email?: string | null;
    address?: {
        street?: string;
        state?: string;
        city?: string;
        pin?: string;
    };
    profilePicture?: string;
    qualification: Qualification;
    qualificationOther?: string;
    specialization: Specialization;
    specializationOther?: string;
    registration?: {
        number?: string;
        council?: string;
    };
    currentDesignation?: Designation;
    currentDesignationOther?: string;
    currentEmployer?: string;
    experienceClinical?: ExperienceRange;
    experienceTeaching?: ExperienceRange;
    experienceResearch?: ExperienceRange;
    clinicalYearsExact?: number;
    teachingYearsExact?: number;
    researchYearsExact?: number;
    clinicalMonthsExact?: number;
    teachingMonthsExact?: number;
    researchMonthsExact?: number;
    researchPublications?: {
        hasPublications?: boolean;
        links?: [
            {
                title: string;
                link: string;
            }
        ];
    };
    skills?: string[];
    languagesKnown?: string[];
    preferredWorkArea?: WorkArea[];
    preferredWorkAreaOther?: string;
    jobType?: JobType[];
    jobTypeOther?: string;
    willingnessToRelocate?: boolean;
    expectedSalary?: {
        min?: number;
        max?: number;
    };
    resume?: IFileRef;
    certificates?: IFileRef[];
    visibility?: "Public" | "Private";
    headline?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
export type IEmployeeProfileDoc = HydratedDocument<IEmployeeProfile>;
export interface IEmployerProfile {
    _id?: ObjectId;
    user: ObjectId;
    organizationName: string;
    typeOfOrganization: OrgType;
    typeOfOrganizationOther?: string;
    yearOfEstablishment?: number;
    recognition?: Recognition[];
    recognitionOther?: string;
    universityName?: string;
    website?: string;
    contactPerson?: string;
    contactDesignation?: string;
    contactNumber?: string;
    email?: string;
    address?: {
        street?: string;
        state?: string;
        city?: string;
        pin?: string;
    };
    organizationLogo?: string;
    numberOfEmployees?: number;
    documents?: IFileRef[];
    verifiedByAdmin?: boolean;
    verifiedAt?: Date;
    notesForAdmin?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
export type IEmployerProfileDoc = HydratedDocument<IEmployerProfile>;
export interface IJob {
    _id?: ObjectId;
    employer: ObjectId;
    jobTitle: string;
    specialization?: Specialization;
    specializationOther?: string;
    vacancies?: number;
    qualificationRequired?: Qualification[];
    qualificationOther?: string;
    experienceRequiredRange?: Number;
    jobType: JobType;
    jobTypeOther?: string;
    address: {
        state: string;
        city: string;
        address: string;
    };
    salaryRange?: {
        min?: number;
        max?: number;
    };
    benefits?: Benefit[];
    benefitsOther?: string;
    description?: string;
    applicationDeadline?: Date;
    isRemote?: boolean;
    status?: "Draft" | "Published" | "Closed" | "Filled";
    publishedAt?: Date;
    closedAt?: Date;
    applicantsCount?: number;
    postedByUser?: ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}
export type IJobDoc = HydratedDocument<IJob>;
export interface IApplicationStatusHistoryEntry {
    status: "Applied" | "Shortlisted" | "Interview" | "Hired" | "Rejected" | string;
    changedBy?: ObjectId;
    note?: string;
    changedAt?: Date;
}
export interface IApplication {
    _id?: ObjectId;
    jobId: ObjectId;
    employeeId: ObjectId;
    resumeAtApplication?: IFileRef;
    status?: "Applied" | "Shortlisted" | "Interview" | "Hired" | "Rejected";
    statusHistory?: IApplicationStatusHistoryEntry[];
    appliedAt?: Date;
    notesForEmployer?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
export type IApplicationDoc = HydratedDocument<IApplication>;
export interface ISavedJob {
    _id?: ObjectId;
    employee: ObjectId;
    job: ObjectId;
    savedAt?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}
export type ISavedJobDoc = HydratedDocument<ISavedJob>;
export interface INotification {
    _id?: ObjectId;
    user: ObjectId;
    title: string;
    message: string;
    type: NotificationType;
    typeOther?: string;
    link?: string;
    payload?: Record<string, any> | null;
    read?: boolean;
    readAt?: Date;
    pushSent?: boolean;
    pushDeliveredAt?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}
export type INotificationDoc = HydratedDocument<INotification>;
export interface IPlan {
    _id?: ObjectId;
    name: string;
    description?: string;
    price: number;
    currency?: string;
    durationDays: number;
    maxJobs: number;
    isActive?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
export type IPlanDoc = HydratedDocument<IPlan>;
export interface ISubscription {
    _id?: ObjectId;
    employer: ObjectId;
    plan?: ObjectId;
    planName?: string;
    maxJobs: number;
    jobsLeft: number;
    startDate?: Date;
    endDate?: Date;
    status?: "Active" | "Expired" | "Cancelled" | "Pending";
    autoRenew?: boolean;
    transactionRef?: string;
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
export type ISubscriptionDoc = HydratedDocument<ISubscription>;
//# sourceMappingURL=models.d.ts.map