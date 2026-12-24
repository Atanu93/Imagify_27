import React, { memo } from "react";
import { assets } from "../assets/assets";
import { motion, useReducedMotion } from "framer-motion";

/* --------------------------------------------------
   Static Data
-------------------------------------------------- */

const FEATURES = [
    {
        icon: "⚡",
        label: "Fast Generation",
    },
    {
        icon: "🎨",
        label: "Creative AI",
    },
    {
        icon: "🚀",
        label: "High Quality",
    },
    {
        icon: "📥",
        label: "Easy Download",
    },
];

const STATS = [
    {
        value: "1M+",
        label: "Images Generated",
    },
    {
        value: "50K+",
        label: "Active Users",
    },
    {
        value: "99.9%",
        label: "Uptime",
    },
];

/* --------------------------------------------------
   Background Effects
-------------------------------------------------- */

const BackgroundEffects = ({ shouldReduceMotion }) => {
    const blobAnimation = shouldReduceMotion
        ? undefined
        : {
            x: [0, 30, 0],
            y: [0, -20, 0],
        };

    const reverseBlobAnimation = shouldReduceMotion
        ? undefined
        : {
            x: [0, -30, 0],
            y: [0, 20, 0],
        };

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
            <motion.div
                animate={blobAnimation}
                transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="
                    absolute
                    left-10
                    top-10
                    h-72
                    w-72
                    rounded-full
                    bg-blue-100
                    opacity-20
                    blur-3xl
                "
            />

            <motion.div
                animate={reverseBlobAnimation}
                transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="
                    absolute
                    bottom-10
                    right-10
                    h-72
                    w-72
                    rounded-full
                    bg-purple-100
                    opacity-20
                    blur-3xl
                "
            />
        </div>
    );
};

/* --------------------------------------------------
   Section Heading
-------------------------------------------------- */

const SectionHeading = ({ shouldReduceMotion }) => {
    return (
        <header className="mb-16 text-center">
            <motion.div
                initial={
                    shouldReduceMotion
                        ? false
                        : { opacity: 0, y: -20 }
                }
                whileInView={
                    shouldReduceMotion
                        ? undefined
                        : { opacity: 1, y: 0 }
                }
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5 }}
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
                ✨ AI Powered Creativity
            </motion.div>

            <motion.h2
                initial={
                    shouldReduceMotion
                        ? false
                        : { opacity: 0, y: 30 }
                }
                whileInView={
                    shouldReduceMotion
                        ? undefined
                        : { opacity: 1, y: 0 }
                }
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6 }}
                className="mt-6 text-3xl font-bold sm:text-5xl"
            >
                Create AI Images
            </motion.h2>

            <motion.p
                initial={
                    shouldReduceMotion
                        ? false
                        : { opacity: 0 }
                }
                whileInView={
                    shouldReduceMotion
                        ? undefined
                        : { opacity: 1 }
                }
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: 0.2 }}
                className="
                    mx-auto
                    mt-4
                    max-w-3xl
                    text-lg
                    leading-8
                    text-gray-500
                "
            >
                Transform your imagination into stunning visuals with
                advanced AI. Create professional-quality artwork,
                illustrations, and creative content in seconds.
            </motion.p>
        </header>
    );
};

/* --------------------------------------------------
   Image
-------------------------------------------------- */

const PreviewImage = ({ shouldReduceMotion }) => {
    return (
        <motion.div
            initial={
                shouldReduceMotion
                    ? false
                    : { opacity: 0, x: -60 }
            }
            whileInView={
                shouldReduceMotion
                    ? undefined
                    : { opacity: 1, x: 0 }
            }
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="flex justify-center lg:w-1/2"
        >
            <div className="relative">
                {/* Glow */}
                <div
                    aria-hidden="true"
                    className="
                        absolute
                        -inset-4
                        rounded-3xl
                        bg-gradient-to-r
                        from-blue-500/20
                        to-purple-500/20
                        blur-xl
                    "
                />

                <motion.img
                    src={assets.sample_img_1}
                    alt="AI-generated artwork created from a text prompt"
                    loading="lazy"
                    decoding="async"
                    whileHover={
                        shouldReduceMotion
                            ? undefined
                            : {
                                scale: 1.03,
                                rotate: 1,
                            }
                    }
                    transition={{ duration: 0.3 }}
                    className="
                        relative
                        w-full
                        max-w-md
                        rounded-3xl
                        border
                        border-white
                        object-cover
                        shadow-2xl
                    "
                />
            </div>
        </motion.div>
    );
};

