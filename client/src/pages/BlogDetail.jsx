import React, { useContext, useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";

const BlogDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { backendUrl, token, user, setShowLogin } = useContext(AppContext);

    const [blog, setBlog] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [commentText, setCommentText] = useState("");
    const [isSubmittingComment, setIsSubmittingComment] = useState(false);
    const [isImageOpen, setIsImageOpen] = useState(false);

    const loadBlog = useCallback(async () => {
        if (!backendUrl) return;

        setIsLoading(true);

        try {
            const { data } = await axios.get(
                `${backendUrl}/api/blog/${id}`,
                {
                    headers: token ? { token } : {},
                    timeout: 15000,
                }
            );

            if (data?.success) {
                setBlog(data.blog);
            } else {
                toast.error(data?.message || "Unable to load this post.");
                navigate("/blog");
            }
        } catch (error) {
            console.error(
                "Load Blog Error:",
                error.response?.data || error.message
            );

            toast.error(
                error.response?.data?.message || "Unable to load this post."
            );
            navigate("/blog");
        } finally {
            setIsLoading(false);
        }
    }, [backendUrl, token, id, navigate]);

    useEffect(() => {
        loadBlog();
    }, [loadBlog]);

    // Lightbox: close on Escape, lock page scroll while open
    useEffect(() => {
        if (!isImageOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setIsImageOpen(false);
            }
        };

        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isImageOpen]);

    const handleAddComment = async (e) => {
        e.preventDefault();

        if (!token) {
            toast.error("Please login to comment.");
            setShowLogin(true);
            return;
        }

        const cleanText = commentText.trim();

        if (!cleanText) {
            toast.error("Comment cannot be empty.");
            return;
        }

        setIsSubmittingComment(true);

        try {
            const { data } = await axios.post(
                `${backendUrl}/api/blog/${id}/comment`,
                { text: cleanText },
                { headers: { token } }
            );

            if (data?.success) {
                setBlog((prev) => ({
                    ...prev,
                    comments: [data.comment, ...(prev.comments || [])],
                }));
                setCommentText("");
            } else {
                toast.error(data?.message || "Unable to post comment.");
            }
        } catch (error) {
            console.error(
                "Add Comment Error:",
                error.response?.data || error.message
            );
            toast.error(
                error.response?.data?.message || "Unable to post comment."
            );
        } finally {
            setIsSubmittingComment(false);
        }
    };

    if (isLoading) {
        return (
            <p className="py-24 text-center text-gray-400">
                Loading post...
            </p>
        );
    }

    if (!blog) {
        return null;
    }

    return (
        <div className="py-16 max-w-3xl mx-auto">

            {blog.status === "draft" && (
                <div className="mb-6 px-4 py-2 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm text-center">
                    This post is unpublished — only visible to you.
                </div>
            )}

            {blog.coverImage && (
                <div
                    onClick={() => setIsImageOpen(true)}
                    className="group relative cursor-zoom-in overflow-hidden rounded-2xl shadow-lg"
                >
                    <motion.img
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        src={blog.coverImage}
                        alt={blog.title}
                        className="w-full object-cover max-h-96 transition-transform duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-colors duration-300">
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-3xl">
                            🔍
                        </span>
                    </div>
                </div>
            )}

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mt-8"
            >
                {blog.category && (
                    <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                        {blog.category}
                    </span>
                )}

                <h1 className="mt-4 text-3xl sm:text-4xl font-bold leading-tight">
                    {blog.title}
                </h1>

                <div className="mt-4 flex items-center gap-3 text-sm text-gray-500">
                    <span>By {blog.createdBy?.name || "Imagify"}</span>
                    <span>·</span>
                    <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                </div>

                {blog.tags?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                        {blog.tags.map((tag) => (
                            <span
                                key={tag}
                                className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}

                <div className="mt-8 text-gray-700 leading-8 whitespace-pre-line">
                    {blog.body}
                </div>
            </motion.div>

            {/* Comments */}
            <div className="mt-16 border-t border-gray-200 pt-10">
                <h2 className="text-xl font-semibold">
                    Comments ({blog.comments?.length || 0})
                </h2>

                <form onSubmit={handleAddComment} className="mt-6 flex gap-3">
                    <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder={
                            user ? "Add a comment..." : "Login to comment..."
                        }
                        className="flex-1 px-4 py-2.5 rounded-full border border-gray-300 focus:outline-none focus:border-blue-400"
                    />
                    <button
                        type="submit"
                        disabled={isSubmittingComment}
                        className="px-6 py-2.5 rounded-full text-white bg-gradient-to-r from-blue-600 to-purple-600 shadow-md disabled:opacity-50"
                    >
                        Post
                    </button>
                </form>

                <div className="mt-8 space-y-6">
                    {(blog.comments || []).map((comment) => (
                        <div key={comment._id} className="flex gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                                {comment.user?.name?.[0]?.toUpperCase() || "?"}
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm">
                                        {comment.user?.name || "Anonymous"}
                                    </span>
                                    <span className="text-xs text-gray-400">
                                        {new Date(comment.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="mt-1 text-gray-600 text-sm">
                                    {comment.text}
                                </p>
                            </div>
                        </div>
                    ))}

                    {(!blog.comments || blog.comments.length === 0) && (
                        <p className="text-gray-400 text-sm">
                            No comments yet — be the first to say something.
                        </p>
                    )}
                </div>
            </div>

            {/* Image Lightbox */}
            <AnimatePresence>
                {isImageOpen && blog.coverImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsImageOpen(false)}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
                    >
                        <motion.img
                            initial={{ scale: 0.92, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.92, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            src={blog.coverImage}
                            alt={blog.title}
                            onClick={(e) => e.stopPropagation()}
                            className="max-w-full max-h-full rounded-xl object-contain shadow-2xl"
                        />

                        <button
                            type="button"
                            onClick={() => setIsImageOpen(false)}
                            aria-label="Close"
                            className="absolute top-5 right-5 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-2xl backdrop-blur-sm transition-colors"
                        >
                            ×
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BlogDetail;