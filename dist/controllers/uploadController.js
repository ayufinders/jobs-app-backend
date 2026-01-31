"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateDownloadUrl = exports.generateUploadUrl = void 0;
const uploadService_js_1 = require("../services/uploadService.js");
const generateUploadUrl = async (req, res) => {
    try {
        const { fileName, fileType } = req.body;
        if (!fileName || !fileType) {
            return res.status(400).json({ error: "fileName and fileType are required" });
        }
        const key = `uploads/${Date.now()}-${fileName}`;
        const url = await (0, uploadService_js_1.getUploadUrl)(key, fileType);
        return res.json({ url, key });
    }
    catch (error) {
        console.error("Upload URL error:", error);
        return res.status(500).json({ error: "Could not generate upload URL" });
    }
};
exports.generateUploadUrl = generateUploadUrl;
const generateDownloadUrl = async (req, res) => {
    try {
        const { key } = req.query;
        if (!key) {
            return res.status(400).json({ error: "key is required" });
        }
        const url = await (0, uploadService_js_1.getDownloadUrl)(key);
        return res.json({ url });
    }
    catch (error) {
        console.error("Download URL error:", error);
        return res.status(500).json({ error: "Could not generate download URL" });
    }
};
exports.generateDownloadUrl = generateDownloadUrl;
//# sourceMappingURL=uploadController.js.map