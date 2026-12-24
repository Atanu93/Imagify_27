import React from "react";
import { Link } from "react-router-dom";

import { assets } from "../assets/assets";

const ResultFooter = () => {
    return (
        <footer className="mt-16 border-t border-gray-200 bg-white/60 px-6 py-10 backdrop-blur-xl">
            <div className="mx-auto flex max-w-5xl flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">

                {/* Brand */}
                <div>
                    <Link to="/">
                        <img
                            src={assets.logo}
                            alt="Imagify"
                            className="w-28"
                        />
                    </Link>

                    <p className="mt-3 max-w-sm text-sm leading-6 text-gray-500">
                        Keep creating. Turn your next idea into something
                        amazing with Imagify.
                    </p>
                </div>

                {/* Result Actions */}
                <div className="flex flex-wrap gap-3">
                    <Link
                        to="/"
                        className="rounded-full border border-gray-200 bg-white px-5 py-2 text-sm text-gray-600 transition hover:border-blue-300 hover:text-blue-600"
                    >
                        Home
                    </Link>

                    <Link
                        to="/buy-credit"
                        className="rounded-full bg-blue-600 px-5 py-2 text-sm text-white transition hover:bg-blue-700"
                    >
                        Get More Credits
                    </Link>
                </div>
            </div>

            {/* Bottom */}
            <div className="mx-auto mt-8 flex max-w-5xl flex-col gap-3 border-t border-gray-200 pt-5 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between">
                <p>
                    © 2026 Imagify. Create. Imagine. Repeat.
                </p>

                <div className="flex gap-5">
                    <span className="cursor-pointer hover:text-gray-600">
                        Privacy
                    </span>

                    <span className="cursor-pointer hover:text-gray-600">
                        Terms
                    </span>

                    <span className="cursor-pointer hover:text-gray-600">
                        Support
                    </span>
                </div>
            </div>
        </footer>
    );
};

export default ResultFooter;