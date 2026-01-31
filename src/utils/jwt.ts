import jwt from 'jsonwebtoken';


export interface CustomJWTPayload {
  userId: string;
  role: string;
  email?: string;
  phone?: string;
}

export const signToken = (payload: CustomJWTPayload): string => {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    throw new Error('ACCESS_TOKEN_SECRET is not defined');
  }

  return jwt.sign(payload, secret);
};

/**
 * Verify and decode a JWT token
 */
export const verifyToken = (token: string): CustomJWTPayload => {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    throw new Error('ACCESS_TOKEN_SECRET is not defined');
  }

  return jwt.verify(token, secret) as CustomJWTPayload;
};