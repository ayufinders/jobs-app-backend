// src/routes/upload.routes.ts
import { Router } from "express";
import { generateUploadUrl, generateDownloadUrl } from "../controllers/uploadController";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.post("/presigned-url", authMiddleware, generateUploadUrl);
router.get("/download-url", authMiddleware, generateDownloadUrl);

export default router;
