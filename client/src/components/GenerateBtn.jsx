import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AppContext } from "../context/AppContext";

const TOOLS = [
    { icon: "🎭", title: "Characters", text: "Create characters you can reuse in your stories.", path: "/characters" },
    { icon: "📖", title: "Storyboard", text: "Turn a story idea into illustrated scenes.", path: "/storyboard" },
    { icon: "🖼️", title: "My Gallery", text: "Find the images you have generated.", path: "/gallery" },
];

const GenerateBtn = () => {
    const navigate = useNavigate();
    const { user, setShowLogin } = useContext(AppContext);

    const open = (path) => (user ? navigate(path) : setShowLogin(true));

    return (
        <section className="my-28 px-4 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold">
                Do more with{" "}
                <span className="bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Imagify
                </span>
            </h2>
            <p className="mt-4 text-gray-500">Go beyond a single image.</p>

            <div className="mt-12 max-w-5xl mx-auto grid gap-6 sm:grid-cols-3">
                {TOOLS.map(({ icon, title, text, path }) => (
                    <motion.button
                        type="button"
                        key={title}
                        onClick={() => open(path)}
                        whileHover={{ y: -6 }}
                        className="rounded-2xl border border-gray-200 bg-white/80 p-8 shadow-md cursor-pointer"
                    >
                        <span className="block text-4xl">{icon}</span>
                        <span className="mt-4 block text-lg font-semibold">{title}</span>
                        <span className="mt-2 block text-sm text-gray-500">{text}</span>
                    </motion.button>
                ))}
            </div>

            <motion.button
                type="button"
                onClick={() => open("/result")}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-12 px-10 py-3 rounded-full text-white bg-linear-to-r from-blue-600 to-purple-600 shadow-md"
            >
                Generate Image ✨
            </motion.button>
        </section>
    );
};

export default GenerateBtn;