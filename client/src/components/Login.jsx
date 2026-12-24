import React, { useContext, useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { toast } from "react-toastify";

import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";

const Login = () => {
    // Login is the default screen
    const [state, setState] = useState("Login");
    const [showPassword, setShowPassword] = useState(false);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const {
        setShowLogin,
        backendUrl,
        setToken,
        setUser,
    } = useContext(AppContext);

    // Submit Login / Signup
    const onSubmitHandler = async (e) => {
        e.preventDefault();

        // Registration validation
        if (state === "Sign Up") {
            const normalizedName = name.trim();
            const normalizedEmail = email.trim().toLowerCase();

            if (!normalizedName || normalizedName.length > 100) {
                toast.error("Please enter a valid name (maximum 100 characters).");
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (
                normalizedEmail.length > 254 ||
                !emailRegex.test(normalizedEmail)
            ) {
                toast.error("Please enter a valid email address.");
                return;
            }

            if (password.length < 8) {
                toast.error("Password must be at least 8 characters long.");
                return;
            }

            if (new TextEncoder().encode(password).length > 72) {
                toast.error("Password cannot exceed 72 UTF-8 bytes.");
                return;
            }
        }

        try {
            const endpoint =
                state === "Login"
                    ? "/api/user/login"
                    : "/api/user/register";

            const payload =
                state === "Login"
                    ? {
                        email,
                        password,
                    }
                    : {
                        name: name.trim(),
                        email: email.trim().toLowerCase(),
                        password,
                    };

            const { data } = await axios.post(
                `${backendUrl}${endpoint}`,
                payload
            );

            if (!data.success) {
                toast.error(data.message);
                return;
            }

            // Save token
            localStorage.setItem("token", data.token);

            // Update global state
            setToken(data.token);
            setUser(data.user);

            // Close login modal
            setShowLogin(false);

            // Clear form
            setName("");
            setEmail("");
            setPassword("");
        } catch (error) {
            console.error("Authentication Error:", error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Something went wrong"
            );
        }
    };

    // Prevent background scrolling while modal is open
    useEffect(() => {
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = "unset";
        };
    }, []);

    // Switch Login <-> Sign Up
    const toggleAuthState = () => {
        setState((prevState) =>
            prevState === "Login" ? "Sign Up" : "Login"
        );

        // Clear form when switching
        setName("");
        setEmail("");
        setPassword("");
        setShowPassword(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowLogin(false)}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 px-4 backdrop-blur-md"
        >
            {/* Background Blobs */}
            <div className="absolute inset-0 overflow-hidden">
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
                    className="absolute left-20 top-20 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl"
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
                    className="absolute bottom-20 right-20 h-72 w-72 rounded-full bg-purple-400/20 blur-3xl"
                />
            </div>

            {/* Login / Signup Form */}
            <motion.form
                onSubmit={onSubmitHandler}
                onClick={(e) => e.stopPropagation()}
                initial={{
                    opacity: 0,
                    scale: 0.9,
                    y: 40,
                }}
                animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                }}
                transition={{
                    duration: 0.4,
                }}
                className="relative w-full max-w-md rounded-4xl border border-white bg-white/90 p-8 shadow-2xl backdrop-blur-xl"
            >
                {/* Close Button */}
                <button
                    type="button"
                    onClick={() => setShowLogin(false)}
                    className="absolute right-5 top-5 transition hover:scale-110"
                >
                    <img
                        src={assets.cross_icon}
                        alt="Close"
                        className="w-4"
                    />
                </button>

                {/* Logo */}
                <div className="flex justify-center">
                    <motion.img
                        animate={{
                            y: [0, -8, 0],
                        }}
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                        }}
                        src={assets.logo_icon}
                        alt="Imagify"
                        className="w-16"
                    />
                </div>

                {/* Heading */}
                <h1 className="mt-6 text-center text-3xl font-bold">
                    {state}
                </h1>

                {/* Description */}
                <p className="mt-2 text-center text-gray-500">
                    {state === "Sign Up"
                        ? "Create your account and start generating AI images."
                        : "Welcome back! Please sign in to continue."}
                </p>

                {/* Name - Only for Signup */}
                {state === "Sign Up" && (
                    <div className="mt-8">
                        <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 transition-all focus-within:border-blue-500 focus-within:shadow-md">
                            <img
                                src={assets.profile_icon}
                                alt="Name"
                                className="w-5"
                            />

                            <input
                                type="text"
                                placeholder="Full Name"
                                value={name}
                                onChange={(e) =>
                                    setName(e.target.value)
                                }
                                className="w-full bg-transparent outline-none"
                                required
                            />
                        </div>
                    </div>
                )}

                {/* Email */}
                <div className="mt-8">
                    <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 transition-all focus-within:border-blue-500 focus-within:shadow-md">
                        <img
                            src={assets.email_icon}
                            alt="Email"
                            className="w-5"
                        />

                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            className="w-full bg-transparent outline-none"
                            required
                        />
                    </div>
                </div>

                {/* Password */}
                <div className="mt-4">
                    <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 transition-all focus-within:border-blue-500 focus-within:shadow-md">
                        <img
                            src={assets.lock_icon}
                            alt="Password"
                            className="w-5"
                        />

                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            className="w-full bg-transparent outline-none"
                            required
                        />

                        <button
                            type="button"
                            onClick={() =>
                                setShowPassword((prev) => !prev)
                            }
                            className="text-xs text-gray-500"
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>

                {/* Forgot Password */}
                {state === "Login" && (
                    <div className="mt-3 text-right">
                        <button
                            type="button"
                            className="text-sm text-blue-600 hover:underline"
                        >
                            Forgot Password?
                        </button>
                    </div>
                )}

                {/* Submit Button */}
                <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="mt-6 w-full rounded-xl bg-linear-to-r from-blue-600 to-purple-600 py-3 font-medium text-white shadow-lg"
                >
                    {state}
                </motion.button>

                {/* Login / Signup Toggle */}
                <p className="mt-6 text-center text-gray-500">
                    {state === "Sign Up"
                        ? "Already have an account?"
                        : "Don't have an account?"}

                    <button
                        type="button"
                        onClick={toggleAuthState}
                        className="ml-2 font-medium text-blue-600 hover:underline"
                    >
                        {state === "Sign Up"
                            ? "Login"
                            : "Sign Up"}
                    </button>
                </p>

                {/* Divider */}
                <div className="my-6 flex items-center gap-3">
                    <div className="h-px flex-1 bg-gray-200" />

                    <span className="text-sm text-gray-400">
                        OR
                    </span>

                    <div className="h-px flex-1 bg-gray-200" />
                </div>

                {/* Google */}
                <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 transition hover:bg-gray-50"
                >
                    Continue with Google
                </motion.button>

                {/* Terms */}
                <p className="mt-6 text-center text-xs text-gray-400">
                    By continuing, you agree to our{" "}
                    <span className="cursor-pointer text-blue-600">
                        Terms of Service
                    </span>{" "}
                    and{" "}
                    <span className="cursor-pointer text-blue-600">
                        Privacy Policy
                    </span>
                </p>
            </motion.form>
        </motion.div>
    );
};

export default Login;