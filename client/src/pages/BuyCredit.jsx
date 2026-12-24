import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { assets, plans } from "../assets/assets";
import { AppContext } from "../context/AppContext";
import { motion } from "framer-motion";
import { toast } from "react-toastify";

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
        y: 50,
    },
    show: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.6,
        },
    },
};

const BuyCredit = () => {
    const {
        user,
        createCheckoutSession,
        loadCreditsData,
        checkTransactionStatus,
    } = useContext(AppContext);

    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    // --------------------------------------------------
    // Track which card is highlighted (hover-driven)
    // Defaults to index 1 ("Advanced") when nothing is hovered
    // --------------------------------------------------
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const defaultHighlightIndex = 1;
    const activeIndex = hoveredIndex !== null ? hoveredIndex : defaultHighlightIndex;

    // --------------------------------------------------
    // Handle redirect back from Stripe Checkout
    // --------------------------------------------------
    useEffect(() => {
        const paymentStatus = searchParams.get("payment");
        const transactionId = searchParams.get("transactionId");

        if (paymentStatus === "success") {
            searchParams.delete("payment");
            searchParams.delete("transactionId");
            setSearchParams(searchParams, { replace: true });

            if (!transactionId) {
                toast.success("Payment successful! Adding your credits…");
                loadCreditsData();
                return;
            }

            let cancelled = false;
            let attempts = 0;
            const maxAttempts = 6; // ~9 seconds total

            const poll = async () => {
                attempts += 1;
                const result = await checkTransactionStatus(transactionId);

                if (cancelled) return;

                if (result?.status === "completed") {
                    await loadCreditsData();
                    toast.success(
                        `${result.credits} credits added to your account!`
                    );
                    navigate("/");
                    return;
                }

                if (attempts < maxAttempts) {
                    setTimeout(poll, 1500);
                } else {
                    toast.success(
                        "Payment received! Your credits will appear shortly."
                    );
                    loadCreditsData();
                }
            };

            poll();

            return () => {
                cancelled = true;
            };
        }

        if (paymentStatus === "cancelled") {
            toast.info("Payment was cancelled.");
            searchParams.delete("payment");
            setSearchParams(searchParams, { replace: true });
        }
    }, [
        searchParams,
        setSearchParams,
        loadCreditsData,
        checkTransactionStatus,
        navigate,
    ]);

    return (
        <section className="relative min-h-screen px-4 py-24 overflow-hidden">

            {/* Background Effects */}
            <div className="absolute inset-0 -z-10">

                <motion.div
                    animate={{
                        x: [0, 40, 0],
                        y: [0, -30, 0],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute top-10 left-10 w-80 h-80 bg-blue-200 rounded-full blur-3xl opacity-20"
                />

                <motion.div
                    animate={{
                        x: [0, -40, 0],
                        y: [0, 30, 0],
                    }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute bottom-10 right-10 w-80 h-80 bg-purple-200 rounded-full blur-3xl opacity-20"
                />

            </div>

            {/* Header */}
            <div className="text-center">

                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="
                        inline-flex
                        items-center
                        px-5
                        py-2
                        rounded-full
                        bg-white/80
                        backdrop-blur-sm
                        border
                        border-gray-200
                        shadow-md
                        text-sm
                        font-medium
                    "
                >
                    ✨ Pricing Plans
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold"
                >
                    Choose the Perfect Plan
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className="mt-4 text-gray-500 max-w-2xl mx-auto"
                >
                    Purchase credits and unlock the power of AI image generation.
                    Choose the plan that best fits your creative workflow.
                </motion.p>

                <p className="mt-5 text-sm font-medium text-amber-600">
                    Test Mode — Payments are simulated. No real money is charged.
                </p>

            </div>

            {/* Pricing Cards */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="
                    max-w-7xl
                    mx-auto
                    mt-20
                    grid
                    grid-cols-1
                    md:grid-cols-2
                    lg:grid-cols-3
                    gap-8
                "
            >
                {plans.map((item, index) => {
                    const isActive = index === activeIndex;

                    return (
                        <motion.div
                            key={index}
                            variants={cardVariants}
                            whileHover={{
                                y: -12,
                                scale: 1.02,
                            }}
                            onMouseEnter={() => setHoveredIndex(index)}
                            onMouseLeave={() => setHoveredIndex(null)}
                            className={`
                                relative
                                rounded-4xl
                                p-8
                                bg-white/80
                                backdrop-blur-xl
                                border
                                shadow-xl
                                transition-all
                                duration-300
                                ${isActive
                                    ? "border-blue-500 shadow-blue-100"
                                    : "border-gray-200"
                                }
                            `}
                        >

                            {/* Popular Badge */}
                            {isActive && (
                                <>
                                    <div className="absolute inset-0 rounded-4xl bg-linear-to-r from-blue-500/5 to-purple-500/5 pointer-events-none" />

                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                                        <span className="
                                            bg-linear-to-r
                                            from-blue-600
                                            to-purple-600
                                            text-white
                                            px-5
                                            py-2
                                            rounded-full
                                            text-sm
                                            font-medium
                                            shadow-lg
                                            whitespace-nowrap
                                        ">
                                            🔥 Most Popular
                                        </span>
                                    </div>
                                </>
                            )}

                            {/* Icon */}
                            <div className="
                                w-16 h-16
                                rounded-2xl
                                bg-blue-50
                                flex items-center justify-center
                            ">
                                <img
                                    src={assets.logo_icon}
                                    alt=""
                                    className="w-8"
                                />
                            </div>

                            {/* Plan Name */}
                            <h3 className="mt-6 text-2xl font-bold">
                                {item.id}
                            </h3>

                            <p className="mt-3 text-gray-500">
                                {item.desc}
                            </p>

                            {/* Price */}
                            <div className="mt-8">

                                <span className="text-5xl font-bold">
                                    ${item.price}
                                </span>

                                <p className="mt-2 text-gray-500">
                                    {item.credits} Credits
                                </p>

                            </div>

                            {/* Divider */}
                            <div className="my-8 border-t border-gray-200" />

                            {/* Features */}
                            <ul className="space-y-4 text-gray-600">

                                <li>⚡ Fast AI Generation</li>
                                <li>🎨 High Quality Images</li>
                                <li>🔒 Secure Payments</li>
                                <li>🚀 Instant Credit Delivery</li>
                                <li>📥 Download Without Watermark</li>

                            </ul>

                            {/* CTA Button */}
                            <motion.button
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => createCheckoutSession(item.id)}
                                className={`
                                    mt-8
                                    w-full
                                    py-3
                                    rounded-xl
                                    font-medium
                                    transition-all
                                    duration-300
                                    ${isActive
                                        ? "bg-linear-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                                        : "bg-gray-100 hover:bg-gray-200"
                                    }
                                `}
                            >
                                {user ? "Purchase Plan" : "Get Started"}
                            </motion.button>

                        </motion.div>
                    );
                })}
            </motion.div>

            {/* Trust Section */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                className="
                    mt-16
                    flex
                    flex-wrap
                    justify-center
                    gap-10
                    text-center
                "
            >
                <div>
                    <h3 className="text-2xl font-bold">10K+</h3>
                    <p className="text-gray-500">Happy Users</p>
                </div>

                <div>
                    <h3 className="text-2xl font-bold">1M+</h3>
                    <p className="text-gray-500">Images Generated</p>
                </div>

                <div>
                    <h3 className="text-2xl font-bold">99.9%</h3>
                    <p className="text-gray-500">Uptime</p>
                </div>
            </motion.div>

            {/* Footer Note */}
            <p className="text-center text-gray-500 mt-12">
                🔒 Secure payments • ⚡ Instant activation • 🎨 Unlimited creativity
            </p>

        </section>
    );
};

export default BuyCredit;