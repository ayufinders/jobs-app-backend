"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUploadUrl = getUploadUrl;
exports.getDownloadUrl = getDownloadUrl;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const s3 = new client_s3_1.S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});
async function getUploadUrl(key, contentType) {
    const command = new client_s3_1.PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: key,
        ContentType: contentType,
    });
    return await (0, s3_request_presigner_1.getSignedUrl)(s3, command, { expiresIn: 60 });
}
async function getDownloadUrl(key) {
    const command = new client_s3_1.GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: key,
    });
    return await (0, s3_request_presigner_1.getSignedUrl)(s3, command, { expiresIn: 60 });
}
//# sourceMappingURL=uploadService.js.map