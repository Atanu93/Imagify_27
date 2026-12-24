import React from "react";
import { motion } from "framer-motion";

/* =========================================================
   DATA
========================================================= */

const perks = [
    {
        icon: "🌎",
        title: "Remote-First",
        description:
            "Work from anywhere — we care about output, not office hours.",
    },
    {
        icon: "⏰",
        title: "Flexible Schedule",
        description:
            "Structure your day around when you do your best work.",
    },
    {
        icon: "📚",
        title: "Learning Budget",
        description:
            "An annual stipend for courses, books, and conferences.",
    },
    {
        icon: "🏥",
        title: "Health Coverage",
        description:
            "Comprehensive health benefits for you and your family.",
    },
    {
        icon: "🌴",
        title: "Unlimited PTO",
        description:
            "Take the time you need to rest and recharge.",
    },
    {
        icon: "💻",
        title: "Home Office Setup",
        description:
            "We cover the equipment you need to do great work.",
    },
];

const openRoles = [
    {
        title: "Frontend Engineer",
        department: "Engineering",
        location: "Remote",
        type: "Full-time",
    },
    {
        title: "AI/ML Engineer",
        department: "Engineering",
        location: "Remote",
        type: "Full-time",
    },
    {
        title: "Product Designer",
        department: "Design",
        location: "Remote",
        type: "Full-time",
    },
    {
        title: "Growth Marketer",
        department: "Marketing",
        location: "Remote",
        type: "Contract",
    },
];

/* =========================================================
   ANIMATION VARIANTS
========================================================= */

const fadeUp = {
    hidden: {
        opacity: 0,
        y: 24,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.55,
            ease: "easeOut",
        },
    },
};

const staggerContainer = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

/* =========================================================
   HELPER
========================================================= */

const createApplicationLink = (role) => {
    const subject = encodeURIComponent(`Application: ${role}`);

    return `mailto:careers@imagify.ai?subject=${subject}`;
};

/* =========================================================
   PERK CARD
========================================================= */

