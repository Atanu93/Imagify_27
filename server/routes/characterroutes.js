import express from "express";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";

import {
    createCharacter,
    listCharacters,
    deleteCharacter,
    updateCharacter,
    updateCharacterReferenceImage,
    removeCharacterReferenceImage,
} from "../controllers/Charactercontroller.js";

import userAuth from "../middlewares/auth.js";

const characterRouter = express.Router();

// Multer configuration
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 8 * 1024 * 1024,
        files: 1,
    },
    fileFilter: (req, file, callback) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return callback(
                new Error("Only JPEG, PNG, and WebP images are allowed.")
            );
        }

        callback(null, true);
    },
});

// Handle Multer errors
const handleCharacterUpload = (req, res, next) => {
    upload.single("referenceImage")(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message || "Image upload failed",
            });
        }

        return next();
    });
};

// Verify actual image file signature
const validateCharacterImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return next();
        }

        const fileType = await fileTypeFromBuffer(req.file.buffer);

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!fileType || !allowedTypes.includes(fileType.mime)) {
            return res.status(400).json({
                success: false,
                message: "Invalid image file. Only JPEG, PNG, and WebP are allowed.",
            });
        }

        req.file.mimetype = fileType.mime;

        return next();
    } catch (error) {
        console.error("Character Image Validation Error:", error.message);

        return res.status(400).json({
            success: false,
            message: "Unable to validate uploaded image",
        });
    }
};

// Routes
characterRouter.post(
    "/",
    userAuth,
    handleCharacterUpload,
    validateCharacterImage,
    createCharacter
);

characterRouter.get("/", userAuth, listCharacters);

characterRouter.patch("/:id", userAuth, updateCharacter);

characterRouter.patch(
    "/:id/reference-image",
    userAuth,
    handleCharacterUpload,
    validateCharacterImage,
    updateCharacterReferenceImage
);

characterRouter.delete(
    "/:id/reference-image",
    userAuth,
    removeCharacterReferenceImage
);

characterRouter.delete("/:id", userAuth, deleteCharacter);

export default characterRouter;
