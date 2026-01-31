"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlanModel = void 0;
const mongoose_1 = require("mongoose");
const PlanSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    currency: {
        type: String,
        required: true,
        enum: ["INR", "USD"],
        default: "INR",
    },
    durationDays: {
        type: Number,
        required: true,
        min: 1,
    },
    maxJobs: {
        type: Number,
        required: true,
        min: 0,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
    versionKey: "__v",
});
exports.PlanModel = (0, mongoose_1.model)("Plan", PlanSchema);
//# sourceMappingURL=Plan.js.map