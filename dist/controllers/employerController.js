"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateEmployerProfile = exports.createEmployerProfile = exports.getEmployerProfile = void 0;
const index_js_1 = require("../models/index.js");
const validateOtherFields_js_1 = require("../utils/validateOtherFields.js");
const logger_js_1 = require("../config/logger.js");
const mongoose_1 = require("mongoose");
const getEmployerProfile = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                success: false,
                message: 'Invalid employer ID',
            });
            return;
        }
        const profile = await index_js_1.EmployerProfileModel.findById(id)
            .populate('user', 'phone email role')
            .populate('address')
            .select('-__v');
        if (!profile) {
            res.status(404).json({
                success: false,
                message: 'Employer profile not found',
            });
            return;
        }
        res.json({
            success: true,
            data: { employer: profile },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Get employer profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch employer profile',
        });
    }
};
exports.getEmployerProfile = getEmployerProfile;
const createEmployerProfile = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'employer') {
            res.status(403).json({
                success: false,
                message: 'Only employers can create employer profiles',
            });
            return;
        }
        let profile = await index_js_1.EmployerProfileModel.findOne({ user: req.user._id });
        if (profile) {
            res.status(400).json({
                success: false,
                message: 'Employer profile already exists. Use PATCH to update.',
            });
            return;
        }
        const validationErrors = (0, validateOtherFields_js_1.validateEmployerProfileOtherFields)(req.body);
        if (validationErrors.length > 0) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors,
            });
            return;
        }
        profile = new index_js_1.EmployerProfileModel({
            ...req.body,
            user: req.user._id,
        });
        await profile.save();
        await index_js_1.UserModel.findByIdAndUpdate(req.user._id, {
            employerProfile: profile._id,
            profileCompleted: true,
        });
        const populatedProfile = await index_js_1.EmployerProfileModel.findById(profile._id)
            .populate('user', 'phone email role')
            .populate('address');
        logger_js_1.logger.info(`Employer profile created: ${profile._id}`);
        res.status(201).json({
            success: true,
            message: 'Employer profile created successfully',
            data: { employer: populatedProfile },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Create employer profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create employer profile',
        });
    }
};
exports.createEmployerProfile = createEmployerProfile;
const updateEmployerProfile = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                success: false,
                message: 'Invalid employer ID',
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
        const profile = await index_js_1.EmployerProfileModel.findById(id);
        if (!profile) {
            res.status(404).json({
                success: false,
                message: 'Employer profile not found',
            });
            return;
        }
        if (profile.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            res.status(403).json({
                success: false,
                message: 'You can only update your own profile',
            });
            return;
        }
        const updatedData = { ...profile.toObject(), ...req.body };
        const validationErrors = (0, validateOtherFields_js_1.validateEmployerProfileOtherFields)(updatedData);
        if (validationErrors.length > 0) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors,
            });
            return;
        }
        if (req.user.role === 'admin' && req.body.verifiedByAdmin !== undefined) {
            if (req.body.verifiedByAdmin) {
                req.body.verifiedAt = new Date();
            }
        }
        const updatedProfile = await index_js_1.EmployerProfileModel.findByIdAndUpdate(id, { $set: req.body }, { new: true, runValidators: true })
            .populate('user', 'phone email role')
            .populate('address');
        logger_js_1.logger.info(`Employer profile updated: ${id}`);
        res.json({
            success: true,
            message: 'Employer profile updated successfully',
            data: { employer: updatedProfile },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Update employer profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update employer profile',
        });
    }
};
exports.updateEmployerProfile = updateEmployerProfile;
//# sourceMappingURL=employerController.js.map