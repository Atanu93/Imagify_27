import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AppContext } from "../context/AppContext";

const Gallery = () => {
    const {
        token,
        history,
        isLoadingHistory,
        loadHistory,
        setShowLogin,
    } = useContext(AppContext);

    const navigate = useNavigate();

    useEffect(() => {
        loadHistory();
    }, [loadHistory]);

    return (
        <section className="relative min-h-[75vh] overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
            {/* ================= BACKGROUND GLOW ================= */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl" />

                <div className="absolute -left-32 top-1/2 h-72 w-72 rounded-full bg-purple-500/10 blur-3xl" />

                <div className="absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-pink-500/10 blur-3xl" />
            </div>

            {/* ================= HEADER ================= */}
            <motion.div
                initial={{ opacity: 0, y: -25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mx-auto max-w-3xl text-center"
            >
                {/* Badge */}
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gray-200/70 bg-white/60 px-4 py-2 text-sm font-medium text-gray-600 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />

                    Your Creative Space
                </div>

                {/* Heading */}
                <h1 className="bg-linear-to-r from-gray-900 via-blue-700 to-purple-700 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl md:text-5xl">
                    Your Generation History
                </h1>

                {/* Description */}
                <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-gray-500 sm:text-base dark:text-gray-400">
                    Every image you've created with Imagify, beautifully
                    collected in one place.
                </p>
            </motion.div>

            {/* ================= LOADING STATE ================= */}
            {isLoadingHistory && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4"
                >
                    {Array.from({ length: 8 }).map((_, index) => (
                        <div
                            key={index}
                            className="overflow-hidden rounded-2xl border border-gray-200/70 bg-white/60 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5"
                        >
                            {/* Image Skeleton */}
                            <div className="aspect-square animate-pulse bg-gray-200/70 dark:bg-white/10" />

                            {/* Text Skeleton */}
                            <div className="space-y-3 p-4">
                                <div className="h-3 w-4/5 animate-pulse rounded-full bg-gray-200 dark:bg-white/10" />

                                <div className="h-3 w-2/5 animate-pulse rounded-full bg-gray-200 dark:bg-white/10" />
                            </div>
                        </div>
                    ))}
                </motion.div>
            )}

            {/* ================= EMPTY STATE ================= */}
            {!isLoadingHistory && history.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="mx-auto mt-16 flex max-w-lg flex-col items-center rounded-3xl border border-gray-200/70 bg-white/60 px-6 py-14 text-center shadow-xl shadow-gray-200/30 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:shadow-none"
                >
                    {/* Empty Icon */}
                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500/10 to-purple-500/10">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="h-10 w-10 text-blue-600"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008H14.25V8.25Z"
                            />
                        </svg>
                    </div>

                    {/* Empty Heading */}
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                        Your gallery is empty
                    </h2>

                    {/* Empty Description */}
                    <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500 dark:text-gray-400">
                        Turn your imagination into reality and your creations
                        will appear here.
                    </p>

                    {/* Generate Button */}
                    <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate("/result")}
                        className="mt-7 rounded-full bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:shadow-xl hover:shadow-purple-500/20"
                    >
                        ✨ Generate your first image
                    </motion.button>
                </motion.div>
            )}

            {/* ================= GALLERY ================= */}
            {!isLoadingHistory && history.length > 0 && (
                <motion.div
                    initial="hidden"
                    animate="show"
                    variants={{
                        hidden: {},
                        show: {
                            transition: {
                                staggerChildren: 0.08,
                            },
                        },
                    }}
                    className="mx-auto mt-12 grid max-w-7xl grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5"
                >
                    {history.map((item) => (
                        <motion.div
                            key={item._id}
                            variants={{
                                hidden: {
                                    opacity: 0,
                                    y: 20,
                                },

                                show: {
                                    opacity: 1,
                                    y: 0,
                                },
                            }}
                            whileHover={{
                                y: -6,
                                scale: 1.02,
                            }}
                            transition={{
                                type: "spring",
                                stiffness: 300,
                                damping: 20,
                            }}
                            className="group relative overflow-hidden rounded-2xl border border-gray-200/70 bg-white/70 shadow-md shadow-gray-200/30 backdrop-blur-xl transition-shadow duration-300 hover:shadow-2xl hover:shadow-blue-500/10 dark:border-white/10 dark:bg-white/5 dark:shadow-none"
                        >
                            {/* ================= IMAGE ================= */}
                            <div className="relative aspect-square overflow-hidden">
                                <img
                                    src={item.imageUrl}
                                    alt={item.prompt}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                />

                                {/* Dark Gradient Overlay */}
                                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                                {/* ================= VIEW CREATION BUTTON ================= */}
                                <div className="absolute inset-x-0 bottom-0 flex justify-center p-4 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            window.open(
                                                item.imageUrl,
                                                "_blank",
                                                "noopener,noreferrer"
                                            )
                                        }
                                        className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/20 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-white/30 active:scale-95"
                                    >
                                        {/* Eye Icon */}
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth={1.8}
                                            stroke="currentColor"
                                            className="h-4 w-4"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12 18 18.75 12 18.75 2.25 12 2.25 12Z"
                                            />

                                            <circle
                                                cx="12"
                                                cy="12"
                                                r="2.5"
                                            />
                                        </svg>

                                        View Creation
                                    </button>
                                </div>
                            </div>

                            {/* ================= CARD DETAILS ================= */}
                            <div className="p-3 sm:p-4">
                                {/* Prompt */}
                                <p className="line-clamp-2 text-xs font-medium leading-5 text-gray-700 sm:text-sm dark:text-gray-200">
                                    {item.prompt}
                                </p>

                                {/* Date */}
                                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-400 sm:text-xs">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.5}
                                        stroke="currentColor"
                                        className="h-3.5 w-3.5"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 6v6l4 2"
                                        />

                                        <circle
                                            cx="12"
                                            cy="12"
                                            r="9"
                                        />
                                    </svg>

                                    {new Date(
                                        item.createdAt
                                    ).toLocaleDateString()}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            )}
        </section>
    );
};

export default Gallery;