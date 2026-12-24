import React, { useContext } from "react";
import { assets } from "../assets/assets";
import { motion } from "framer-motion";
import { AppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

const images = [
    assets.sample_img_1,
    assets.sample_img_2,
    assets.sample_img_1,
    assets.sample_img_2,
    assets.sample_img_1,
    assets.sample_img_2,
];

const Header = () => {
    const { user, setShowLogin } = useContext(AppContext);
    const navigate = useNavigate();

    const onClickHandler = () => {
        if (user) {
            navigate("/result");
        } else {
            setShowLogin(true);
        }
    };

    return (
        <div className="relative flex flex-col items-center justify-center text-center my-20 px-4 overflow-hidden">

            {/* Background Effects */}
            <div className="absolute inset-0 -z-10 overflow-hidden">

                <motion.div
                    animate={{
                        y: [0, -30, 0],
                        x: [0, 15, 0],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute top-10 left-10 w-72 h-72 bg-blue-200 rounded-full blur-3xl opacity-30"
                />

                <motion.div
                    animate={{
                        y: [0, 30, 0],
                        x: [0, -15, 0],
                    }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute bottom-10 right-10 w-72 h-72 bg-purple-200 rounded-full blur-3xl opacity-30"
                />

                {/* Floating Stars */}
                <motion.img
                    src={assets.star_icon}
                    alt=""
                    animate={{
                        y: [0, -20, 0],
                        rotate: [0, 10, 0],
                    }}
                    transition={{
                        duration: 4,
                        repeat: Infinity,
                    }}
                    className="absolute top-40 left-20 w-6 opacity-50"
                />

                <motion.img
                    src={assets.star_icon}
                    alt=""
                    animate={{
                        y: [0, 20, 0],
                        rotate: [0, -10, 0],
                    }}
                    transition={{
                        duration: 5,
                        repeat: Infinity,
                    }}
                    className="absolute top-52 right-24 w-5 opacity-50"
                />
            </div>

            {/* Badge */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-6 py-2 rounded-full border border-neutral-200 shadow-md"
            >
                <p className="text-sm font-medium text-stone-600">
                    Best AI Text-to-Image Generator
                </p>

                <img
                    src={assets.star_icon}
                    alt="star"
                    className="w-4 h-4"
                />
            </motion.div>

            {/* Heading */}
            <motion.h1
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    duration: 0.7,
                    delay: 0.2,
                }}
                className="mt-8 text-4xl sm:text-6xl lg:text-7xl font-bold max-w-5xl leading-tight"
            >
                Turn your{" "}
                <span className="bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    text into images
                </span>{" "}
                in seconds.
            </motion.h1>

            {/* Description */}
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                    duration: 0.8,
                    delay: 0.4,
                }}
                className="mt-6 max-w-2xl text-gray-600 text-base sm:text-lg leading-relaxed"
            >
                Create stunning AI-generated images from simple text prompts.
                Transform your imagination into high-quality visuals instantly,
                with no design skills required.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    duration: 0.6,
                    delay: 0.6,
                }}
                className="mt-8 flex flex-col sm:flex-row gap-4"
            >
                <motion.button
                    onClick={onClickHandler}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    animate={{
                        boxShadow: [
                            "0 0 0px rgba(37,99,235,.4)",
                            "0 0 25px rgba(37,99,235,.5)",
                            "0 0 0px rgba(37,99,235,.4)",
                        ],
                    }}
                    transition={{
                        boxShadow: {
                            duration: 2,
                            repeat: Infinity,
                        },
                    }}
                    className="
            flex items-center justify-center gap-2
            px-8 py-3
            rounded-full
            text-white
            bg-linear-to-r
            from-blue-600
            to-purple-600
            shadow-lg
          "
                >
                    Generate Image

                    <img
                        src={assets.star_group}
                        alt=""
                        className="w-5 h-5"
                    />
                </motion.button>

                <motion.button
                    onClick={() => navigate("/gallery")}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-3 border border-gray-300 rounded-full hover:bg-gray-100 transition-all duration-300"
                >
                    Explore Gallery
                </motion.button>
            </motion.div>

            {/* Social Proof */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-8"
            >
                <motion.p
                    animate={{
                        opacity: [0.6, 1, 0.6],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                    }}
                    className="text-sm text-gray-500"
                >
                    Trusted by 10,000+ creators worldwide
                </motion.p>
            </motion.div>

            {/* Gallery */}
            <div className="relative mt-12 max-w-full overflow-hidden">

                <div className="absolute left-0 top-0 h-full w-16 bg-linear-to-r from-white to-transparent z-10" />

                <motion.div
                    animate={{
                        x: [0, -300],
                    }}
                    transition={{
                        duration: 15,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "linear",
                    }}
                    className="flex gap-4"
                >
                    {[...images, ...images].map((img, index) => (
                        <motion.img
                            key={index}
                            whileHover={{
                                scale: 1.15,
                                rotate: index % 2 === 0 ? 4 : -4,
                            }}
                            src={img}
                            alt=""
                            className="w-24 h-24 md:w-28 md:h-28 rounded-xl object-cover shadow-lg cursor-pointer"
                        />
                    ))}
                </motion.div>

                <div className="absolute right-0 top-0 h-full w-16 bg-linear-to-l from-white to-transparent z-10" />
            </div>

            {/* Caption */}
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-6 text-gray-500 font-medium"
            >
                Generated images from Imagify
            </motion.p>

            {/* Stats */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="mt-14 flex flex-wrap justify-center gap-10"
            >
                <div>
                    <h3 className="text-3xl font-bold">1M+</h3>
                    <p className="text-gray-500">Images Generated</p>
                </div>

                <div>
                    <h3 className="text-3xl font-bold">50K+</h3>
                    <p className="text-gray-500">Active Users</p>
                </div>

                <div>
                    <h3 className="text-3xl font-bold">99.9%</h3>
                    <p className="text-gray-500">Uptime</p>
                </div>
            </motion.div>

        </div>
    );
};

export default Header;