const PerkCard = ({ perk }) => {
    return (
        <motion.article
            variants={fadeUp}
            whileHover={{
                y: -7,
            }}
            transition={{
                type: "spring",
                stiffness: 300,
                damping: 20,
            }}
            className="group relative overflow-hidden rounded-2xl border border-gray-200/70 bg-white/70 p-6 shadow-md shadow-gray-200/30 backdrop-blur-xl transition-shadow duration-300 hover:shadow-xl hover:shadow-blue-500/10"
        >
            {/* Hover Glow */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-blue-500/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

            {/* Icon */}
            <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 text-2xl shadow-sm transition-transform duration-300 group-hover:scale-110">
                {perk.icon}
            </div>

            {/* Content */}
            <h3 className="relative mt-5 text-lg font-semibold text-gray-900">
                {perk.title}
            </h3>

            <p className="relative mt-2 text-sm leading-6 text-gray-500">
                {perk.description}
            </p>
        </motion.article>
    );
};

/* =========================================================
   ROLE CARD
========================================================= */

const RoleCard = ({ role }) => {
    return (
        <motion.article
            variants={fadeUp}
            className="group relative overflow-hidden rounded-2xl border border-gray-200/70 bg-white/70 p-5 shadow-md shadow-gray-200/20 backdrop-blur-xl transition-all duration-300 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/10 sm:p-6"
        >
            {/* Subtle Hover Background */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-blue-500/[0.03] to-purple-500/[0.03] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                {/* Role Info */}
                <div className="min-w-0">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 text-lg">
                            💼
                        </div>

                        <h3 className="truncate text-base font-semibold text-gray-900 sm:text-lg">
                            {role.title}
                        </h3>
                    </div>

                    {/* Metadata */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500 sm:ml-[3.25rem] sm:text-sm">
                        <span>{role.department}</span>

                        <span className="h-1 w-1 rounded-full bg-gray-300" />

                        <span className="inline-flex items-center gap-1">
                            📍 {role.location}
                        </span>

                        <span className="h-1 w-1 rounded-full bg-gray-300" />

                        <span>{role.type}</span>
                    </div>
                </div>

                {/* Apply */}
                <a
                    href={createApplicationLink(role.title)}
                    className="relative inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/20 active:scale-95"
                >
                    Apply

                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                        />
                    </svg>
                </a>
            </div>
        </motion.article>
    );
};

/* =========================================================
   CAREERS PAGE
========================================================= */

const Careers = () => {
    return (
        <main className="relative min-h-screen overflow-hidden px-4 py-16 sm:px-6 lg:px-8">

            {/* =================================================
                BACKGROUND
            ================================================= */}

            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">

                {/* Blue Glow */}
                <div className="absolute -left-32 -top-20 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />

                {/* Purple Glow */}
                <div className="absolute right-[-100px] top-72 h-80 w-80 rounded-full bg-purple-400/10 blur-3xl" />

                {/* Bottom Glow */}
                <div className="absolute bottom-0 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-400/5 blur-3xl" />
            </div>

            {/* =================================================
                HERO
            ================================================= */}

            <section className="mx-auto max-w-4xl text-center">

                {/* Hiring Badge */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 rounded-full border border-gray-200/70 bg-white/70 px-5 py-2 text-sm font-medium text-gray-600 shadow-sm backdrop-blur-xl"
                >
                    <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />

                    💼 We're hiring
                </motion.div>

                {/* Heading */}
                <motion.h1
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.6,
                        delay: 0.1,
                    }}
                    className="mt-7 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl"
                >
                    Help us build the future of{" "}
                    <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        creative AI
                    </span>
                </motion.h1>

                {/* Description */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                        duration: 0.6,
                        delay: 0.3,
                    }}
                    className="mx-auto mt-6 max-w-2xl text-base leading-7 text-gray-500 sm:text-lg"
                >
                    We're a small, remote-first team obsessed with making
                    creative tools that anyone can use. If that sounds like
                    your kind of problem to work on, take a look below.
                </motion.p>
            </section>

            {/* =================================================
                PERKS
            ================================================= */}

            <section className="mx-auto mt-20 max-w-6xl">

                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8 text-center"
                >
                    <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
                        Why Imagify
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                        Built for people who love to create
                    </h2>
                </motion.div>

                {/* Perk Grid */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{
                        once: true,
                        amount: 0.15,
                    }}
                    className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
                >
                    {perks.map((perk) => (
                        <PerkCard
                            key={perk.title}
                            perk={perk}
                        />
                    ))}
                </motion.div>
            </section>

            {/* =================================================
                OPEN ROLES
            ================================================= */}

            <section className="mx-auto mt-24 max-w-4xl">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{
                        once: true,
                        amount: 0.2,
                    }}
                    transition={{ duration: 0.5 }}
                    className="text-center"
                >
                    <p className="text-sm font-semibold uppercase tracking-widest text-purple-600">
                        Opportunities
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                        Open Roles
                    </h2>

                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500">
                        Find a role where your skills, curiosity, and creativity
                        can make an impact.
                    </p>
                </motion.div>

                {/* Roles */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{
                        once: true,
                        amount: 0.1,
                    }}
                    className="mt-10 space-y-4"
                >
                    {openRoles.map((role) => (
                        <RoleCard
                            key={role.title}
                            role={role}
                        />
                    ))}
                </motion.div>

                {/* General Application */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="mt-10 text-center"
                >
                    <p className="text-sm text-gray-500">
                        Don't see the right role?{" "}
                        <a
                            href="mailto:careers@imagify.ai?subject=General%20Application"
                            className="font-medium text-blue-600 transition-colors hover:text-purple-600 hover:underline"
                        >
                            Reach out anyway
                        </a>
                        .
                    </p>
                </motion.div>
            </section>

            {/* =================================================
                BOTTOM CTA
            ================================================= */}

            <motion.section
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{
                    once: true,
                    amount: 0.2,
                }}
                transition={{ duration: 0.6 }}
                className="mx-auto mt-24 max-w-5xl"
            >
                <div className="relative overflow-hidden rounded-3xl border border-gray-200/70 bg-white/70 px-6 py-12 text-center shadow-xl shadow-gray-200/30 backdrop-blur-xl sm:px-12">

                    {/* CTA Glow */}
                    <div className="pointer-events-none absolute -left-20 -top-20 h-52 w-52 rounded-full bg-blue-500/10 blur-3xl" />

                    <div className="pointer-events-none absolute -bottom-20 -right-20 h-52 w-52 rounded-full bg-purple-500/10 blur-3xl" />

                    <div className="relative">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 text-2xl">
                            🚀
                        </div>

                        <h2 className="mt-5 text-2xl font-bold text-gray-900 sm:text-3xl">
                            Build something meaningful with us
                        </h2>

                        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
                            We're always interested in meeting talented people
                            who want to push creative technology forward.
                        </p>

                        <a
                            href="mailto:careers@imagify.ai?subject=General%20Application"
                            className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/20 active:scale-95"
                        >
                            Start a conversation

                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={2}
                                stroke="currentColor"
                                className="h-4 w-4"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                                />
                            </svg>
                        </a>
                    </div>
                </div>
            </motion.section>
        </main>
    );
};

export default Careers;