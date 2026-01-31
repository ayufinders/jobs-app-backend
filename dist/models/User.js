"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const mongoose_1 = require("mongoose");
const bcrypt_1 = __importDefault(require("bcrypt"));
const SALT_ROUNDS = 10;
const UserSchema = new mongoose_1.Schema({
    role: {
        type: String,
        enum: ['employee', 'employer'],
        default: 'employee',
        required: true,
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    picture: {
        type: String,
        default: null,
    },
    employeeProfile: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'EmployeeProfile',
        default: null,
    },
    employerProfile: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'EmployerProfile',
        default: null,
    },
    profileCompleted: {
        type: Boolean,
        default: false,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
    toJSON: {
        transform: function (_doc, ret) {
            delete ret.__v;
            return ret;
        }
    }
});
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password'))
        return next();
    try {
        const hash = await bcrypt_1.default.hash(this.password, SALT_ROUNDS);
        this.password = hash;
        return next();
    }
    catch (err) {
        return next(err);
    }
});
UserSchema.methods.comparePassword = async function (candidate) {
    return bcrypt_1.default.compare(candidate, this.password);
};
UserSchema.index({ role: 1 });
exports.UserModel = (0, mongoose_1.model)('User', UserSchema);
//# sourceMappingURL=User.js.map