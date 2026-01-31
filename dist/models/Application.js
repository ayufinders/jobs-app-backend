"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApplicationModel = void 0;
const mongoose_1 = require("mongoose");
const ApplicationSchema = new mongoose_1.Schema({
    jobId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Job',
        required: true,
    },
    employeeId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'EmployeeProfile',
        required: true,
    },
    status: {
        type: String,
        enum: ['Applied', 'Shortlisted', 'Interview', 'Hired', 'Rejected'],
        default: 'Applied',
    },
    appliedAt: {
        type: Date,
        default: Date.now,
    },
    notesForEmployer: String,
}, {
    timestamps: true,
});
ApplicationSchema.index({ jobId: 1, employeeId: 1 }, { unique: true });
ApplicationSchema.index({ jobId: 1, status: 1 });
ApplicationSchema.index({ employeeId: 1 });
ApplicationSchema.index({ appliedAt: -1 });
ApplicationSchema.pre('save', function (next) {
    if (this.isModified('status') && !this.isNew) {
        this.statusHistory = this.statusHistory || [];
        this.statusHistory.push({
            status: this.status,
            changedAt: new Date(),
        });
    }
    else if (this.isNew) {
        this.statusHistory = [{
                status: 'Applied',
                changedAt: new Date(),
            }];
    }
    next();
});
exports.ApplicationModel = (0, mongoose_1.model)('Application', ApplicationSchema);
//# sourceMappingURL=Application.js.map