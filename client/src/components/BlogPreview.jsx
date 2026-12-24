import React, {
    memo,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { AppContext } from "../context/AppContext";

const MAX_PREVIEW_BLOGS = 3;

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});

const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
        ? ""
        : dateFormatter.format(parsedDate);
};

/* --------------------------------------------------
   Blog Card
-------------------------------------------------- */

const BlogCard = memo(({ blog, index, onClick }) => {
    const handleClick = () => {
        onClick(blog._id);
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleClick();
        }
    };

    return (
        <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{
                duration: 0.4,
                delay: index * 0.08,
            }}
            whileHover={{ y: -4 }}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label={`Read ${blog.title}`}
            className="
                group
                cursor-pointer
                overflow-hidden
                rounded-2xl
                border border-gray-200
                bg-white/80
                backdrop-blur-sm
                shadow-md
                transition-shadow
                hover:shadow-xl
                focus:outline-none
                focus:ring-2
                focus:ring-blue-500
                focus:ring-offset-2
            "
        >
            {/* Cover Image */}
            {blog.coverImage ? (
                <img
                    src={blog.coverImage}
                    alt={blog.title || "Blog cover"}
                    loading="lazy"
                    decoding="async"
                    className="
                        aspect-video
                        w-full
                        object-cover
                        transition-transform
                        duration-500
                        group-hover:scale-105
                    "
                />
            ) : (
                <div
                    aria-hidden="true"
                    className="
                        flex
                        aspect-video
                        w-full
                        items-center
                        justify-center
                        bg-gradient-to-br
                        from-blue-100
                        to-purple-100
                        text-4xl
                    "
                >
                    📝
                </div>
            )}

            {/* Content */}
            <div className="p-5">
                {blog.category && (
                    <span
                        className="
                            inline-block
                            rounded-full
                            bg-blue-50
                            px-2.5
                            py-1
                            text-xs
                            font-medium
                            text-blue-600
                        "
                    >
                        {blog.category}
                    </span>
                )}

                <h3 className="mt-3 line-clamp-2 text-lg font-semibold">
                    {blog.title || "Untitled post"}
                </h3>

                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-gray-400">
                    <span className="truncate">
                        {blog.createdBy?.name || "Imagify"}
                    </span>

                    <time dateTime={blog.createdAt}>
                        {formatDate(blog.createdAt)}
                    </time>
                </div>
            </div>
        </motion.article>
    );
});

BlogCard.displayName = "BlogCard";

/* --------------------------------------------------
   Blog Preview
-------------------------------------------------- */

const BlogPreview = () => {
    const navigate = useNavigate();
    const { backendUrl } = useContext(AppContext);

    const [blogs, setBlogs] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const loadBlogs = useCallback(
        async (signal) => {
            if (!backendUrl) {
                setBlogs([]);
                setIsLoading(false);
                return;
            }

            setIsLoading(true);

            try {
                const { data } = await axios.get(
                    `${backendUrl}/api/blog`,
                    {
                        params: {
                            limit: MAX_PREVIEW_BLOGS,
                        },
                        timeout: 15000,
                        signal,
                    }
                );

                if (data?.success) {
                    setBlogs(
                        Array.isArray(data.blogs)
                            ? data.blogs.slice(0, MAX_PREVIEW_BLOGS)
                            : []
                    );
                } else {
                    setBlogs([]);
                }
            } catch (error) {
                // Ignore cancelled requests
                if (axios.isCancel(error)) return;

                console.error(
                    "Load Blog Preview Error:",
                    error.response?.data || error.message
                );

                setBlogs([]);
            } finally {
                if (!signal.aborted) {
                    setIsLoading(false);
                }
            }
        },
        [backendUrl]
    );

    useEffect(() => {
        const controller = new AbortController();

        loadBlogs(controller.signal);

        return () => {
            controller.abort();
        };
    }, [loadBlogs]);

    const handleBlogClick = useCallback(
        (blogId) => {
            navigate(`/blog/${blogId}`);
        },
        [navigate]
    );

    const handleViewAll = useCallback(() => {
        navigate("/blog");
    }, [navigate]);

    // Don't render an empty section
    if (isLoading || blogs.length === 0) {
        return null;
    }

    return (
        <section
            aria-labelledby="latest-blog-heading"
            className="relative my-28 px-2"
        >
            {/* Background Effects */}
            <div
                aria-hidden="true"
                className="
                    absolute
                    -z-10
                    left-10
                    top-0
                    h-72
                    w-72
                    rounded-full
                    bg-blue-100
                    opacity-20
                    blur-3xl
                "
            />

            <div
                aria-hidden="true"
                className="
                    absolute
                    -z-10
                    bottom-0
                    right-10
                    h-72
                    w-72
                    rounded-full
                    bg-purple-100
                    opacity-20
                    blur-3xl
                "
            />

            {/* Heading */}
            <header className="mb-14 text-center">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="
                        inline-flex
                        items-center
                        gap-2
                        rounded-full
                        border
                        border-gray-200
                        bg-white/80
                        px-5
                        py-2
                        shadow-md
                        backdrop-blur-sm
                    "
                >
                    📝 From the blog
                </motion.div>

                <motion.h2
                    id="latest-blog-heading"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="mt-6 text-3xl font-bold sm:text-4xl"
                >
                    Latest stories & updates
                </motion.h2>
            </header>

            {/* Blog Cards */}
            <div
                className="
                    mx-auto
                    grid
                    max-w-6xl
                    grid-cols-1
                    gap-6
                    sm:grid-cols-2
                    lg:grid-cols-3
                "
            >
                {blogs.map((blog, index) => (
                    <BlogCard
                        key={blog._id}
                        blog={blog}
                        index={index}
                        onClick={handleBlogClick}
                    />
                ))}
            </div>

            {/* CTA */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="mt-12 text-center"
            >
                <motion.button
                    type="button"
                    onClick={handleViewAll}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="
                        rounded-full
                        border
                        border-gray-300
                        px-8
                        py-3
                        transition-all
                        duration-300
                        hover:bg-gray-100
                        focus:outline-none
                        focus:ring-2
                        focus:ring-blue-500
                        focus:ring-offset-2
                    "
                >
                    View all posts
                </motion.button>
            </motion.div>
        </section>
    );
};

export default memo(BlogPreview);