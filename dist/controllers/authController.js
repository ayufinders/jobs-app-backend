"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginHandler = exports.signupHandler = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const index_js_1 = require("../models/index.js");
const jwt_js_1 = require("../utils/jwt.js");
const logger_js_1 = require("../config/logger.js");
const signupHandler = async (req, res) => {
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
        const existing = await index_js_1.UserModel.findOne({ email, isDeleted: false });
        if (existing) {
            res.status(409).json({ success: false, message: 'Email already registered' });
            return;
        }
        const user = new index_js_1.UserModel({
            email,
            password,
            name,
            role,
        });
        await user.save();
        if (role === 'employee') {
            const employeeProfile = new index_js_1.EmployeeProfileModel({
                user: user._id,
                fullName: name,
                email,
            });
            const savedProfile = await employeeProfile.save();
            user.employeeProfile = savedProfile._id;
        }
        else {
            const employerProfile = new index_js_1.EmployerProfileModel({
                user: user._id,
                fullName: name,
                email,
            });
            const savedProfile = await employerProfile.save();
            user.employerProfile = savedProfile._id;
            const freePlan = await index_js_1.PlanModel.findOne({
                price: 0,
                isActive: true,
            });
            if (freePlan) {
                const startDate = new Date();
                const endDate = new Date(startDate.getTime() + freePlan.durationDays * 24 * 60 * 60 * 10000);
                const subscription = new index_js_1.SubscriptionModel({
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
        const jwtToken = (0, jwt_js_1.signToken)({
            userId: user._id.toString(),
            role: user.role,
            email: user.email,
        });
        const populatedUser = await index_js_1.UserModel.findById(user._id)
            .populate('employeeProfile')
            .populate('employerProfile')
            .select('-__v -password');
        logger_js_1.logger.info(`New user signed up: ${user._id}`);
        res.status(201).json({
            success: true,
            message: 'Signup successful',
            data: {
                token: jwtToken,
                user: populatedUser,
            },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Signup error:', error);
        res.status(500).json({ success: false, message: 'Signup failed' });
    }
};
exports.signupHandler = signupHandler;
const loginHandler = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({ success: false, message: 'Email and password are required' });
            return;
        }
        const user = await index_js_1.UserModel.findOne({ email, isDeleted: false }).select('+password');
        if (!user) {
            res.status(401).json({ success: false, message: 'User does not exist. Please sign up.' });
            return;
        }
        const isMatch = await bcrypt_1.default.compare(password, user.password);
        if (!isMatch) {
            res.status(401).json({ success: false, message: 'Incorrect email and password' });
            return;
        }
        const jwtToken = (0, jwt_js_1.signToken)({
            userId: user._id.toString(),
            role: user.role,
            email: user.email,
        });
        const populatedUser = await index_js_1.UserModel.findById(user._id)
            .populate('employeeProfile')
            .populate('employerProfile')
            .select('-__v -password');
        logger_js_1.logger.info(`User logged in: ${user._id}`);
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token: jwtToken,
                user: populatedUser,
            },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Login failed' });
    }
};
exports.loginHandler = loginHandler;
//# sourceMappingURL=authController.js.map