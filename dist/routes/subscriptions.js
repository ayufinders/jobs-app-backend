"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const subscriptionController_js_1 = require("../controllers/subscriptionController.js");
const auth_js_1 = require("../middlewares/auth.js");
const validation_js_1 = require("../middlewares/validation.js");
const zod_1 = require("zod");
const purchaseSubscriptionSchema = zod_1.z.object({
    planId: validation_js_1.objectIdSchema,
    paymentRef: zod_1.z.string().min(1, 'Payment reference is required').optional(),
});
router.get('/plans', subscriptionController_js_1.getPlans);
router.post('/purchase', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer'), (0, validation_js_1.validateBody)(purchaseSubscriptionSchema), subscriptionController_js_1.purchaseSubscription);
router.get('/', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer'), subscriptionController_js_1.getEmployerSubscriptions);
router.get('/current', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer'), subscriptionController_js_1.getCurrentSubscription);
exports.default = router;
//# sourceMappingURL=subscriptions.js.map