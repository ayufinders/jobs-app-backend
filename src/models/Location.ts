import { Schema, model } from 'mongoose';
import { ILocation } from '../types/models.js';

/**
 * Location model for geographical data (Country -> State -> District)
 * Provides a standardized location reference system
 */
const LocationSchema = new Schema<ILocation>({
  pin: {
    type: String,
    required: true
  },
  country: {
    type: String,
    required: true,
    trim: true,
  },
  state: {
    type: String,
    required: true,
    trim: true,
  },
  district: {
    type: String,
    required: true,
    trim: true,
  },
}, {
  timestamps: true,
});

// Unique compound index to prevent duplicate locations
LocationSchema.index({ country: 1, state: 1, district: 1 }, { unique: true });

// Individual indexes for efficient filtering
LocationSchema.index({ country: 1 });
LocationSchema.index({ state: 1 });
LocationSchema.index({ district: 1 });

export const LocationModel = model<ILocation>('Location', LocationSchema);