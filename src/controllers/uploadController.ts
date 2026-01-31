// src/controllers/upload.controller.ts
import { Request, Response } from "express";
import { getUploadUrl, getDownloadUrl } from "../services/uploadService.js";

export const generateUploadUrl = async (req: Request, res: Response) => {
  try {
    const { fileName, fileType } = req.body;
    
    if (!fileName || !fileType) {
      return res.status(400).json({ error: "fileName and fileType are required" });
    }

    const key = `uploads/${Date.now()}-${fileName}`;
    const url = await getUploadUrl(key, fileType);

    return res.json({ url, key });
  } catch (error) {
    console.error("Upload URL error:", error);
    return res.status(500).json({ error: "Could not generate upload URL" });
  }
};

export const generateDownloadUrl = async (req: Request, res: Response) => {
  try {
    const { key } = req.query;
    if (!key) {
      return res.status(400).json({ error: "key is required" });
    }

    const url = await getDownloadUrl(key as string);
    return res.json({ url });
  } catch (error) {
    console.error("Download URL error:", error);
    return res.status(500).json({ error: "Could not generate download URL" });
  }
};
