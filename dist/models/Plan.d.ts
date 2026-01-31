import { Document } from "mongoose";
export interface IPlan extends Document {
    name: string;
    description?: string;
    price: number;
    currency: string;
    durationDays: number;
    maxJobs: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const PlanModel: import("mongoose").Model<IPlan, {}, {}, {}, Document<unknown, {}, IPlan, {}, {}> & IPlan & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Plan.d.ts.map