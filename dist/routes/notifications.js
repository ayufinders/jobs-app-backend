"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const notificationController_js_1 = require("../controllers/notificationController.js");
const auth_js_1 = require("../middlewares/auth.js");
const validation_js_1 = require("../middlewares/validation.js");
const zod_1 = require("zod");
const notificationParamsSchema = zod_1.z.object({
    id: validation_js_1.objectIdSchema,
});
router.get('/', auth_js_1.authMiddleware, notificationController_js_1.getNotifications);
router.get('/unread-count', auth_js_1.authMiddleware, notificationController_js_1.getUnreadCount);
router.patch('/:id/read', auth_js_1.authMiddleware, (0, validation_js_1.validateParams)(notificationParamsSchema), notificationController_js_1.markAsRead);
exports.default = router;
//# sourceMappingURL=notifications.js.map