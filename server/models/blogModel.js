import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },

        body: {
            type: String,
            required: true,
            trim: true,
        },

        coverImage: {
            type: String,
            default: null,
        },

        category: {
            type: String,
            trim: true,
            default: "",
        },

        tags: {
            type: [String],
            default: [],
        },

        status: {
            type: String,
            enum: ["draft", "published"],
            default: "draft",
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        comments: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Comment",
            },
        ],
    },
    { timestamps: true }
);

const BlogModel = mongoose.models.Blog || mongoose.model("Blog", blogSchema);

export default BlogModel;