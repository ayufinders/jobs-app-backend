import { Schema, model } from 'mongoose';
import { IJob } from '../types/models.js';
import { validateJobOtherFields } from '../utils/validateOtherFields.js';

/**
 * Job model for job postings by employers
 * Contains detailed job requirements and specifications
 */


const JobSchema = new Schema<IJob>({
  employer: {
    type: Schema.Types.ObjectId,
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
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  
}, {
  timestamps: true,
});

// Custom validation for "Other" fields
JobSchema.pre('save', function(next) {
  const errors = validateJobOtherFields(this);
  if (errors.length > 0) {
    const error = new Error(errors.join('; '));
    error.name = 'ValidationError';
    return next(error);
  }
  
  // Set publishedAt when status changes to Published
  if (this.isModified('status') && this.status === 'Published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  
  next();
});

// Indexes
JobSchema.index({ employer: 1 });
JobSchema.index({ status: 1 });
JobSchema.index({ location: 1 });
JobSchema.index({ specialization: 1 });
JobSchema.index({ jobType: 1 });
JobSchema.index({ publishedAt: -1 });
JobSchema.index({ applicationDeadline: 1 });

// Text index for search
JobSchema.index({
  jobTitle: 'text',
  description: 'text',
  responsibilities: 'text',
  department: 'text'
});

export const JobModel = model<IJob>('Job', JobSchema);