/* --------------------------------------------------
   Feature Tags
-------------------------------------------------- */

const FeatureTags = ({ shouldReduceMotion }) => {
    return (
        <ul
            aria-label="Features"
            className="mt-8 flex flex-wrap gap-3"
        >
            {FEATURES.map(({ icon, label }) => (
                <motion.li
                    key={label}
                    whileHover={
                        shouldReduceMotion
                            ? undefined
                            : {
                                scale: 1.05,
                                y: -2,
                            }
                    }
                    className="
                        cursor-default
                        rounded-full
                        border
                        border-gray-200
                        bg-white/80
                        px-4
                        py-2
                        text-sm
                        shadow-sm
                        backdrop-blur-md
                    "
                >
                    <span aria-hidden="true">{icon}</span>{" "}
                    {label}
                </motion.li>
            ))}
        </ul>
    );
};

/* --------------------------------------------------
   Stats
-------------------------------------------------- */

const Stats = ({ shouldReduceMotion }) => {
    return (
        <motion.dl
            initial={
                shouldReduceMotion
                    ? false
                    : { opacity: 0 }
            }
            whileInView={
                shouldReduceMotion
                    ? undefined
                    : { opacity: 1 }
            }
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.3 }}
            className="
                mt-10
                flex
                flex-wrap
                gap-x-10
                gap-y-6
            "
        >
            {STATS.map(({ value, label }) => (
                <div key={label}>
                    <dt className="text-sm text-gray-500">
                        {label}
                    </dt>

                    <dd className="mt-1 text-2xl font-bold">
                        {value}
                    </dd>
                </div>
            ))}
        </motion.dl>
    );
};

/* --------------------------------------------------
   Main Content
-------------------------------------------------- */

const DescriptionContent = ({ shouldReduceMotion }) => {
    return (
        <motion.div
            initial={
                shouldReduceMotion
                    ? false
                    : { opacity: 0, x: 60 }
            }
            whileInView={
                shouldReduceMotion
                    ? undefined
                    : { opacity: 1, x: 0 }
            }
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="lg:w-1/2"
        >
            <h3
                className="
                    text-2xl
                    font-bold
                    leading-tight
                    text-gray-800
                    sm:text-4xl
                "
            >
                Introducing the AI-Powered

                <span
                    className="
                        block
                        bg-gradient-to-r
                        from-blue-600
                        to-purple-600
                        bg-clip-text
                        text-transparent
                    "
                >
                    Text-to-Image Generator
                </span>
            </h3>

            <div className="mt-6 space-y-4 text-gray-600">
                <p className="leading-8">
                    Easily bring your ideas to life with our free AI
                    image generator. Whether you need stunning
                    visuals, unique imagery, or creative artwork,
                    our tool transforms your text into eye-catching
                    images within seconds.
                </p>

                <p className="leading-8">
                    Simply type in a text prompt, and our
                    cutting-edge AI will generate high-quality
                    images instantly. From product visuals and
                    social media content to character designs and
                    digital art, the possibilities are endless.
                </p>
            </div>

            <FeatureTags
                shouldReduceMotion={shouldReduceMotion}
            />

            <Stats
                shouldReduceMotion={shouldReduceMotion}
            />
        </motion.div>
    );
};

/* --------------------------------------------------
   Main Component
-------------------------------------------------- */

const Description = () => {
    const shouldReduceMotion = useReducedMotion();

    return (
        <section
            aria-labelledby="description-heading"
            className="
                relative
                my-28
                overflow-hidden
                px-4
            "
        >
            <BackgroundEffects
                shouldReduceMotion={shouldReduceMotion}
            />

            <div className="mx-auto max-w-7xl">
                <div id="description-heading">
                    <SectionHeading
                        shouldReduceMotion={shouldReduceMotion}
                    />
                </div>

                <div
                    className="
                        mx-auto
                        flex
                        max-w-6xl
                        flex-col
                        items-center
                        gap-16
                        lg:flex-row
                    "
                >
                    <PreviewImage
                        shouldReduceMotion={shouldReduceMotion}
                    />

                    <DescriptionContent
                        shouldReduceMotion={shouldReduceMotion}
                    />
                </div>
            </div>
        </section>
    );
};

export default memo(Description);
