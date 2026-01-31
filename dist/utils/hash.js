"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.compareHash = exports.hashValue = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const hashValue = async (plainText) => {
    const saltRounds = parseInt(process.env.OTP_HASH_SALT_ROUNDS || '12', 10);
    return bcryptjs_1.default.hash(plainText, saltRounds);
};
exports.hashValue = hashValue;
const compareHash = async (plainText, hashedValue) => {
    return bcryptjs_1.default.compare(plainText, hashedValue);
};
exports.compareHash = compareHash;
//# sourceMappingURL=hash.js.map