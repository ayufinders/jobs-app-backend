import { Schema, model } from 'mongoose';
import { IEmployeeProfile } from '../types/models.js';
import { validateEmployeeProfileOtherFields } from '../utils/validateOtherFields.js';


/**
 * EmployeeProfile model for Ayurveda professionals (doctors, teachers, researchers)
 * Contains comprehensive professional and personal information
 */
const FileRefSchema = new Schema(
  {
    url: { type: String, required: true },
    name: { type: String },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const EmployeeProfileSchema = new Schema<IEmployeeProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Personal Information
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    dob: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },
    contactNumber: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    address: {
      pin: {
        type: String,
      },
      city: String,
      state: String,
    },

    profilePicture: String,

    // Professional Information
    qualification: {
      type: String,
      enum: ['BAMS', 'MD/MS (Ayurveda)', 'PhD', 'Fellowship', 'Diploma', 'Other'],
    },
    qualificationOther: String,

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

    registration: {
      number: String,
      council: String,
    },

    currentDesignation: {
      type: String,
      enum: [
        'Consultant',
        'Assistant Professor',
        'Associate Professor',
        'Professor',
        'Research Scholar',
        'Other',
      ],
    },
    currentDesignationOther: String,

    currentEmployer: String,

    // Experience
    experienceClinical: {
      type: String,
      enum: ['0-2', '3-5', '5-10', '10+'],
    },
    experienceTeaching: {
      type: String,
      enum: ['0-2', '3-5', '5-10', '10+'],
    },
    experienceResearch: {
      type: String,
      enum: ['0-2', '3-5', '5-10', '10+'],
    },

    clinicalYearsExact: Number,
    teachingYearsExact: Number,
    researchYearsExact: Number,

    clinicalMonthsExact: Number,
    teachingMonthsExact: Number,
    researchMonthsExact: Number,
    

    researchPublications: {
      hasPublications: Boolean,
      links: [
        {
          title: String,
          link: String,
        },
      ],
    },

    skills: [String],
    languagesKnown: [String],

    // Job Preferences
    preferredWorkArea: [
      {
        type: String,
        enum: ['Teaching', 'Research', 'Clinical Practice', 'Pharma', 'Abroad', 'Other'],
      },
    ],
    preferredWorkAreaOther: String,

    jobType: [
      {
        type: String,
        enum: ['Full-time', 'Part-time', 'Contractual', 'Consultant', 'Visiting Faculty', 'Other'],
      },
    ],
    jobTypeOther: String,

    willingnessToRelocate: Boolean,

    expectedSalary: {
      min: Number,
      max: Number,
    },

    // Attachments
    resume: FileRefSchema,
    certificates: [FileRefSchema],

    // Meta
    visibility: {
      type: String,
      enum: ['Public', 'Private'],
      default: 'Public',
    },
    headline: String,
  },
  {
    timestamps: true,
  }
);

// Custom validation for "Other" fields
EmployeeProfileSchema.pre('save', function (next) {
  const errors = validateEmployeeProfileOtherFields(this);
  if (errors.length > 0) {
    const error = new Error(errors.join('; '));
    error.name = 'ValidationError';
    return next(error);
  }
  next();
});

// Indexes
EmployeeProfileSchema.index({ user: 1 });
EmployeeProfileSchema.index({ specialization: 1 });
EmployeeProfileSchema.index({ 'address.district': 1 });
EmployeeProfileSchema.index({ qualification: 1 });
EmployeeProfileSchema.index({ visibility: 1 });

// Text index for search
EmployeeProfileSchema.index({
  fullName: 'text',
  headline: 'text',
  skills: 'text',
});

export const EmployeeProfileModel = model<IEmployeeProfile>(
  'EmployeeProfile',
  EmployeeProfileSchema
);
