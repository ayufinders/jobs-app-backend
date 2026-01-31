"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const authController_js_1 = require("../controllers/authController.js");
const validation_js_1 = require("../middlewares/validation.js");
router.post('/signup', (0, validation_js_1.validateBody)(validation_js_1.signupSchema), authController_js_1.signupHandler);
router.post('/login', (0, validation_js_1.validateBody)(validation_js_1.loginSchema), authController_js_1.loginHandler);
exports.default = router;
//# sourceMappingURL=auth.js.map