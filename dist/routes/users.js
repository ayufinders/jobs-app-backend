"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const userController_js_1 = require("../controllers/userController.js");
const auth_js_1 = require("../middlewares/auth.js");
const validation_js_1 = require("../middlewares/validation.js");
const zod_1 = require("zod");
const updateUserSchema = zod_1.z.object({
    email: zod_1.z.string().email().optional(),
});
router.get('/me', auth_js_1.authMiddleware, userController_js_1.getMe);
router.patch('/me', auth_js_1.authMiddleware, (0, validation_js_1.validateBody)(updateUserSchema), userController_js_1.updateMe);
exports.default = router;
//# sourceMappingURL=users.js.map