import React from "react";
import { testimonialsData } from "../assets/assets";
import { motion } from "framer-motion";

const containerVariants = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.15,
        },
    },
};

const cardVariants = {
    hidden: {
        opacity: 0,
        y: 40,
    },
    show: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.6,
        },
    },
};

const Testimonials = () => {
    return (
        <section className="relative my-28 px-4 overflow-hidden">

            {/* Background Effects */}
            <div className="absolute inset-0 -z-10">

                <motion.div
                    animate={{
                        x: [0, 30, 0],
                        y: [0, -20, 0],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute top-10 left-10 w-72 h-72 bg-blue-100 rounded-full blur-3xl opacity-20"
                />

                <motion.div
                    animate={{
                        x: [0, -30, 0],
                        y: [0, 20, 0],
                    }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute bottom-10 right-10 w-72 h-72 bg-purple-100 rounded-full blur-3xl opacity-20"
                />

            </div>

            {/* Section Header */}
            <div className="text-center mb-16">

                <motion.div
                    initial={{ opacity: 0, y: -15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-5 py-2 rounded-full border border-gray-200 shadow-md"
                >
                    ⭐ User Reviews
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mt-6 text-3xl sm:text-5xl font-bold"
                >
                    Customer Testimonials
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="mt-4 text-gray-500 text-lg"
                >
                    What Our Users Are Saying
                </motion.p>

            </div>

            {/* Testimonials Grid */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto"
            >
                {testimonialsData.map((testimonial, index) => (
                    <motion.div
                        key={index}
                        variants={cardVariants}
                        whileHover={{
                            y: -8,
                            scale: 1.02,
                        }}
                        className="
                            group
                            bg-white/80
                            backdrop-blur-md
                            rounded-3xl
                            p-7
                            border
                            border-gray-200
                            shadow-md
                            hover:shadow-2xl
                            transition-all
                            duration-300
                        "
                    >
                        {/* User Info */}
                        <div className="flex items-center gap-4">

                            <motion.img
                                whileHover={{ scale: 1.1 }}
                                src={testimonial.image}
                                alt={testimonial.name}
                                className="
                                    w-14
                                    h-14
                                    rounded-full
                                    object-cover
                                    border-2
                                    border-white
                                    shadow-sm
                                "
                            />

                            <div>
                                <h3 className="font-semibold text-lg text-gray-800">
                                    {testimonial.name}
                                </h3>

                                <p className="text-gray-500 text-sm">
                                    {testimonial.role}
                                </p>
                            </div>

                        </div>

                        {/* Rating */}
                        <motion.div
                            animate={{
                                opacity: [0.8, 1, 0.8],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                            }}
                            className="flex gap-1 mt-5 text-yellow-400 text-lg"
                        >
                            ⭐⭐⭐⭐⭐
                        </motion.div>

                        {/* Review */}
                        <p className="mt-5 text-gray-600 leading-7">
                            "{testimonial.text}"
                        </p>

                        {/* Quote Icon */}
                        <div className="mt-6 text-5xl text-gray-100 font-serif group-hover:text-blue-100 transition-all">
                            "
                        </div>

                    </motion.div>
                ))}
            </motion.div>

            {/* Bottom Stats */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="mt-16 flex flex-wrap justify-center gap-12 text-center"
            >
                <div>
                    <h3 className="text-3xl font-bold">10K+</h3>
                    <p className="text-gray-500">Happy Creators</p>
                </div>

                <div>
                    <h3 className="text-3xl font-bold">4.9/5</h3>
                    <p className="text-gray-500">Average Rating</p>
                </div>

                <div>
                    <h3 className="text-3xl font-bold">1M+</h3>
                    <p className="text-gray-500">Images Generated</p>
                </div>
            </motion.div>

        </section>
    );
};

export default Testimonials;