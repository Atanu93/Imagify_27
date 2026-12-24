import React, { useContext } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const features = [
    {
        icon: "⚡",
        title: "Lightning-Fast Generation",
        description:
            "Get high-quality images in seconds, not minutes. Our optimized pipeline turns your prompt into a finished visual almost instantly.",
    },
    {
        icon: "🎨",
        title: "Creative Freedom",
        description:
            "From photorealistic scenes to whimsical illustrations, describe anything you can imagine and watch it come to life.",
    },
    {
        icon: "🖼️",
        title: "Personal Gallery",
        description:
            "Every image you generate is automatically saved to your private gallery, so you never lose a creation.",
    },
    {
        icon: "🔒",
        title: "Secure & Private",
        description:
            "Your prompts and images are tied to your account only — never shared without your permission.",
    },
    {
        icon: "💳",
        title: "Flexible Credits",
        description:
            "Pay only for what you use with simple, transparent credit packages — no confusing subscriptions.",
    },
    {
        icon: "📥",
        title: "Instant Downloads",
        description:
            "Download any generated image in full resolution, ready to use in your projects right away.",
    },
];

const Features = () => {
    const navigate = useNavigate();
    const { user, setShowLogin } = useContext(AppContext);

    const onGenerateClick = () => {
        if (user) {
            navigate("/result");
        } else {
            setShowLogin(true);
        }
    };

    return (
        <div className="py-16 relative">

            {/* Background Effects */}
            <div className="absolute -z-10 top-0 left-10 w-72 h-72 bg-blue-100 rounded-full blur-3xl opacity-30" />
            <div className="absolute -z-10 top-40 right-10 w-72 h-72 bg-purple-100 rounded-full blur-3xl opacity-30" />

            {/* Hero */}
            <div className="text-center max-w-3xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-5 py-2 rounded-full border border-gray-200 shadow-md"
                >
                    ✨ Built for creators
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="mt-6 text-4xl sm:text-5xl font-bold"
                >
                    Everything you need to{" "}
                    <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        create
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-5 text-gray-600 text-lg"
                >
                    Imagify combines speed, quality, and simplicity so you can go
                    from idea to image without any friction.
                </motion.p>
            </div>

            {/* Feature Grid */}
            <div className="mt-16 max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-2">
                {features.map((feature, index) => (
                    <motion.div
                        key={feature.title}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                        whileHover={{ y: -4 }}
                        className="rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm shadow-md p-6"
                    >
                        <div className="text-3xl">{feature.icon}</div>
                        <h3 className="mt-4 font-semibold text-lg">
                            {feature.title}
                        </h3>
                        <p className="mt-2 text-gray-600 text-sm leading-relaxed">
                            {feature.description}
                        </p>
                    </motion.div>
                ))}
            </div>

            {/* CTA */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="mt-20 text-center"
            >
                <motion.button
                    onClick={onGenerateClick}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-3 rounded-full text-white bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg"
                >
                    Try it yourself
                </motion.button>
            </motion.div>
        </div>
    );
};

export default Features;