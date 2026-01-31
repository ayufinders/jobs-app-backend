"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uploadController_1 = require("../controllers/uploadController");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
router.post("/presigned-url", auth_1.authMiddleware, uploadController_1.generateUploadUrl);
router.get("/download-url", auth_1.authMiddleware, uploadController_1.generateDownloadUrl);
exports.default = router;
//# sourceMappingURL=upload.js.map