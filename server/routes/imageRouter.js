import express from "express";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";

import {
    generateImage,
    editImage,
} from "../controllers/imageController.js";

import userAuth from "../middlewares/auth.js";

const imageRouter = express.Router();

const MAX_FILE_SIZE = 8 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
]);

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
    },

    fileFilter: (req, file, cb) => {
        // Early rejection only. Actual content is checked below.
        if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
            return cb(new Error("Only JPEG, PNG, and WebP images are allowed."));
        }

        cb(null, true);
    },
});

// Verify the actual uploaded file signature.
const validateUploadedImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return next();
        }

        const detectedType = await fileTypeFromBuffer(req.file.buffer);

        if (
            !detectedType ||
            !ALLOWED_IMAGE_TYPES.has(detectedType.mime)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid image file. Upload a valid JPEG, PNG, or WebP image.",
            });
        }

        // Use the detected MIME type, not the client-provided value.
        req.file.mimetype = detectedType.mime;

        next();
    } catch (error) {
        console.error("Image validation error:", error);

        return res.status(400).json({
            success: false,
            message: "Unable to validate the uploaded image.",
        });
    }
};

imageRouter.post(
    "/generate-image",
    userAuth,
    generateImage
);

const handleImageUpload = (req, res, next) => {
    upload.single('image')(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message || 'Invalid image upload',
            });
        }

        next();
    });
};

imageRouter.post(
    "/edit-image",
    userAuth,
    handleImageUpload,
    validateUploadedImage,
    editImage
);

export default imageRouter;
