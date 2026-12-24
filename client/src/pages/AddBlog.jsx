import React, { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";

const AddBlog = () => {
    const navigate = useNavigate();
    const { backendUrl, token, user, setShowLogin } = useContext(AppContext);

    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [tags, setTags] = useState("");
    const [body, setBody] = useState("");
    const [status, setStatus] = useState("published");
    const [coverImage, setCoverImage] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Guard: must be logged in AND an admin
    useEffect(() => {
        if (user && user.role !== "ADMIN") {
            toast.error("Admin access required.");
            navigate("/blog");
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim() || !body.trim()) {
            toast.error("Title and body are required.");
            return;
        }

        setIsSubmitting(true);

        try {
            const formData = new FormData();
            formData.append("title", title.trim());
            formData.append("body", body.trim());
            formData.append("category", category.trim());
            formData.append("tags", tags.trim());
            formData.append("status", status);

            if (coverImage) {
                formData.append("coverImage", coverImage);
            }

            const { data } = await axios.post(
                `${backendUrl}/api/blog`,
                formData,
                {
                    headers: { token },
                    timeout: 60000,
                }
            );

            if (data?.success) {
                toast.success("Post created!");
                navigate(`/blog/${data.blog._id}`);
            } else {
                toast.error(data?.message || "Unable to create post.");
            }
        } catch (error) {
            console.error(
                "Create Blog Error:",
                error.response?.data || error.message
            );

            toast.error(
                error.response?.data?.message || "Unable to create post."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!user || user.role !== "ADMIN") {
        return null;
    }

    return (
        <div className="py-16 max-w-2xl mx-auto">

            <motion.h1
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold"
            >
                Write a new post
            </motion.h1>

            <motion.form
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                onSubmit={handleSubmit}
                className="mt-8 space-y-5"
            >
                <div>
                    <label className="text-sm font-medium text-gray-700">
                        Title
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-400"
                        placeholder="A catchy title"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-medium text-gray-700">
                            Category
                        </label>
                        <input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-400"
                            placeholder="Product"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-700">
                            Status
                        </label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-400 bg-white"
                        >
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="text-sm font-medium text-gray-700">
                        Tags (comma-separated)
                    </label>
                    <input
                        type="text"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-400"
                        placeholder="ai, updates, tips"
                    />
                </div>

                <div>
                    <label className="text-sm font-medium text-gray-700">
                        Cover Image
                    </label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
                        className="mt-1.5 w-full text-sm text-gray-600"
                    />
                </div>

                <div>
                    <label className="text-sm font-medium text-gray-700">
                        Body
                    </label>
                    <textarea
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        rows={10}
                        className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-400"
                        placeholder="Write your post..."
                    />
                </div>

                <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3 rounded-full text-white bg-gradient-to-r from-blue-600 to-purple-600 shadow-md disabled:opacity-50"
                >
                    {isSubmitting ? "Publishing..." : "Publish Post"}
                </motion.button>
            </motion.form>
        </div>
    );
};

export default AddBlog;