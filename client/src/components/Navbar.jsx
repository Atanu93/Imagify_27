import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";

import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";

const Navbar = () => {
  const { user, setShowLogin, logout, credit } = useContext(AppContext);

  const navigate = useNavigate();

  return (
    <nav className="flex items-center justify-between py-4">
      {/* Logo */}
      <Link to="/">
        <img
          src={assets.logo}
          alt="Imagify Logo"
          className="w-28 sm:w-32 lg:w-40"
        />
      </Link>

      {/* Right Side */}
      {user ? (
        <div className="flex items-center gap-2 sm:gap-3">
      {/* Credits */}
      <button
        type="button"
        onClick={() => navigate("/buy-credit")}
        className="flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 transition-all duration-300 hover:scale-105 sm:px-6 sm:py-3"
      >
        <img
          src={assets.credit_star}
          alt="Credits"
          className="w-5"
        />

        <p className="text-xs font-medium text-gray-600 sm:text-sm">
          Credits left: {credit}
        </p>
      </button>

      {/* Username */}
      <p className="pl-4 text-gray-600 max-sm:hidden">
        Hi, {user.name}
      </p>

      {/* Profile */}
      <div className="group relative">
        <img
          src={assets.profile_icon}
          alt="Profile"
          className="w-10 drop-shadow"
        />

        {/* Dropdown */}
        <div className="absolute right-0 top-0 z-10 hidden rounded pt-12 group-hover:block">
          <ul className="m-0 min-w-40 list-none rounded-md border bg-white p-2 text-sm shadow-md">
            <li className="whitespace-nowrap">
              <Link
                to="/storyboard"
                className="block px-2 py-2 pr-10 font-medium text-purple-700 hover:bg-purple-50"
              >
                ✦ Storyboard Studio
              </Link>
            </li>

            <li className="whitespace-nowrap">
              <Link
                to="/characters"
                className="block px-2 py-2 pr-10 hover:bg-gray-50 hover:text-blue-600"
              >
                Characters
              </Link>
            </li>

            <li
              onClick={logout}
              className="cursor-pointer whitespace-nowrap px-2 py-2 pr-10 hover:bg-red-50 hover:text-red-500"
            >
              Logout
            </li>
          </ul>
        </div>
      </div>
    </div>
  ) : (
    <div className="flex items-center gap-2 sm:gap-5">
      {/* Pricing */}
      <button
        type="button"
        onClick={() => navigate("/buy-credit")}
        className="cursor-pointer"
      >
        Pricing
      </button>

      {/* Login */}
      <button
        type="button"
        onClick={() => setShowLogin(true)}
        className="rounded-full bg-zinc-800 px-7 py-2 text-sm text-white transition hover:bg-zinc-700"
      >
        Login
      </button>
      </div>
    )}
    </nav>
  );
};

export default Navbar;
