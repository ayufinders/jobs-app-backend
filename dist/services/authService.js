"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginOrSignupWithGoogle = exports.verifyGoogleToken = void 0;
const google_auth_library_1 = require("google-auth-library");
const index_js_1 = require("../models/index.js");
const jwt_js_1 = require("../utils/jwt.js");
const logger_js_1 = require("../config/logger.js");
const googleClient = new google_auth_library_1.OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const verifyGoogleToken = async (token) => {
    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload?.email || !payload?.name || !payload?.sub) {
            throw new Error('Invalid Google token payload');
        }
        return {
            googleId: payload.sub,
            email: payload.email,
            name: payload.name,
            picture: payload.picture,
        };
    }
    catch (error) {
        logger_js_1.logger.error('Error verifying Google token:', error);
        throw new Error('Invalid Google token');
    }
};
exports.verifyGoogleToken = verifyGoogleToken;
const loginOrSignupWithGoogle = async (token, role = 'employee') => {
    const googleUser = await (0, exports.verifyGoogleToken)(token);
    let user = await index_js_1.UserModel.findOne({ googleId: googleUser.googleId, isDeleted: false });
    if (!user) {
        user = new index_js_1.UserModel({
            googleId: googleUser.googleId,
            email: googleUser.email,
            role,
            fullName: googleUser.name,
            picture: googleUser.picture,
        });
        await user.save();
        logger_js_1.logger.info(`New user created via Google: ${user._id}`);
    }
    else {
        let updated = false;
        if (!user.fullName && googleUser.name) {
            user.fullName = googleUser.name;
            updated = true;
        }
        if (!user.picture && googleUser.picture) {
            user.picture = googleUser.picture;
            updated = true;
        }
        if (updated) {
            await user.save();
        }
    }
    if (user.role === 'employee' && !user.employeeProfile) {
        const employeeProfile = new index_js_1.EmployeeProfileModel({
            user: user._id,
            fullName: googleUser.name,
            qualification: 'BAMS',
            specialization: 'Kayachikitsa',
        });
        const savedProfile = await employeeProfile.save();
        user.employeeProfile = savedProfile._id;
        await user.save();
    }
    else if (user.role === 'employer' && !user.employerProfile) {
        const employerProfile = new index_js_1.EmployerProfileModel({
            user: user._id,
            organizationName: '',
            typeOfOrganization: 'Hospital',
        });
        const savedProfile = await employerProfile.save();
        user.employerProfile = savedProfile._id;
        await user.save();
    }
    const tokenSigned = (0, jwt_js_1.signToken)({
        userId: user._id.toString(),
        role: user.role,
        email: user.email,
    });
    const populatedUser = await index_js_1.UserModel.findById(user._id)
        .populate('employeeProfile')
        .populate('employerProfile')
        .select('-__v');
    return {
        token: tokenSigned,
        user: populatedUser,
    };
};
exports.loginOrSignupWithGoogle = loginOrSignupWithGoogle;
//# sourceMappingURL=authService.js.map