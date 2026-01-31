"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const employeeController_js_1 = require("../controllers/employeeController.js");
const auth_js_1 = require("../middlewares/auth.js");
const validation_js_1 = require("../middlewares/validation.js");
const zod_1 = require("zod");
const employeeParamsSchema = zod_1.z.object({
    id: validation_js_1.objectIdSchema,
});
router.get('/:id', (0, validation_js_1.validateParams)(employeeParamsSchema), employeeController_js_1.getEmployeeProfile);
router.post('/', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employee'), employeeController_js_1.createEmployeeProfile);
router.patch('/:id', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employee'), (0, validation_js_1.validateParams)(employeeParamsSchema), employeeController_js_1.updateEmployeeProfile);
router.get('/', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer', 'admin'), employeeController_js_1.listEmployeeProfiles);
exports.default = router;
//# sourceMappingURL=employees.js.map