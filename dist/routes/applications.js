"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const applicationController_js_1 = require("../controllers/applicationController.js");
const auth_js_1 = require("../middlewares/auth.js");
const validation_js_1 = require("../middlewares/validation.js");
const zod_1 = require("zod");
const createApplicationSchema = zod_1.z.object({
    jobId: validation_js_1.objectIdSchema,
    notesForEmployer: zod_1.z.string().max(1000).optional(),
});
const updateApplicationStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['Applied', 'Shortlisted', 'Interview', 'Hired', 'Rejected']),
    note: zod_1.z.string().max(500).optional(),
});
const applicationParamsSchema = zod_1.z.object({
    id: validation_js_1.objectIdSchema,
});
router.post('/', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employee'), (0, validation_js_1.validateBody)(createApplicationSchema), applicationController_js_1.createApplication);
router.get('/', auth_js_1.authMiddleware, (req, res) => {
    if (req.query.jobId && req.user?.role === 'employer') {
        return (0, applicationController_js_1.getJobApplications)(req, res);
    }
    else if (req.user?.role === 'employee') {
        return (0, applicationController_js_1.getEmployeeApplications)(req, res);
    }
    else {
        return res.status(403).json({
            success: false,
            message: 'Access denied',
        });
    }
});
router.patch('/:id/status', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer'), (0, validation_js_1.validateParams)(applicationParamsSchema), (0, validation_js_1.validateBody)(updateApplicationStatusSchema), applicationController_js_1.updateApplicationStatus);
router.get('/status/:id', auth_js_1.authMiddleware, (0, auth_js_1.roleGuard)('employer'), applicationController_js_1.getApplicationStatus);
exports.default = router;
//# sourceMappingURL=applications.js.map