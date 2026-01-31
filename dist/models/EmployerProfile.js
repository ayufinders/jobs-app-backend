"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmployerProfileModel = void 0;
const mongoose_1 = require("mongoose");
const validateOtherFields_js_1 = require("../utils/validateOtherFields.js");
const EmployerProfileSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    organizationName: {
        type: String,
        trim: true,
    },
    typeOfOrganization: {
        type: String,
        enum: ['Medical college & Hospital', 'Hospital / Clinic', 'Telemedicine / Digital Health Platform', 'Pharmaceutical & Industry', 'Corporate', 'Other'],
    },
    typeOfOrganizationOther: String,
    yearOfEstablishment: Number,
    recognition: [{
            type: String,
            enum: ['NCISM', 'University', 'Other', 'Not Applicable'],
        }],
    recognitionOther: String,
    universityName: String,
    website: String,
    contactPerson: String,
    contactDesignation: String,
    contactNumber: String,
    email: {
        type: String,
        trim: true,
        lowercase: true,
    },
    address: {
        street: String,
        state: String,
        city: String,
        pin: String,
    },
    organizationLogo: String,
    numberOfEmployees: Number,
    verifiedByAdmin: {
        type: Boolean,
        default: true,
    },
    verifiedAt: Date,
    notesForAdmin: String,
}, {
    timestamps: true,
});
EmployerProfileSchema.pre('save', function (next) {
    const errors = (0, validateOtherFields_js_1.validateEmployerProfileOtherFields)(this);
    if (errors.length > 0) {
        const error = new Error(errors.join('; '));
        error.name = 'ValidationError';
        return next(error);
    }
    next();
});
EmployerProfileSchema.index({ user: 1 });
EmployerProfileSchema.index({ typeOfOrganization: 1 });
EmployerProfileSchema.index({ verifiedByAdmin: 1 });
EmployerProfileSchema.index({ 'address.district': 1 });
EmployerProfileSchema.index({
    organizationName: 'text',
    contactPerson: 'text'
});
exports.EmployerProfileModel = (0, mongoose_1.model)('EmployerProfile', EmployerProfileSchema);
//# sourceMappingURL=EmployerProfile.js.map