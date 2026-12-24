import React from "react";
import { motion } from "framer-motion";

const values = [
    {
        icon: "🚀",
        title: "Move Fast, Build Thoughtfully",
        description:
            "We ship quickly, but never at the expense of quality or trust.",
    },
    {
        icon: "🤝",
        title: "Creators First",
        description:
            "Every feature starts with one question: does this make creating easier?",
    },
    {
        icon: "🌍",
        title: "Open to Everyone",
        description:
            "No design background required — if you can describe it, you can create it.",
    },
];

const About = () => {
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
                    👋 About Imagify
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="mt-6 text-4xl sm:text-5xl font-bold"
                >
                    We believe anyone can be a{" "}
                    <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        visual creator
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-5 text-gray-600 text-lg leading-relaxed"
                >
                    Imagify started with a simple idea: turning words into images
                    shouldn't require design skills, expensive software, or a
                    steep learning curve. Just describe what you're imagining,
                    and let AI do the rest.
                </motion.p>
            </div>

            {/* Stats */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="mt-16 flex flex-wrap justify-center gap-10"
            >
                <div className="text-center">
                    <h3 className="text-3xl font-bold">1M+</h3>
                    <p className="text-gray-500">Images Generated</p>
                </div>
                <div className="text-center">
                    <h3 className="text-3xl font-bold">50K+</h3>
                    <p className="text-gray-500">Active Users</p>
                </div>
                <div className="text-center">
                    <h3 className="text-3xl font-bold">99.9%</h3>
                    <p className="text-gray-500">Uptime</p>
                </div>
            </motion.div>

            {/* Values */}
            <div className="mt-20 max-w-5xl mx-auto px-2">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-2xl sm:text-3xl font-bold text-center"
                >
                    What we care about
                </motion.h2>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {values.map((value, index) => (
                        <motion.div
                            key={value.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm shadow-md p-6 text-center"
                        >
                            <div className="text-3xl">{value.icon}</div>
                            <h3 className="mt-4 font-semibold">
                                {value.title}
                            </h3>
                            <p className="mt-2 text-gray-600 text-sm leading-relaxed">
                                {value.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default About;