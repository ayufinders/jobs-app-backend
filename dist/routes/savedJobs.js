"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const savedJobController_js_1 = require("../controllers/savedJobController.js");
const auth_js_1 = require("../middlewares/auth.js");
const validation_js_1 = require("../middlewares/validation.js");
const zod_1 = require("zod");
const saveJobSchema = zod_1.z.object({
    jobId: validation_js_1.objectIdSchema,
});
const savedJobParamsSchema = zod_1.z.object({
    id: validation_js_1.objectIdSchema,
});
router.post('/', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employee'), (0, validation_js_1.validateBody)(saveJobSchema), savedJobController_js_1.saveJob);
router.delete('/:id', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employee'), (0, validation_js_1.validateParams)(savedJobParamsSchema), savedJobController_js_1.unsaveJob);
router.get('/', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employee'), savedJobController_js_1.getSavedJobs);
exports.default = router;
//# sourceMappingURL=savedJobs.js.map