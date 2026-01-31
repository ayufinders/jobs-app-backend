"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const auth_js_1 = __importDefault(require("./auth.js"));
const users_js_1 = __importDefault(require("./users.js"));
const employees_js_1 = __importDefault(require("./employees.js"));
const employers_js_1 = __importDefault(require("./employers.js"));
const jobs_js_1 = __importDefault(require("./jobs.js"));
const applications_js_1 = __importDefault(require("./applications.js"));
const savedJobs_js_1 = __importDefault(require("./savedJobs.js"));
const notifications_js_1 = __importDefault(require("./notifications.js"));
const subscriptions_js_1 = __importDefault(require("./subscriptions.js"));
const upload_js_1 = __importDefault(require("./upload.js"));
router.get('/health', (_req, res) => {
    res.json({
        success: true,
        message: 'AyuFinders Jobs API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});
router.use('/auth', auth_js_1.default);
router.use('/users', users_js_1.default);
router.use('/employees', employees_js_1.default);
router.use('/employers', employers_js_1.default);
router.use('/jobs', jobs_js_1.default);
router.use('/applications', applications_js_1.default);
router.use('/saved-jobs', savedJobs_js_1.default);
router.use('/notifications', notifications_js_1.default);
router.use('/', subscriptions_js_1.default);
router.use('/upload', upload_js_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map