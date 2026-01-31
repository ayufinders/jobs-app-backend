import { Schema, model } from 'mongoose';
import { ISubscription } from '../types/models.js';

/**
 * Subscription model for employer subscriptions
 * Tracks job posting quotas and subscription status
 * Critical for enforcing job posting limits
 */
const SubscriptionSchema = new Schema<ISubscription>({
  employer: {
    type: Schema.Types.ObjectId,
    ref: 'EmployerProfile',
    required: true,
  },
  
  plan: {
    type: Schema.Types.ObjectId,
    ref: 'Plan',
  },
  planName: String, // Denormalized for historical tracking
  
  maxJobs: {
    type: Number,
    required: true,
    min: 0,
  },
  
  jobsLeft: {
    type: Number,
    required: true,
    min: 0,
  },
  
  startDate: {
    type: Date,
    default: Date.now,
  },
  
  endDate: {
    type: Date,
    required: true,
  },
  
  status: {
    type: String,
    enum: ['Active', 'Expired', 'Cancelled', 'Pending'],
    default: 'Pending',
  },
  
  autoRenew: {
    type: Boolean,
    default: false,
  },
  
  transactionRef: String,
  notes: String,
  
}, {
  timestamps: true,
});

// Critical index for quota enforcement - finds active subscriptions with remaining jobs
SubscriptionSchema.index({ employer: 1, status: 1, jobsLeft: 1 });

// Index for cleanup and reporting
SubscriptionSchema.index({ endDate: 1, status: 1 });

export const SubscriptionModel = model<ISubscription>('Subscription', SubscriptionSchema);