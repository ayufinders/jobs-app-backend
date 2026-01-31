import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import {
  UserModel,
  EmployeeProfileModel,
  EmployerProfileModel,
  SubscriptionModel,
  PlanModel,
} from '../models/index.js';
import { signToken } from '../utils/jwt.js';
import { logger } from '../config/logger.js';

/**
 * POST /auth/signup
 * Body: { email, password, name, role }
 */
export const signupHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, role = 'employee' } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ success: false, message: 'Email, password and name are required' });
      return;
    }

    if (!['employee', 'employer'].includes(role)) {
      res.status(400).json({ success: false, message: 'Invalid role' });
      return;
    }

    // Check if email already exists
    const existing = await UserModel.findOne({ email, isDeleted: false });
    if (existing) {
      res.status(409).json({ success: false, message: 'Email already registered' });
      return;
    }

    // Create user
    const user = new UserModel({
      email,
      password, // will be hashed by pre("save") middleware
      name,
      role,
    });

    await user.save();

    // Create profile stub
    if (role === 'employee') {
      const employeeProfile = new EmployeeProfileModel({
        user: user._id,
        fullName: name,
        email,
      });
      const savedProfile = await employeeProfile.save();
      user.employeeProfile = savedProfile._id;
    } else {
      const employerProfile = new EmployerProfileModel({
        user: user._id,
        fullName: name,
        email,
      });

      const savedProfile = await employerProfile.save();
      user.employerProfile = savedProfile._id;

      const freePlan = await PlanModel.findOne({
        price: 0,
        isActive: true,
      });

      if (freePlan) {
        const startDate = new Date();
        const endDate = new Date(
          startDate.getTime() + freePlan.durationDays * 24 * 60 * 60 * 10000
        );

        const subscription = new SubscriptionModel({
          employer: savedProfile._id,
          plan: freePlan._id,
          planName: freePlan.name,
          maxJobs: freePlan.maxJobs,
          jobsLeft: freePlan.maxJobs,
          startDate,
          endDate,
          status: 'Active',
          transactionRef: 'FREE_SIGNUP',
          notes: 'Auto-assigned free plan on employer signup',
        });

        await subscription.save();
      }
    }

    await user.save();

    // Sign token
    const jwtToken = signToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email as string,
    });

    const populatedUser = await UserModel.findById(user._id)
      .populate('employeeProfile')
      .populate('employerProfile')
      .select('-__v -password');

    logger.info(`New user signed up: ${user._id}`);

    res.status(201).json({
      success: true,
      message: 'Signup successful',
      data: {
        token: jwtToken,
        user: populatedUser,
      },
    });
  } catch (error) {
    logger.error('Signup error:', error);
    res.status(500).json({ success: false, message: 'Signup failed' });
  }
};

/**
 * POST /auth/login
 * Body: { email, password }
 */
export const loginHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }

    const user = await UserModel.findOne({ email, isDeleted: false }).select('+password');
    if (!user) {
      res.status(401).json({ success: false, message: 'User does not exist. Please sign up.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Incorrect email and password' });
      return;
    }

    // Sign token
    const jwtToken = signToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email as string,
    });

    const populatedUser = await UserModel.findById(user._id)
      .populate('employeeProfile')
      .populate('employerProfile')
      .select('-__v -password');

    logger.info(`User logged in: ${user._id}`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token: jwtToken,
        user: populatedUser,
      },
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
};
