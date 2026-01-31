"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionModel = void 0;
const mongoose_1 = require("mongoose");
const SubscriptionSchema = new mongoose_1.Schema({
    employer: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'EmployerProfile',
        required: true,
    },
    plan: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Plan',
    },
    planName: String,
    maxJobs: {
        type: Number,
        required: true,
        min: 0,
    },
    jobsLeft: {
        type: Number,
        required: true,
        min: 0,
    },
    startDate: {
        type: Date,
        default: Date.now,
    },
    endDate: {
        type: Date,
        required: true,
    },
    status: {
        type: String,
        enum: ['Active', 'Expired', 'Cancelled', 'Pending'],
        default: 'Pending',
    },
    autoRenew: {
        type: Boolean,
        default: false,
    },
    transactionRef: String,
    notes: String,
}, {
    timestamps: true,
});
SubscriptionSchema.index({ employer: 1, status: 1, jobsLeft: 1 });
SubscriptionSchema.index({ endDate: 1, status: 1 });
exports.SubscriptionModel = (0, mongoose_1.model)('Subscription', SubscriptionSchema);
//# sourceMappingURL=Subscription.js.map