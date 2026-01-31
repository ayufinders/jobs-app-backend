import { Types, HydratedDocument } from "mongoose";

/**
 * Convenience ObjectId type (accepts string for IDs too).
 * When using with Mongoose models prefer `HydratedDocument<IWhatever>`.
 */
export type ObjectId = Types.ObjectId | string;

/* ---------------------------
   Enums / string unions
   --------------------------- */
export type Role = "employee" | "employer" | "admin";
export type Gender = "Male" | "Female" | "Other";

export type ExperienceRange = "0-2" | "3-5" | "5-10" | "10+";

export type Designation = "Consultant" | "Assistant Professor" | "Associate Professor" | "Professor" | "Research Scholar" | "Other";

export type Qualification =
  | "BAMS"
  | "MD/MS (Ayurveda)"
  | "PhD"
  | "Fellowship"
  | "Diploma"
  | "Other";

export type Specialization =
  | 'Agad Tantra evam Vidhi Vaidyaka'
  | 'Dravyaguna Vigyan'
  | 'Kaumarabhritya'
  | 'Kayachikitsa'
  | 'Kriya Sharir'
  | 'Panchakarma'
  | 'Prasuti Tantra evam Stree Roga'
  | 'Rachana Sharir'
  | 'Rasashastra evam Bhaishajya Kalpana'
  | 'Roga Nidan evam Vikriti Vigyan'
  | 'Shalakya Tantra'
  | 'Shalya Tantra'
  | 'Samhita & Siddhant'
  | 'Swasthavritta evam Yoga'
  | 'Other';

export type JobType =
  | "Full-time"
  | "Part-time"
  | "Contractual"
  | "Consultant"
  | "Visiting Faculty"
  | "Other";

export type WorkArea =
  | "Teaching"
  | "Research"
  | "Clinical Practice"
  | "Pharma"
  | "Abroad"
  | "Other"

export type OrgType =
  | "Medical college & Hospital"
  | "Hospital / Clinic"
  | "Telemedicine / Digital Health Platform"
  | "Pharmaceutical & Industry"
  | "Corporate"
  | "Other";

export type Recognition = "NCISM" | "University" | "Other" | "Not Applicable";

export type Benefit = "Accommodation" | "Research Grants" | "PF" | "Other" | "Not Applicable";

export type NotificationType =
  | "JobApplication"
  | "JobStatus"
  | "ProfileUpdate"
  | "Subscription"
  | "System"
  | "Other";

/* ---------------------------
   Common helper types
   --------------------------- */
export interface IFileRef {
  url: string;
  name?: string;
  uploadedAt?: Date;
}

/* ---------------------------
   Models / Interfaces
   --------------------------- */

/** 1) User (OTP auth) */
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

  // convenience refs
  employeeProfile?: ObjectId | null;
  employerProfile?: ObjectId | null;

  profileCompleted?: boolean;
  isDeleted?: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}
export type IUserDoc = HydratedDocument<IUser>;

/** 2) Otp */
export interface IOtp {
  _id?: ObjectId;
  phone: string;
  otpHash: string; // hash in production
  expiresAt: Date;
  consumed?: boolean;
  attempts?: number;
  deviceInfo?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
export type IOtpDoc = HydratedDocument<IOtp>;

/** 3) Location (country -> state -> district) */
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

/** 4) EmployeeProfile (Doctor / Teacher / Researcher)
 *  Note: preferred location refs were removed per your request.
 *  Only address.district is a Location ref
 */
export interface IEmployeeProfile {
  _id?: ObjectId;
  user: ObjectId;

  // Personal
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

  // Professional
  qualification: Qualification;
  qualificationOther?: string; // required when qualification === "Other"

  specialization: Specialization;
  specializationOther?: string; // required when specialization === "Other"

  registration?: {
    number?: string;
    council?: string;
  };

  currentDesignation?: Designation
  currentDesignationOther?: string;

  currentEmployer?: string;

