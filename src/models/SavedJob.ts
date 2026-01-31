import { Schema, model } from 'mongoose';
import { ISavedJob } from '../types/models.js';

/**
 * SavedJob model for bookmarked jobs by employees
 */
const SavedJobSchema = new Schema<ISavedJob>({
  employee: {
    type: Schema.Types.ObjectId,
    ref: 'EmployeeProfile',
    required: true,
  },
  
  job: {
    type: Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
  },
  
  savedAt: {
    type: Date,
    default: Date.now,
  },
  
}, {
  timestamps: true,
});

// Prevent duplicate saves
SavedJobSchema.index({ employee: 1, job: 1 }, { unique: true });

// Other indexes
SavedJobSchema.index({ employee: 1, savedAt: -1 });

export const SavedJobModel = model<ISavedJob>('SavedJob', SavedJobSchema);