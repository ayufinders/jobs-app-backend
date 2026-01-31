"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const jobController_js_1 = require("../controllers/jobController.js");
const auth_js_1 = require("../middlewares/auth.js");
const validation_js_1 = require("../middlewares/validation.js");
const zod_1 = require("zod");
const jobParamsSchema = zod_1.z.object({
    id: validation_js_1.objectIdSchema,
});
router.post('/', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer'), (0, validation_js_1.validateBody)(validation_js_1.createJobSchema), jobController_js_1.createJob);
router.patch('/:id', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer'), (0, validation_js_1.validateParams)(jobParamsSchema), jobController_js_1.updateJob);
router.get('/:id', auth_js_1.optionalAuth, (0, validation_js_1.validateParams)(jobParamsSchema), jobController_js_1.getJob);
router.get('/', auth_js_1.optionalAuth, jobController_js_1.listJobs);
router.delete('/:id', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer'), (0, validation_js_1.validateParams)(jobParamsSchema), jobController_js_1.deleteJob);
exports.default = router;
//# sourceMappingURL=jobs.js.map