  // experience ranges
  experienceClinical?: ExperienceRange;
  experienceTeaching?: ExperienceRange;
  experienceResearch?: ExperienceRange;

  // optional precise years
  clinicalYearsExact?: number;
  teachingYearsExact?: number;
  researchYearsExact?: number;

  clinicalMonthsExact?: number,
  teachingMonthsExact?: number,
  researchMonthsExact?: number,

  researchPublications?: {
    hasPublications?: boolean;
    links?: [{
      title: string;
      link: string
    }]; 
  };

  skills?: string[];
  languagesKnown?: string[];

  // Job preferences (without location refs)
  preferredWorkArea?: WorkArea[];
  preferredWorkAreaOther?: string;

  jobType?: JobType[];
  jobTypeOther?: string;

  willingnessToRelocate?: boolean;

  expectedSalary?: {
    min?: number;
    max?: number;
  };

  // Attachments
  resume?: IFileRef;
  certificates?: IFileRef[];

  // Meta
  visibility?: "Public" | "Private";
  headline?: string;

  createdAt?: Date;
  updatedAt?: Date;
}
export type IEmployeeProfileDoc = HydratedDocument<IEmployeeProfile>;

/** 5) EmployerProfile */
export interface IEmployerProfile {
  _id?: ObjectId;
  user: ObjectId;

  organizationName: string;
  typeOfOrganization: OrgType;
  typeOfOrganizationOther?: string;

  yearOfEstablishment?: number;

  recognition?: Recognition[]; // array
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

/** 6) Job (Job Posting) */
export interface IJob {
  _id?: ObjectId;

  employer: ObjectId; // EmployerProfile ref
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
  postedByUser?: ObjectId; // convenience: who posted

  createdAt?: Date;
  updatedAt?: Date;
}
export type IJobDoc = HydratedDocument<IJob>;

/** 7) Application */
export interface IApplicationStatusHistoryEntry {
  status: "Applied" | "Shortlisted" | "Interview" | "Hired" | "Rejected" | string;
  changedBy?: ObjectId; // User who changed the status
  note?: string;
  changedAt?: Date;
}

export interface IApplication {
  _id?: ObjectId;
  jobId: ObjectId; // Job ref
  employeeId: ObjectId; // EmployeeProfile ref

  // resume saved with application (if you want to keep a link snapshot)
  resumeAtApplication?: IFileRef;

  status?: "Applied" | "Shortlisted" | "Interview" | "Hired" | "Rejected";
  statusHistory?: IApplicationStatusHistoryEntry[];

  appliedAt?: Date;
  notesForEmployer?: string;

  createdAt?: Date;
  updatedAt?: Date;
}
export type IApplicationDoc = HydratedDocument<IApplication>;

/** 8) SavedJob (bookmark) */
export interface ISavedJob {
  _id?: ObjectId;
  employee: ObjectId; // EmployeeProfile ref
  job: ObjectId; // Job ref
  savedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
export type ISavedJobDoc = HydratedDocument<ISavedJob>;

/** 9) Notification (in-app) */
export interface INotification {
  _id?: ObjectId;
  user: ObjectId; // recipient (User)
  title: string;
  message: string;
  type: NotificationType;
  typeOther?: string;
  link?: string; // deep link path
  payload?: Record<string, any> | null; // e.g. { jobId, applicationId }
  read?: boolean;
  readAt?: Date;
  pushSent?: boolean;
  pushDeliveredAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
export type INotificationDoc = HydratedDocument<INotification>;

/** 10) Plan */
export interface IPlan {
  _id?: ObjectId;
  name: string;
  description?: string;
  price: number;
  currency?: string; // default "INR"
  durationDays: number;
  maxJobs: number;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
export type IPlanDoc = HydratedDocument<IPlan>;

/** 11) Subscription */
export interface ISubscription {
  _id?: ObjectId;
  employer: ObjectId; // EmployerProfile ref
  plan?: ObjectId; // Plan ref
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