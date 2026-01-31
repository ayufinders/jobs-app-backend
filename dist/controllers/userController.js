"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateMe = exports.getMe = void 0;
const index_js_1 = require("../models/index.js");
const logger_js_1 = require("../config/logger.js");
const getMe = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'User not authenticated',
            });
            return;
        }
        const user = await index_js_1.UserModel.findById(req.user._id)
            .populate('employeeProfile')
            .populate('employerProfile')
            .select('-__v');
        res.json({
            success: true,
            data: { user },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Get user profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user profile',
        });
    }
};
exports.getMe = getMe;
const updateMe = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'User not authenticated',
            });
            return;
        }
        const { email } = req.body;
        const updateData = {};
        if (email !== undefined) {
            updateData.email = email;
        }
        if (Object.keys(updateData).length === 0) {
            res.status(400).json({
                success: false,
                message: 'No valid fields to update',
            });
            return;
        }
        const user = await index_js_1.UserModel.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true }).populate('employeeProfile').populate('employerProfile');
        logger_js_1.logger.info(`User updated: ${req.user._id}`);
        res.json({
            success: true,
            message: 'User profile updated successfully',
            data: { user },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update user profile',
        });
    }
};
exports.updateMe = updateMe;
//# sourceMappingURL=userController.js.map