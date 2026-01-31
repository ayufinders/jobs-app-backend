import { Role } from '../types/models.js';
export interface GooglePayload {
    googleId: string;
    email: string;
    name: string;
    picture?: string | undefined;
}
export declare const verifyGoogleToken: (token: string) => Promise<GooglePayload>;
export declare const loginOrSignupWithGoogle: (token: string, role?: Role) => Promise<{
    token: string;
    user: (import("mongoose").Document<unknown, {}, import("../types/models.js").IUser, {}, {}> & import("../types/models.js").IUser & Required<{
        _id: import("../types/models.js").ObjectId;
    }>) | null;
}>;
//# sourceMappingURL=authService.d.ts.map