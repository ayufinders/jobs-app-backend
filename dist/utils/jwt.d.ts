export interface CustomJWTPayload {
    userId: string;
    role: string;
    email?: string;
    phone?: string;
}
export declare const signToken: (payload: CustomJWTPayload) => string;
export declare const verifyToken: (token: string) => CustomJWTPayload;
//# sourceMappingURL=jwt.d.ts.map