"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const employerController_js_1 = require("../controllers/employerController.js");
const auth_js_1 = require("../middlewares/auth.js");
const validation_js_1 = require("../middlewares/validation.js");
const zod_1 = require("zod");
const employerParamsSchema = zod_1.z.object({
    id: validation_js_1.objectIdSchema,
});
router.get('/:id', (0, validation_js_1.validateParams)(employerParamsSchema), employerController_js_1.getEmployerProfile);
router.post('/', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer'), employerController_js_1.createEmployerProfile);
router.patch('/:id', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer', 'admin'), (0, validation_js_1.validateParams)(employerParamsSchema), employerController_js_1.updateEmployerProfile);
exports.default = router;
//# sourceMappingURL=employers.js.map