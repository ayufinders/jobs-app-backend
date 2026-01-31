import bcrypt from 'bcryptjs';

/**
 * Hash a plain text value using bcrypt
 */
export const hashValue = async (plainText: string): Promise<string> => {
  const saltRounds = parseInt(process.env.OTP_HASH_SALT_ROUNDS || '12', 10);
  return bcrypt.hash(plainText, saltRounds);
};

/**
 * Compare a plain text value with a hashed value
 */
export const compareHash = async (plainText: string, hashedValue: string): Promise<boolean> => {
  return bcrypt.compare(plainText, hashedValue);
};