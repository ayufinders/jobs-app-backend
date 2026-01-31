"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SavedJobModel = void 0;
const mongoose_1 = require("mongoose");
const SavedJobSchema = new mongoose_1.Schema({
    employee: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'EmployeeProfile',
        required: true,
    },
    job: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Job',
        required: true,
    },
    savedAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});
SavedJobSchema.index({ employee: 1, job: 1 }, { unique: true });
SavedJobSchema.index({ employee: 1, savedAt: -1 });
exports.SavedJobModel = (0, mongoose_1.model)('SavedJob', SavedJobSchema);
//# sourceMappingURL=SavedJob.js.map