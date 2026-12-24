import React from "react";
import { stepsData } from "../assets/assets";
import { motion } from "framer-motion";

const containerVariants = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.2,
        },
    },
};

const cardVariants = {
    hidden: {
        opacity: 0,
        y: 50,
    },
    show: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.6,
            ease: "easeOut",
        },
    },
};

const Steps = () => {
    return (
        <section className="relative flex flex-col items-center justify-center my-28 px-4 overflow-hidden">

            {/* Background Blur Effects */}
            <div className="absolute inset-0 -z-10 overflow-hidden">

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

            {/* Badge */}
            <motion.div
                initial={{ opacity: 0, y: -15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-5 py-2 rounded-full border border-gray-200 shadow-md"
            >
                ✨ Simple Process
            </motion.div>

            {/* Heading */}
            <motion.h1
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="mt-6 text-3xl sm:text-5xl font-bold text-center"
            >
                How It Works
            </motion.h1>

            <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-gray-500 text-lg mt-4 text-center max-w-2xl"
            >
                Transform your words into stunning AI-generated images in three simple steps.
            </motion.p>

            {/* Steps */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="mt-16 w-full max-w-5xl space-y-6"
            >
                {stepsData.map((item, index) => (
                    <motion.div
                        key={index}
                        variants={cardVariants}
                        whileHover={{
                            y: -6,
                            scale: 1.02,
                        }}
                        className="
                            group
                            flex
                            items-center
                            gap-6
                            bg-white/80
                            backdrop-blur-md
                            p-6
                            rounded-3xl
                            border
                            border-gray-200
                            shadow-md
                            hover:shadow-2xl
                            transition-all
                            duration-300
                        "
                    >
                        {/* Icon */}
                        <motion.div
                            whileHover={{ rotate: 10 }}
                            className="shrink-0"
                        >
                            <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-blue-50 group-hover:bg-blue-100 transition-all">
                                <img
                                    src={item.icon}
                                    alt={item.title}
                                    className="w-8 h-8"
                                />
                            </div>
                        </motion.div>

                        {/* Content */}
                        <div className="flex-1">
                            <h2 className="text-xl font-semibold text-gray-800">
                                {item.title}
                            </h2>

                            <p className="text-gray-600 mt-2 leading-relaxed">
                                {item.description}
                            </p>
                        </div>

                        {/* Step Number */}
                        <motion.div
                            whileHover={{ scale: 1.15 }}
                            className="hidden sm:flex items-center justify-center"
                        >
                            <span className="text-5xl font-bold text-gray-100 group-hover:text-blue-100 transition-all duration-300">
                                0{index + 1}
                            </span>
                        </motion.div>
                    </motion.div>
                ))}
            </motion.div>

            {/* Bottom Text */}
            <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                className="mt-10 text-gray-500 text-center"
            >
                Generate stunning visuals in seconds with Imagify AI ✨
            </motion.p>

        </section>
    );
};

export default Steps;
