import mongoose from "mongoose";
import BlogModel from "../models/blogModel.js";
import CommentModel from "../models/commentModel.js";
import cloudinary from "../config/cloudinary.js";

// --------------------------------------------------
// Get all published blogs (public)
// --------------------------------------------------
export const getAllBlogs = async (req, res) => {
    try {
        const blogs = await BlogModel.find({ status: "published" })
            .populate({
                path: "createdBy",
                select: "name",
            })
            .sort({ createdAt: -1 })
            .select("title coverImage category tags createdBy createdAt");

        return res.status(200).json({
            success: true,
            blogs,
        });
    } catch (error) {
        console.error("Get Blogs Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch blogs",
        });
    }
};

// --------------------------------------------------
// Get single blog by ID
// --------------------------------------------------
export const getBlogById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid blog ID",
            });
        }

        const blog = await BlogModel.findById(id)
            .populate({
                path: "createdBy",
                select: "name",
            })
            .populate({
                path: "comments",
                populate: {
                    path: "user",
                    select: "name",
                },
                options: { sort: { createdAt: -1 } },
            });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found",
            });
        }

        if (blog.status === "draft") {
            const requesterId = req.userId;
            const authorId = blog.createdBy?._id?.toString();

            if (!requesterId || authorId !== requesterId) {
                return res.status(403).json({
                    success: false,
                    message: "You don't have access to this blog",
                });
            }
        }

        return res.status(200).json({
            success: true,
            blog,
        });
    } catch (error) {
        console.error("Get Blog Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch blog",
        });
    }
};

// --------------------------------------------------
// Create blog (admin only)
// --------------------------------------------------
export const createBlog = async (req, res) => {
    try {
        const { title, body, category, tags, status } = req.body;
        const userId = req.userId;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 120
        ) {
            return res.status(400).json({
                success: false,
                message: "Title must contain between 1 and 120 characters",
            });
        }

        if (
            typeof body !== "string" ||
            !body.trim() ||
            body.trim().length > 100000
        ) {
            return res.status(400).json({
                success: false,
                message: "Blog body must contain between 1 and 100000 characters",
            });
        }

        if (
            category !== undefined &&
            (typeof category !== "string" || category.trim().length > 100)
        ) {
            return res.status(400).json({
                success: false,
                message: "Category must not exceed 100 characters",
            });
        }

        if (
            tags !== undefined &&
            typeof tags !== "string" &&
            !Array.isArray(tags)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid tags",
            });
        }

        const tagList = Array.isArray(tags)
            ? tags
            : typeof tags === "string"
                ? tags.split(",")
                : [];

        if (
            tagList.length > 20 ||
            tagList.some(
                (tag) =>
                    typeof tag !== "string" ||
                    tag.trim().length > 40
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Maximum 20 tags allowed, each up to 40 characters",
            });
        }

        let coverImageUrl = null;

        if (req.file) {
            const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

            const uploadResult = await cloudinary.uploader.upload(base64Image, {
                folder: "imagify-blog",
                resource_type: "image",
            });

            coverImageUrl = uploadResult.secure_url;
        }

        const newBlog = await BlogModel.create({
            title: title.trim(),
            body: body.trim(),
            category: category?.trim() || "",
            tags: tagList.map((tag) => tag.trim()).filter(Boolean),
            status: status === "published" ? "published" : "draft",
            coverImage: coverImageUrl,
            createdBy: userId,
        });

        return res.status(201).json({
            success: true,
            message: "Blog created successfully",
            blog: newBlog,
        });
    } catch (error) {
        console.error("Create Blog Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create blog",
        });
    }
};

// --------------------------------------------------
// Add comment (authenticated users)
// --------------------------------------------------
export const addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const { id } = req.params;
        const userId = req.userId;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid blog ID",
            });
        }

        if (
            typeof text !== "string" ||
            !text.trim() ||
            text.trim().length > 1000
        ) {
            return res.status(400).json({
                success: false,
                message: "Comment must contain between 1 and 1000 characters",
            });
        }

        const blog = await BlogModel.findOne({
            _id: id,
            status: "published",
        });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Published blog not found",
            });
        }

        const comment = await CommentModel.create({
            text: text.trim(),
            user: userId,
            blog: id,
        });

        blog.comments.push(comment._id);
        await blog.save();

        const populatedComment = await comment.populate({
            path: "user",
            select: "name",
        });

        return res.status(201).json({
            success: true,
            comment: populatedComment,
        });
    } catch (error) {
        console.error("Add Comment Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to add comment",
        });
    }
};
