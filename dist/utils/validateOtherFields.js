"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateJobOtherFields = exports.validateEmployerProfileOtherFields = exports.validateEmployeeProfileOtherFields = exports.validateOtherField = void 0;
const validateOtherField = (enumValue, otherValue, fieldName) => {
    if (!enumValue)
        return null;
    const values = Array.isArray(enumValue) ? enumValue : [enumValue];
    const hasOther = values.includes('Other');
    if (hasOther && (!otherValue || otherValue.trim().length === 0)) {
        return `${fieldName}Other is required when ${fieldName} contains "Other"`;
    }
    return null;
};
exports.validateOtherField = validateOtherField;
const validateEmployeeProfileOtherFields = (profile) => {
    const errors = [];
    const qualificationError = (0, exports.validateOtherField)(profile.qualification, profile.qualificationOther, 'qualification');
    if (qualificationError)
        errors.push(qualificationError);
    const specializationError = (0, exports.validateOtherField)(profile.specialization, profile.specializationOther, 'specialization');
    if (specializationError)
        errors.push(specializationError);
    const designationError = (0, exports.validateOtherField)(profile.currentDesignation, profile.currentDesignationOther, 'currentDesignation');
    if (designationError)
        errors.push(designationError);
    const workAreaError = (0, exports.validateOtherField)(profile.preferredWorkArea, profile.preferredWorkAreaOther, 'preferredWorkArea');
    if (workAreaError)
        errors.push(workAreaError);
    const jobTypeError = (0, exports.validateOtherField)(profile.jobType, profile.jobTypeOther, 'jobType');
    if (jobTypeError)
        errors.push(jobTypeError);
    return errors;
};
exports.validateEmployeeProfileOtherFields = validateEmployeeProfileOtherFields;
const validateEmployerProfileOtherFields = (profile) => {
    const errors = [];
    const orgTypeError = (0, exports.validateOtherField)(profile.typeOfOrganization, profile.typeOfOrganizationOther, 'typeOfOrganization');
    if (orgTypeError)
        errors.push(orgTypeError);
    const recognitionError = (0, exports.validateOtherField)(profile.recognition, profile.recognitionOther, 'recognition');
    if (recognitionError)
        errors.push(recognitionError);
    return errors;
};
exports.validateEmployerProfileOtherFields = validateEmployerProfileOtherFields;
const validateJobOtherFields = (job) => {
    const errors = [];
    const specializationError = (0, exports.validateOtherField)(job.specialization, job.specializationOther, 'specialization');
    if (specializationError)
        errors.push(specializationError);
    const qualificationError = (0, exports.validateOtherField)(job.qualificationRequired, job.qualificationOther, 'qualificationRequired');
    if (qualificationError)
        errors.push(qualificationError);
    const jobTypeError = (0, exports.validateOtherField)(job.jobType, job.jobTypeOther, 'jobType');
    if (jobTypeError)
        errors.push(jobTypeError);
    const benefitsError = (0, exports.validateOtherField)(job.benefits, job.benefitsOther, 'benefits');
    if (benefitsError)
        errors.push(benefitsError);
    return errors;
};
exports.validateJobOtherFields = validateJobOtherFields;
//# sourceMappingURL=validateOtherFields.js.map