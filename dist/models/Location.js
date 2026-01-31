"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocationModel = void 0;
const mongoose_1 = require("mongoose");
const LocationSchema = new mongoose_1.Schema({
    pin: {
        type: String,
        required: true
    },
    country: {
        type: String,
        required: true,
        trim: true,
    },
    state: {
        type: String,
        required: true,
        trim: true,
    },
    district: {
        type: String,
        required: true,
        trim: true,
    },
}, {
    timestamps: true,
});
LocationSchema.index({ country: 1, state: 1, district: 1 }, { unique: true });
LocationSchema.index({ country: 1 });
LocationSchema.index({ state: 1 });
LocationSchema.index({ district: 1 });
exports.LocationModel = (0, mongoose_1.model)('Location', LocationSchema);
//# sourceMappingURL=Location.js.map