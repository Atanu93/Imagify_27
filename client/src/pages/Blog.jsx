import React, { useContext, useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";

const Blog = () => {
    const navigate = useNavigate();
    const { backendUrl, user } = useContext(AppContext);

    const [blogs, setBlogs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadBlogs = useCallback(async () => {
        if (!backendUrl) return;

        setIsLoading(true);

        try {
            const { data } = await axios.get(`${backendUrl}/api/blog`, {
                timeout: 15000,
            });

            if (data?.success) {
                setBlogs(data.blogs || []);
            } else {
                toast.error(data?.message || "Unable to load blog posts.");
            }
        } catch (error) {
            console.error(
                "Load Blogs Error:",
                error.response?.data || error.message
            );
            toast.error("Unable to load blog posts.");
        } finally {
            setIsLoading(false);
        }
    }, [backendUrl]);

    useEffect(() => {
        loadBlogs();
    }, [loadBlogs]);

    return (
        <div className="py-16 relative">

            {/* Background Effects */}
            <div className="absolute -z-10 top-0 left-10 w-72 h-72 bg-blue-100 rounded-full blur-3xl opacity-30" />
            <div className="absolute -z-10 top-52 right-10 w-72 h-72 bg-purple-100 rounded-full blur-3xl opacity-30" />

            {/* Hero */}
            <div className="text-center max-w-3xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-5 py-2 rounded-full border border-gray-200 shadow-md"
                >
                    📝 From the team
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="mt-6 text-4xl sm:text-5xl font-bold"
                >
                    The{" "}
                    <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        Imagify
                    </span>{" "}
                    Blog
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-5 text-gray-600 text-lg"
                >
                    Product updates, tips, and stories from the team building
                    Imagify.
                </motion.p>

                {user?.role === "ADMIN" && (
                    <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        onClick={() => navigate("/blog/add-new")}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="mt-6 px-6 py-2.5 rounded-full text-white bg-gradient-to-r from-blue-600 to-purple-600 shadow-md"
                    >
                        + Write a new post
                    </motion.button>
                )}
            </div>

            {/* Loading */}
            {isLoading && (
                <p className="mt-16 text-center text-gray-400">
                    Loading posts...
                </p>
            )}

            {/* Empty */}
            {!isLoading && blogs.length === 0 && (
                <p className="mt-16 text-center text-gray-500">
                    No posts published yet. Check back soon!
                </p>
            )}

            {/* Grid */}
            {!isLoading && blogs.length > 0 && (
                <div className="mt-16 max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-2">
                    {blogs.map((blog, index) => (
                        <motion.div
                            key={blog._id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.05 }}
                            whileHover={{ y: -4 }}
                            onClick={() => navigate(`/blog/${blog._id}`)}
                            className="cursor-pointer rounded-2xl overflow-hidden border border-gray-200 bg-white/80 backdrop-blur-sm shadow-md"
                        >
                            {blog.coverImage ? (
                                <img
                                    src={blog.coverImage}
                                    alt={blog.title}
                                    className="w-full aspect-video object-cover"
                                />
                            ) : (
                                <div className="w-full aspect-video bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-4xl">
                                    📝
                                </div>
                            )}

                            <div className="p-5">
                                {blog.category && (
                                    <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                                        {blog.category}
                                    </span>
                                )}

                                <h3 className="mt-3 font-semibold text-lg line-clamp-2">
                                    {blog.title}
                                </h3>

                                <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
                                    <span>{blog.createdBy?.name || "Imagify"}</span>
                                    <span>
                                        {new Date(blog.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Blog;