"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listEmployeeProfiles = exports.updateEmployeeProfile = exports.createEmployeeProfile = exports.getEmployeeProfile = void 0;
const index_js_1 = require("../models/index.js");
const validateOtherFields_js_1 = require("../utils/validateOtherFields.js");
const logger_js_1 = require("../config/logger.js");
const mongoose_1 = require("mongoose");
const getEmployeeProfile = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                success: false,
                message: 'Invalid employee ID',
            });
            return;
        }
        const profile = await index_js_1.EmployeeProfileModel.findById(id)
            .populate('user', 'phone email role')
            .populate('address')
            .select('-__v');
        if (!profile) {
            res.status(404).json({
                success: false,
                message: 'Employee profile not found',
            });
            return;
        }
        res.json({
            success: true,
            data: { employee: profile },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Get employee profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch employee profile',
        });
    }
};
exports.getEmployeeProfile = getEmployeeProfile;
const createEmployeeProfile = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'employee') {
            res.status(403).json({
                success: false,
                message: 'Only employees can create employee profiles',
            });
            return;
        }
        let profile = await index_js_1.EmployeeProfileModel.findOne({ user: req.user._id });
        if (profile) {
            res.status(400).json({
                success: false,
                message: 'Employee profile already exists. Use PATCH to update.',
            });
            return;
        }
        const validationErrors = (0, validateOtherFields_js_1.validateEmployeeProfileOtherFields)(req.body);
        if (validationErrors.length > 0) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors,
            });
            return;
        }
        if (req.body.address?.district) {
            const districtExists = await index_js_1.LocationModel.findById(req.body.address.district);
            if (!districtExists) {
                res.status(400).json({
                    success: false,
                    message: 'Invalid district reference',
                });
                return;
            }
        }
        profile = new index_js_1.EmployeeProfileModel({
            ...req.body,
            user: req.user._id,
        });
        await profile.save();
        await index_js_1.UserModel.findByIdAndUpdate(req.user._id, {
            employeeProfile: profile._id,
            profileCompleted: true,
        });
        const populatedProfile = await index_js_1.EmployeeProfileModel.findById(profile._id)
            .populate('user', 'phone email role')
            .populate('address.district');
        logger_js_1.logger.info(`Employee profile created: ${profile._id}`);
        res.status(201).json({
            success: true,
            message: 'Employee profile created successfully',
            data: { employee: populatedProfile },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Create employee profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create employee profile',
        });
    }
};
exports.createEmployeeProfile = createEmployeeProfile;
const updateEmployeeProfile = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                success: false,
                message: 'Invalid employee ID',
            });
            return;
        }
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'User not authenticated',
            });
            return;
        }
        const profile = await index_js_1.EmployeeProfileModel.findById(id);
        if (!profile) {
            res.status(404).json({
                success: false,
                message: 'Employee profile not found',
            });
            return;
        }
        if (profile.user.toString() !== req.user._id.toString()) {
            res.status(403).json({
                success: false,
                message: 'You can only update your own profile',
            });
            return;
        }
        const updatedProfile = await index_js_1.EmployeeProfileModel.findByIdAndUpdate(id, { $set: req.body }, { new: true, runValidators: true });
        logger_js_1.logger.info(`Employee profile updated: ${id}`);
        res.json({
            success: true,
            message: 'Employee profile updated successfully',
            data: { employee: updatedProfile },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Update employee profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update employee profile',
        });
    }
};
exports.updateEmployeeProfile = updateEmployeeProfile;
const listEmployeeProfiles = async (req, res) => {
    try {
        if (!req.user || !["employer", "admin"].includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: "Access denied. Only employers and admins can view employee list.",
            });
            return;
        }
        const { specialization, experienceRange, search, visibility = "Public", } = req.query;
        const filter = { visibility };
        if (specialization) {
            filter.specialization = specialization;
        }
        if (experienceRange) {
            const range = EXPERIENCE_RANGE_MAP[experienceRange];
            if (range) {
                const condition = {
                    $gte: range.min,
                    ...(range.max !== undefined && { $lte: range.max }),
                };
                filter.$or = [
                    { clinicalYearsExact: condition },
                    { teachingYearsExact: condition },
                    { researchYearsExact: condition },
                ];
            }
        }
        let query = index_js_1.EmployeeProfileModel.find(filter);
        if (search) {
            query = index_js_1.EmployeeProfileModel.find({
                ...filter,
                $text: { $search: search },
            });
        }
        const [employees, total] = await Promise.all([
            query
                .populate("user", "phone email")
                .select("-resume -certificates")
                .sort(search
                ? { score: { $meta: "textScore" } }
                : { createdAt: -1 })
                .lean(),
            index_js_1.EmployeeProfileModel.countDocuments(search ? { ...filter, $text: { $search: search } } : filter),
        ]);
        res.json({
            success: true,
            data: {
                total,
                employees,
            },
        });
    }
    catch (error) {
        logger_js_1.logger.error("List employee profiles error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch employee profiles",
        });
    }
};
exports.listEmployeeProfiles = listEmployeeProfiles;
const EXPERIENCE_RANGE_MAP = {
    "0-2": { min: 0, max: 2 },
    "3-5": { min: 3, max: 5 },
    "5-10": { min: 5, max: 10 },
    "10+": { min: 10 },
};
//# sourceMappingURL=employeeController.js.map