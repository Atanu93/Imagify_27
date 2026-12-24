import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";

const Footer = () => {
  const navigate = useNavigate();
  const { user, setShowLogin } = useContext(AppContext);

  /* =========================================
     GENERATE IMAGE
  ========================================= */

  const goToGenerate = () => {
    if (user) {
      navigate("/result");
    } else {
      setShowLogin(true);
    }
  };

  return (
    <footer className="mt-24 px-4 pb-8 sm:px-6">
      <div className="mx-auto max-w-7xl">

        {/* =========================================
                    FOOTER CARD
                ========================================= */}

        <div className="group relative overflow-hidden rounded-[2rem] border border-gray-200/70 bg-white/80 shadow-xl shadow-gray-200/30 backdrop-blur-xl">

          {/* Background Glow */}
          <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl transition-all duration-700 group-hover:bg-blue-400/20" />

          <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-purple-400/10 blur-3xl transition-all duration-700 group-hover:bg-purple-400/20" />

          {/* Top Gradient Line */}
          <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />

          <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-12 lg:px-12">

            {/* =========================================
                            TOP SECTION
                        ========================================= */}

            <div className="flex flex-col justify-between gap-12 lg:flex-row">

              {/* =========================================
                                BRAND
                            ========================================= */}

              <div className="max-w-md">

                {/* Logo */}
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="inline-block"
                  aria-label="Go to home"
                >
                  <img
                    src={assets.logo}
                    alt="Imagify"
                    className="w-32 transition-transform duration-300 hover:scale-105 sm:w-36"
                  />
                </button>

                {/* Description */}
                <p className="mt-5 text-sm leading-7 text-gray-500 sm:text-base">
                  Transform your imagination into stunning
                  AI-generated visuals. Create
                  professional-quality images from simple
                  text prompts in seconds.
                </p>

                {/* =========================================
                                    SOCIAL LINKS
                                ========================================= */}

                <div className="mt-7 flex gap-3">

                  {/* Facebook */}
                  <a
                    href="#"
                    aria-label="Facebook"
                    className="group/social flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                  >
                    <img
                      src={assets.facebook_icon}
                      alt=""
                      className="w-5 transition-transform duration-300 group-hover/social:scale-110"
                    />
                  </a>

                  {/* Instagram */}
                  <a
                    href="#"
                    aria-label="Instagram"
                    className="group/social flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-lg"
                  >
                    <img
                      src={assets.instagram_icon}
                      alt=""
                      className="w-5 transition-transform duration-300 group-hover/social:scale-110"
                    />
                  </a>

                  {/* Twitter */}
                  <a
                    href="#"
                    aria-label="Twitter"
                    className="group/social flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-lg"
                  >
                    <img
                      src={assets.twitter_icon}
                      alt=""
                      className="w-5 transition-transform duration-300 group-hover/social:scale-110"
                    />
                  </a>

                </div>
              </div>

              {/* =========================================
                                NAVIGATION
                            ========================================= */}

              <div className="grid grid-cols-2 gap-x-12 gap-y-10 sm:grid-cols-3 sm:gap-x-16">

                {/* =========================================
                                    PRODUCT
                                ========================================= */}

                <div>
                  <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-gray-900">
                    Product
                  </h3>

                  <ul className="space-y-3.5 text-sm text-gray-500">

                    {/* Generate Images */}
                    <li>
                      <button
                        type="button"
                        onClick={goToGenerate}
                        className="transition-colors duration-200 hover:text-blue-600"
                      >
                        Generate Images
                      </button>
                    </li>

                    {/* Features */}
                    <li>
                      <button
                        type="button"
                        onClick={() =>
                          navigate("/features")
                        }
                        className="transition-colors duration-200 hover:text-blue-600"
                      >
                        Features
                      </button>
                    </li>

                    {/* Pricing */}
                    <li>
                      <button
                        type="button"
                        onClick={() =>
                          navigate("/buy-credit")
                        }
                        className="transition-colors duration-200 hover:text-blue-600"
                      >
                        Pricing
                      </button>
                    </li>

                  </ul>
                </div>

                {/* =========================================
                                    COMPANY
                                ========================================= */}

                <div>
                  <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-gray-900">
                    Company
                  </h3>

                  <ul className="space-y-3.5 text-sm text-gray-500">

                    {/* About */}
                    <li>
                      <button
                        type="button"
                        onClick={() =>
                          navigate("/about")
                        }
                        className="transition-colors duration-200 hover:text-blue-600"
                      >
                        About
                      </button>
                    </li>

                    {/* Blog */}
                    <li>
                      <button
                        type="button"
                        onClick={() => navigate("/blog")}
                        className="transition-colors duration-200 hover:text-blue-600"
                      >
                        Blog
                      </button>
                    </li>

                    {/* Careers */}
                    <li>
                      <button
                        type="button"
                        onClick={() =>
                          navigate("/careers")
                        }
                        className="transition-colors duration-200 hover:text-blue-600"
                      >
                        Careers
                      </button>
                    </li>

                  </ul>
                </div>

                {/* =========================================
                                    CONTACT
                                ========================================= */}

                <div className="col-span-2 sm:col-span-1">

                  <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-gray-900">
                    Contact
                  </h3>

                  <a
                    href="mailto:support@imagify.ai"
                    className="group/email inline-flex items-center gap-3 text-sm text-gray-500 transition-colors duration-200 hover:text-blue-600"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 transition-colors duration-200 group-hover/email:bg-blue-50">
                      <img
                        src={assets.email_icon}
                        alt=""
                        className="w-4"
                      />
                    </span>

                    <span className="break-all">
                      support@imagify.ai
                    </span>
                  </a>

                </div>
              </div>
            </div>

            {/* =========================================
                            DIVIDER
                        ========================================= */}

            <div className="my-10 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

            {/* =========================================
                            BOTTOM SECTION
                        ========================================= */}

            <div className="flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">

              {/* Copyright */}
              <p className="text-xs text-gray-400 sm:text-sm">
                © {new Date().getFullYear()} Imagify. All
                rights reserved.
              </p>

              {/* Legal Links */}
              <div className="flex items-center gap-6 text-xs text-gray-400 sm:text-sm">

                {/* Privacy */}
                <a
                  href="#"
                  className="transition-colors duration-200 hover:text-gray-900"
                >
                  Privacy Policy
                </a>

                {/* Separator */}
                <span className="h-1 w-1 rounded-full bg-gray-300" />

                {/* Terms */}
                <a
                  href="#"
                  className="transition-colors duration-200 hover:text-gray-900"
                >
                  Terms of Service
                </a>

              </div>
            </div>
          </div>
        </div>

        {/* =========================================
                    TAGLINE
                ========================================= */}

        <p className="mt-5 text-center text-xs text-gray-400">
          Made with ✨ for creators who imagine beyond limits.
        </p>

      </div>
    </footer>
  );
};

export default Footer;