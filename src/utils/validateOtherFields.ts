/**
 * Validation helper for fields that have "Other" enum values.
 * When a field contains "Other", the corresponding *Other field must be non-empty.
 */

export const validateOtherField = (
  enumValue: string | string[] | undefined,
  otherValue: string | undefined,
  fieldName: string
): string | null => {
  if (!enumValue) return null;
  
  const values = Array.isArray(enumValue) ? enumValue : [enumValue];
  const hasOther = values.includes('Other');
  
  if (hasOther && (!otherValue || otherValue.trim().length === 0)) {
    return `${fieldName}Other is required when ${fieldName} contains "Other"`;
  }
  
  return null;
};

/**
 * Validation function for EmployeeProfile "Other" fields
 */
export const validateEmployeeProfileOtherFields = (profile: any): string[] => {
  const errors: string[] = [];
  
  const qualificationError = validateOtherField(
    profile.qualification, 
    profile.qualificationOther, 
    'qualification'
  );
  if (qualificationError) errors.push(qualificationError);
  
  const specializationError = validateOtherField(
    profile.specialization, 
    profile.specializationOther, 
    'specialization'
  );
  if (specializationError) errors.push(specializationError);
  
  const designationError = validateOtherField(
    profile.currentDesignation, 
    profile.currentDesignationOther, 
    'currentDesignation'
  );
  if (designationError) errors.push(designationError);
  
  const workAreaError = validateOtherField(
    profile.preferredWorkArea, 
    profile.preferredWorkAreaOther, 
    'preferredWorkArea'
  );
  if (workAreaError) errors.push(workAreaError);
  
  const jobTypeError = validateOtherField(
    profile.jobType, 
    profile.jobTypeOther, 
    'jobType'
  );
  if (jobTypeError) errors.push(jobTypeError);
  
  return errors;
};

/**
 * Validation function for EmployerProfile "Other" fields
 */
export const validateEmployerProfileOtherFields = (profile: any): string[] => {
  const errors: string[] = [];
  
  const orgTypeError = validateOtherField(
    profile.typeOfOrganization, 
    profile.typeOfOrganizationOther, 
    'typeOfOrganization'
  );
  if (orgTypeError) errors.push(orgTypeError);
  
  const recognitionError = validateOtherField(
    profile.recognition, 
    profile.recognitionOther, 
    'recognition'
  );
  if (recognitionError) errors.push(recognitionError);
  
  return errors;
};

/**
 * Validation function for Job "Other" fields
 */
export const validateJobOtherFields = (job: any): string[] => {
  const errors: string[] = [];
  
  const specializationError = validateOtherField(
    job.specialization, 
    job.specializationOther, 
    'specialization'
  );
  if (specializationError) errors.push(specializationError);
  
  const qualificationError = validateOtherField(
    job.qualificationRequired, 
    job.qualificationOther, 
    'qualificationRequired'
  );
  if (qualificationError) errors.push(qualificationError);
  
  const jobTypeError = validateOtherField(
    job.jobType, 
    job.jobTypeOther, 
    'jobType'
  );
  if (jobTypeError) errors.push(jobTypeError);
  
  const benefitsError = validateOtherField(
    job.benefits, 
    job.benefitsOther, 
    'benefits'
  );
  if (benefitsError) errors.push(benefitsError);
  
  return errors;
};