import express from "express";
import multer from "multer";

import { fileTypeFromBuffer } from "file-type";

import userAuth from "../middlewares/auth.js";
import optionalAuth from "../middlewares/optionalAuth.js";
import requireAdmin from "../middlewares/requireAdmin.js";

import {
    getAllBlogs,
    getBlogById,
    createBlog,
    addComment,
} from "../controllers/blogController.js";

// Memory storage — files stay in RAM as a buffer, never written to disk,
// so they go straight to Cloudinary just like your image generation flow.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
    },
    fileFilter: (req, file, callback) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return callback(new Error("Only JPEG, PNG, and WebP images are allowed."));
        }

        callback(null, true);
    },
});

const validateBlogImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return next();
        }

        const fileType = await fileTypeFromBuffer(req.file.buffer);

        const allowedMimeTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!fileType || !allowedMimeTypes.includes(fileType.mime)) {
            return res.status(400).json({
                success: false,
                message: "Invalid image file. Only JPEG, PNG, and WebP are allowed.",
            });
        }

        req.file.mimetype = fileType.mime;

        return next();
    } catch (error) {
        console.error("Blog Image Validation Error:", error.message);

        return res.status(400).json({
            success: false,
            message: "Unable to validate uploaded image",
        });
    }
};

const handleBlogUpload = (req, res, next) => {
    upload.single("coverImage")(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message || "Image upload failed",
            });
        }

        return next();
    });
};

const blogRouter = express.Router();

blogRouter.get("/", getAllBlogs);
blogRouter.get("/:id", optionalAuth, getBlogById);
blogRouter.post(
    "/",
    userAuth,
    requireAdmin,
    handleBlogUpload,
    validateBlogImage,
    createBlog
);
blogRouter.post("/:id/comment", userAuth, addComment);

export default blogRouter;