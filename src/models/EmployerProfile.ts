import { Schema, model } from 'mongoose';
import { IEmployerProfile } from '../types/models.js';
import { validateEmployerProfileOtherFields } from '../utils/validateOtherFields.js';

/**
 * EmployerProfile model for organizations hiring Ayurveda professionals
 * Represents hospitals, colleges, research institutes, etc.
 */

const EmployerProfileSchema = new Schema<IEmployerProfile>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  
  organizationName: {
    type: String,
    trim: true,
  },
  
  typeOfOrganization: {
    type: String,
    enum: ['Medical college & Hospital', 'Hospital / Clinic', 'Telemedicine / Digital Health Platform', 'Pharmaceutical & Industry', 'Corporate', 'Other'],
  },
  typeOfOrganizationOther: String,
  
  yearOfEstablishment: Number,
  
  recognition: [{
    type: String,
    enum: ['NCISM', 'University', 'Other', 'Not Applicable'],
  }],
  recognitionOther: String,
  universityName: String,
  
  website: String,
  contactPerson: String,
  contactDesignation: String,
  contactNumber: String,
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  
  address: {
    street: String,
    state: String,
    city: String,
    pin: String,
  },
  
  organizationLogo: String,
  numberOfEmployees: Number,
    
  verifiedByAdmin: {
    type: Boolean,
    default: true,
  },
  verifiedAt: Date,
  notesForAdmin: String,
  
}, {
  timestamps: true,
});

// Custom validation for "Other" fields
EmployerProfileSchema.pre('save', function(next) {
  const errors = validateEmployerProfileOtherFields(this);
  if (errors.length > 0) {
    const error = new Error(errors.join('; '));
    error.name = 'ValidationError';
    return next(error);
  }
  next();
});

// Indexes
EmployerProfileSchema.index({ user: 1 });
EmployerProfileSchema.index({ typeOfOrganization: 1 });
EmployerProfileSchema.index({ verifiedByAdmin: 1 });
EmployerProfileSchema.index({ 'address.district': 1 });

// Text index for search
EmployerProfileSchema.index({
  organizationName: 'text',
  contactPerson: 'text'
});

export const EmployerProfileModel = model<IEmployerProfile>('EmployerProfile', EmployerProfileSchema);