import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { UserModel, EmployeeProfileModel, EmployerProfileModel } from '../models/index.js';
import { signToken } from '../utils/jwt.js';
import { logger } from '../config/logger.js';
import { Role } from '../types/models.js';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);


export interface GooglePayload {
  googleId: string;
  email: string;
  name: string;
  picture?: string | undefined;
}

export const verifyGoogleToken = async (token: string): Promise<GooglePayload> => {
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID!,
    });

    const payload: TokenPayload | undefined = ticket.getPayload();

    if (!payload?.email || !payload?.name || !payload?.sub) {
      throw new Error('Invalid Google token payload');
    }

    return {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
    };
  } catch (error) {
    logger.error('Error verifying Google token:', error);
    throw new Error('Invalid Google token');
  }
};


/**
 * Login or Signup with Google
 * @param token - Google ID token from frontend
 * @param role - Optional role (defaults to employee)
 */
export const loginOrSignupWithGoogle = async (
  token: string,
  role: Role = 'employee'
) => {
  // 1. Verify token
  const googleUser = await verifyGoogleToken(token);

  // 2. Find or create user
  let user = await UserModel.findOne({ googleId: googleUser.googleId, isDeleted: false }) as any;

if (!user) {
  user = new UserModel({
    googleId: googleUser.googleId,
    email: googleUser.email,
    role,
    fullName: googleUser.name,
    picture: googleUser.picture,
  });
  await user.save();
  logger.info(`New user created via Google: ${user._id}`);
} else {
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


  // 3. Create profile if missing
  if (user.role === 'employee' && !user.employeeProfile) {
    const employeeProfile = new EmployeeProfileModel({
      user: user._id,
      fullName: googleUser.name,
      qualification: 'BAMS',
      specialization: 'Kayachikitsa',
    });
    const savedProfile = await employeeProfile.save();
    user.employeeProfile = savedProfile._id;
    await user.save();
  } else if (user.role === 'employer' && !user.employerProfile) {
    const employerProfile = new EmployerProfileModel({
      user: user._id,
      organizationName: '',
      typeOfOrganization: 'Hospital',
    });
    const savedProfile = await employerProfile.save();
    user.employerProfile = savedProfile._id;
    await user.save();
  }

  // 4. Generate JWT token
  const tokenSigned = signToken({
    userId: user._id.toString(),
    role: user.role,
    email: user.email,
  });

  // 5. Populate and return
  const populatedUser = await UserModel.findById(user._id)
    .populate('employeeProfile')
    .populate('employerProfile')
    .select('-__v');

  return {
    token: tokenSigned,
    user: populatedUser,
  };
};
