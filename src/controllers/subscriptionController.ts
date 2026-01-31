import { Request, Response } from 'express';
import { PlanModel, SubscriptionModel, EmployerProfileModel } from '../models/index.js';
import { createSubscriptionNotification } from '../services/notificationService.js';
import { logger } from '../config/logger.js';
import { Types } from 'mongoose';

/**
 * Subscription Controller
 * Handles subscription plans and purchases for employers
 */

/**
 * Get all available plans
 * GET /plans
 */
export const getPlans = async (_req: Request, res: Response): Promise<void> => {
  try {
    const plans = await PlanModel.find({ isActive: true })
      .sort({ price: 1 })
      .select('-__v');
      console.log(plans)
    
    res.json({
      success: true,
      data: { plans },
    });
    
  } catch (error) {
    logger.error('Get plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscription plans',
    });
  }
};

/**
 * Purchase a subscription
 * POST /subscriptions/purchase
 */
export const purchaseSubscription = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== "employer") {
      res.status(403).json({
        success: false,
        message: "Only employers can purchase subscriptions",
      });
      return;
    }

    const { planId, paymentRef } = req.body;

    if (!Types.ObjectId.isValid(planId)) {
      res.status(400).json({
        success: false,
        message: "Invalid plan ID",
      });
      return;
    }

    // Get employer profile
    const employerProfile = await EmployerProfileModel.findOne({ user: req.user._id });
    if (!employerProfile) {
      res.status(400).json({
        success: false,
        message: "Employer profile not found. Please complete your profile first.",
      });
      return;
    }

    // Get plan details
    const plan = await PlanModel.findById(planId);
    if (!plan || !plan.isActive) {
      res.status(404).json({
        success: false,
        message: "Plan not found or not available",
      });
      return;
    }

    // Check active subscription
    const activeSub = await SubscriptionModel.findOne({
      employer: employerProfile._id,
      status: "Active",
    });

    if (activeSub) {
      if (activeSub.jobsLeft && activeSub.jobsLeft > 0) {
        res.status(400).json({
          success: false,
          message: `You still have ${activeSub.jobsLeft} job posting(s) left on your current ${activeSub.planName} plan.`,
        });
      }

      if (activeSub.maxJobs === null) {
        res.status(400).json({
          success: false,
          message: `Your current ${activeSub.planName} plan has unlimited postings. You cannot buy another plan.`,
        });
      }

      // Mark old subscription expired
      activeSub.status = 'Expired';
      await activeSub.save();
    }

    // Calculate validity
    const startDate = new Date();
    const endDate =
      plan.durationDays && plan.durationDays > 0
        ? new Date(startDate.getTime() + plan.durationDays * 24 * 60 * 60 * 1000)
        : null;

    // Free plan
    if (plan.price === 0) {
      const subscription = new SubscriptionModel({
        employer: employerProfile._id,
        plan: plan._id,
        planName: plan.name,
        maxJobs: plan.maxJobs,
        jobsLeft: plan.maxJobs,
        startDate,
        endDate,
        status: "Active",
        transactionRef: "",
      });

      await subscription.save();

      await createSubscriptionNotification(
        req.user._id,
        "Free Plan Activated",
        plan.maxJobs
          ? `You are now on the free ${plan.name} plan. You can post up to ${plan.maxJobs} jobs.`
          : `You are now on the free ${plan.name} plan with unlimited job postings.`,
        subscription._id
      );

      const populatedSubscription = await SubscriptionModel.findById(subscription._id)
        .populate("plan")
        .populate("employer", "organizationName");

      res.status(201).json({
        success: true,
        message: "Free plan activated successfully",
        data: { subscription: populatedSubscription },
      });
      return;
    }

    // Paid plan
    if (!paymentRef) {
      res.status(400).json({
        success: false,
        message: "Payment reference is required for paid plans",
      });
      return;
    }

    const subscription = new SubscriptionModel({
      employer: employerProfile._id,
      plan: plan._id,
      planName: plan.name,
      maxJobs: plan.maxJobs,
      jobsLeft: plan.maxJobs,
      startDate,
      endDate,
      status: "Active",
      transactionRef: paymentRef,
    });

    await subscription.save();

    await createSubscriptionNotification(
      req.user._id,
      "Subscription Activated",
      plan.maxJobs
        ? `Your ${plan.name} subscription is now active. You can post up to ${plan.maxJobs} jobs.`
        : `Your ${plan.name} subscription is now active with unlimited job postings.`,
      subscription._id
    );

    const populatedSubscription = await SubscriptionModel.findById(subscription._id)
      .populate("plan")
      .populate("employer", "organizationName");

    res.status(201).json({
      success: true,
      message: "Subscription purchased successfully",
      data: { subscription: populatedSubscription },
    });
    
  } catch (error) {
    logger.error("Purchase subscription error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to purchase subscription",
    });
  }
};


/**
 * Get employer's subscriptions
 * GET /subscriptions
 */
export const getEmployerSubscriptions = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employer') {
      res.status(403).json({
        success: false,
        message: 'Only employers can view their subscriptions',
      });
      return;
    }
    
    const { page = '1', limit = '20', status } = req.query as Record<string, string>;
    
    // Get employer profile
    const employerProfile = await EmployerProfileModel.findOne({ user: req.user._id });
    if (!employerProfile) {
      res.status(400).json({
        success: false,
        message: 'Employer profile not found',
      });
      return;
    }
    
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;
    
    // Build filter
    const filter: any = { employer: employerProfile._id };
    if (status) {
      filter.status = status;
    }
    
    const [subscriptions, total] = await Promise.all([
      SubscriptionModel.find(filter)
        .populate('plan')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      SubscriptionModel.countDocuments(filter),
    ]);
    
    res.json({
      success: true,
      data: {
        subscriptions,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
          hasMore: skip + subscriptions.length < total,
        },
      },
    });
    
  } catch (error) {
    logger.error('Get employer subscriptions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscriptions',
    });
  }
};

/**
 * Get current active subscription for employer
 * GET /subscriptions/current
 */
export const getCurrentSubscription = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employer') {
      res.status(403).json({
        success: false,
        message: 'Only employers can view their subscription',
      });
      return;
    }
    
    // Get employer profile
    const employerProfile = await EmployerProfileModel.findOne({ user: req.user._id });
    if (!employerProfile) {
      res.status(400).json({
        success: false,
        message: 'Employer profile not found',
      });
      return;
    }
    
    // Find active subscription
    const subscription = await SubscriptionModel.findOne({
      employer: employerProfile._id,
      status: 'Active',
      endDate: { $gt: new Date() },
    })
      .populate('plan')
      .sort({ endDate: -1 }); // Get the latest one
    
    if (!subscription) {
      res.status(404).json({
        success: false,
        message: 'No active subscription found',
      });
      return;
    }
    
    res.json({
      success: true,
      data: { subscription },
    });
    
  } catch (error) {
    logger.error('Get current subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch current subscription',
    });
  }
};