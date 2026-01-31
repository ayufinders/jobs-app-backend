import { Schema, model, Document } from "mongoose";

export interface IPlan extends Document {
  name: string;
  description?: string;
  price: number;
  currency: string;
  durationDays: number;
  maxJobs: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PlanSchema = new Schema<IPlan>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      required: true,
      enum: ["INR", "USD"],
      default: "INR",
    },

    durationDays: {
      type: Number,
      required: true,
      min: 1,
    },

    maxJobs: {
      type: Number,
      required: true,
      min: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // auto manages createdAt & updatedAt
    versionKey: "__v",
  }
);

export const PlanModel = model<IPlan>("Plan", PlanSchema);
