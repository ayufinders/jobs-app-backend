import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';
import { IUser } from '../types/models.js';

const SALT_ROUNDS = 10; 

const UserSchema = new Schema<IUser>({
  role: {
    type: String,
    enum: ['employee', 'employer'],
    default: 'employee',
    required: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  picture: {
    type: String,
    default: null,
  },
  employeeProfile: {
    type: Schema.Types.ObjectId,
    ref: 'EmployeeProfile',
    default: null,
  },
  employerProfile: {
    type: Schema.Types.ObjectId,
    ref: 'EmployerProfile',
    default: null,
  },
  profileCompleted: {
    type: Boolean,
    default: false,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
  toJSON: {
    transform: function (_doc, ret) {
      delete ret.__v;
      return ret;
    }
  }
});

// ----------------------------
// Password hashing middleware
// ----------------------------
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const hash = await bcrypt.hash(this.password, SALT_ROUNDS);
    this.password = hash;
    return next();
  } catch (err) {
    return next(err as any);
  }
});

UserSchema.methods.comparePassword = async function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

// Indexes
UserSchema.index({ role: 1 });

export const UserModel = model<IUser>('User', UserSchema);
