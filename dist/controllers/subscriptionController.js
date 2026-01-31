"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrentSubscription = exports.getEmployerSubscriptions = exports.purchaseSubscription = exports.getPlans = void 0;
const index_js_1 = require("../models/index.js");
const notificationService_js_1 = require("../services/notificationService.js");
const logger_js_1 = require("../config/logger.js");
const mongoose_1 = require("mongoose");
const getPlans = async (_req, res) => {
    try {
        const plans = await index_js_1.PlanModel.find({ isActive: true })
            .sort({ price: 1 })
            .select('-__v');
        console.log(plans);
        res.json({
            success: true,
            data: { plans },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Get plans error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch subscription plans',
        });
    }
};
exports.getPlans = getPlans;
const purchaseSubscription = async (req, res) => {
    try {
        if (!req.user || req.user.role !== "employer") {
            res.status(403).json({
                success: false,
                message: "Only employers can purchase subscriptions",
            });
            return;
        }
        const { planId, paymentRef } = req.body;
        if (!mongoose_1.Types.ObjectId.isValid(planId)) {
            res.status(400).json({
                success: false,
                message: "Invalid plan ID",
            });
            return;
        }
        const employerProfile = await index_js_1.EmployerProfileModel.findOne({ user: req.user._id });
        if (!employerProfile) {
            res.status(400).json({
                success: false,
                message: "Employer profile not found. Please complete your profile first.",
            });
            return;
        }
        const plan = await index_js_1.PlanModel.findById(planId);
        if (!plan || !plan.isActive) {
            res.status(404).json({
                success: false,
                message: "Plan not found or not available",
            });
            return;
        }
        const activeSub = await index_js_1.SubscriptionModel.findOne({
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
            activeSub.status = 'Expired';
            await activeSub.save();
        }
        const startDate = new Date();
        const endDate = plan.durationDays && plan.durationDays > 0
            ? new Date(startDate.getTime() + plan.durationDays * 24 * 60 * 60 * 1000)
            : null;
        if (plan.price === 0) {
            const subscription = new index_js_1.SubscriptionModel({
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
            await (0, notificationService_js_1.createSubscriptionNotification)(req.user._id, "Free Plan Activated", plan.maxJobs
                ? `You are now on the free ${plan.name} plan. You can post up to ${plan.maxJobs} jobs.`
                : `You are now on the free ${plan.name} plan with unlimited job postings.`, subscription._id);
            const populatedSubscription = await index_js_1.SubscriptionModel.findById(subscription._id)
                .populate("plan")
                .populate("employer", "organizationName");
            res.status(201).json({
                success: true,
                message: "Free plan activated successfully",
                data: { subscription: populatedSubscription },
            });
            return;
        }
        if (!paymentRef) {
            res.status(400).json({
                success: false,
                message: "Payment reference is required for paid plans",
            });
            return;
        }
        const subscription = new index_js_1.SubscriptionModel({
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
        await (0, notificationService_js_1.createSubscriptionNotification)(req.user._id, "Subscription Activated", plan.maxJobs
            ? `Your ${plan.name} subscription is now active. You can post up to ${plan.maxJobs} jobs.`
            : `Your ${plan.name} subscription is now active with unlimited job postings.`, subscription._id);
        const populatedSubscription = await index_js_1.SubscriptionModel.findById(subscription._id)
            .populate("plan")
            .populate("employer", "organizationName");
        res.status(201).json({
            success: true,
            message: "Subscription purchased successfully",
            data: { subscription: populatedSubscription },
        });
    }
    catch (error) {
        logger_js_1.logger.error("Purchase subscription error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to purchase subscription",
        });
    }
};
exports.purchaseSubscription = purchaseSubscription;
const getEmployerSubscriptions = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'employer') {
            res.status(403).json({
                success: false,
                message: 'Only employers can view their subscriptions',
            });
            return;
        }
        const { page = '1', limit = '20', status } = req.query;
        const employerProfile = await index_js_1.EmployerProfileModel.findOne({ user: req.user._id });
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
        const filter = { employer: employerProfile._id };
        if (status) {
            filter.status = status;
        }
        const [subscriptions, total] = await Promise.all([
            index_js_1.SubscriptionModel.find(filter)
                .populate('plan')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            index_js_1.SubscriptionModel.countDocuments(filter),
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
    }
    catch (error) {
        logger_js_1.logger.error('Get employer subscriptions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch subscriptions',
        });
    }
};
exports.getEmployerSubscriptions = getEmployerSubscriptions;
const getCurrentSubscription = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'employer') {
            res.status(403).json({
                success: false,
                message: 'Only employers can view their subscription',
            });
            return;
        }
        const employerProfile = await index_js_1.EmployerProfileModel.findOne({ user: req.user._id });
        if (!employerProfile) {
            res.status(400).json({
                success: false,
                message: 'Employer profile not found',
            });
            return;
        }
        const subscription = await index_js_1.SubscriptionModel.findOne({
            employer: employerProfile._id,
            status: 'Active',
            endDate: { $gt: new Date() },
        })
            .populate('plan')
            .sort({ endDate: -1 });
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
    }
    catch (error) {
        logger_js_1.logger.error('Get current subscription error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch current subscription',
        });
    }
};
exports.getCurrentSubscription = getCurrentSubscription;
//# sourceMappingURL=subscriptionController.js.map