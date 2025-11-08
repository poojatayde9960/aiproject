import React from "react";
import { FaSearch, FaMapMarkerAlt } from "react-icons/fa";
import Location from "./Location";

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg shadow-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between px-6 py-3 gap-4">
        {/* Left Section */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 text-sky-700 font-semibold text-lg">
            <FaMapMarkerAlt className="text-sky-600 text-xl" />
            <Location />
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative flex items-center w-full sm:w-80">
          <FaSearch
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-200 bg-white shadow-sm text-sm text-gray-700 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-200 transition-all duration-300 placeholder-gray-400"
          />
        </div>

        {/* Right Section (Optional Logo or User Avatar) */}
        <div className="hidden sm:flex items-center gap-3">
          <img
            src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            alt="User"
            className="w-9 h-9 rounded-full border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
          />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
