import { Schema, model } from 'mongoose';
import { IApplication } from '../types/models.js';

/**
 * Application model for job applications by employees
 * Tracks application status and history
 */


const ApplicationSchema = new Schema<IApplication>({
  jobId: {
    type: Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
  },
  
  employeeId: {
    type: Schema.Types.ObjectId,
    ref: 'EmployeeProfile',
    required: true,
  },
    
  status: {
    type: String,
    enum: ['Applied', 'Shortlisted', 'Interview', 'Hired', 'Rejected'],
    default: 'Applied',
  },
    
  appliedAt: {
    type: Date,
    default: Date.now,
  },
  
  notesForEmployer: String,
  
}, {
  timestamps: true,
});

// Prevent duplicate applications
ApplicationSchema.index({ jobId: 1, employeeId: 1 }, { unique: true });

// Other useful indexes
ApplicationSchema.index({ jobId: 1, status: 1 });
ApplicationSchema.index({ employeeId: 1 });
ApplicationSchema.index({ appliedAt: -1 });

// Add status history entry when status changes
ApplicationSchema.pre('save', function(next) {
  if (this.isModified('status') && !this.isNew) {
    this.statusHistory = this.statusHistory || [];
    this.statusHistory.push({
      status: this.status!,
      changedAt: new Date(),
    });
  } else if (this.isNew) {
    this.statusHistory = [{
      status: 'Applied',
      changedAt: new Date(),
    }];
  }
  next();
});

export const ApplicationModel = model<IApplication>('Application', ApplicationSchema);