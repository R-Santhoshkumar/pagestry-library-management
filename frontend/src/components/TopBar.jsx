import React, { useState, useRef, useEffect } from "react";
import { NavLink, useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaChevronDown,
  FaBookMedical,
  FaUndoAlt,
  FaBars,
  FaTimes,
  FaSignInAlt,
  FaHome,
  FaChartPie,
  FaLaptop,
  FaInfoCircle,
  FaMoon,
  FaSun,
  FaSignOutAlt,
  FaShieldAlt,
} from "react-icons/fa";
import BrandLogo from "./ui/BrandLogo";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

const dropdownItems = [
  {
    name: "Borrow Book",
    description: "Search the catalog & submit a borrow request",
    path: "/Services",
    icon: FaBookMedical,
    accent: "bg-blue-50 text-blue-600",
  },
  {
    name: "Return Book",
    description: "Locate your issued book & request a return",
    path: "/ReturnServices",
    icon: FaUndoAlt,
    accent: "bg-emerald-50 text-emerald-600",
  },
];

const navLinks = [
  { name: "Home", path: "/", icon: FaHome },
  { name: "Analytics", path: "/Dashboard", icon: FaChartPie },
  { name: "Digital Hub", path: "/Elibrary", icon: FaLaptop },
];

const TopBar = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, logout, hasRole } = useAuth();

  const isDropdownActive = dropdownItems.some(
    (item) =>
      item.path === location.pathname ||
      (item.path === "/Services" && location.pathname === "/PreviewPage") ||
      (item.path === "/ReturnServices" && location.pathname === "/ReturnPreviewPage")
  );

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setDropdownOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  const linkClass = ({ isActive }) =>
    `relative px-3.5 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
      isActive
        ? "bg-[#E2F2F3] text-[#1F6E75] dark:bg-[#A8DADC]/15 dark:text-[#A8DADC]"
        : "text-[#4D4A59] hover:bg-[#F0EEF5] hover:text-[#232129] dark:text-[#C8C8C8] dark:hover:bg-[#353535] dark:hover:text-[#A8DADC]"
    }`;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 dark:border-[#464646] bg-white/85 dark:bg-[#232323]/90 backdrop-blur-md shadow-nav">
      <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Brand */}
        <Link to="/" className="shrink-0 focus:outline-none">
          <BrandLogo subtitle="Open Library" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} end={link.path === "/"} className={linkClass}>
              {link.name}
            </NavLink>
          ))}

          {/* Services Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
                isDropdownActive || dropdownOpen
                  ? "bg-[#E2F2F3] text-[#1F6E75] dark:bg-[#A8DADC]/15 dark:text-[#A8DADC]"
                  : "text-[#4D4A59] hover:bg-[#F0EEF5] hover:text-[#232129] dark:text-[#C8C8C8] dark:hover:bg-[#353535] dark:hover:text-[#A8DADC]"
              }`}
            >
              Services
              <FaChevronDown
                className={`h-3 w-3 transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="absolute left-1/2 -translate-x-1/2 mt-2.5 w-72 rounded-2xl border border-[#E2DFE9] bg-white dark:border-[#464646] dark:bg-[#2C2C2C] p-2 shadow-xl"
                >
                  {dropdownItems.map((item) => {
                    const Icon = item.icon;
                    const active = location.pathname === item.path;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        className={`flex items-start gap-3 rounded-xl p-3 transition-colors ${
                          active
                            ? "bg-[#E2F2F3] dark:bg-[#A8DADC]/15"
                            : "hover:bg-[#F0EEF5] dark:hover:bg-[#353535]"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.accent}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500 leading-snug mt-0.5">
                            {item.description}
                          </div>
                        </div>
                      </NavLink>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/About" className={linkClass}>
            About Us
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition active:scale-90 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            {theme === "dark" ? <FaSun className="h-3.5 w-3.5 text-amber-400" /> : <FaMoon className="h-3.5 w-3.5" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              {hasRole("admin", "librarian") && (
                <NavLink
                  to="/AdmHome"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition"
                >
                  <FaShieldAlt className="h-3 w-3" />
                  Console
                </NavLink>
              )}
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 transition"
              >
                <FaSignOutAlt className="h-3 w-3" />
                {user.role_key}
              </button>
            </div>
          ) : (
            <NavLink
              to="/LoginPage"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-600 dark:hover:bg-blue-500 hover:shadow-glow active:scale-[0.98]"
            >
              <FaSignInAlt className="h-3.5 w-3.5" />
              Sign In
            </NavLink>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <FaTimes className="h-4 w-4" /> : <FaBars className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-slate-200/80 bg-white md:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    end={link.path === "/"}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                        isActive
                          ? "bg-blue-50 text-blue-700"
                          : "text-slate-700 hover:bg-slate-50"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 opacity-70" />
                    {link.name}
                  </NavLink>
                );
              })}

              <div className="pt-2 pb-1 px-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Services
              </div>
              {dropdownItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                        isActive
                          ? "bg-blue-50 text-blue-700"
                          : "text-slate-700 hover:bg-slate-50"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 opacity-70" />
                    {item.name}
                  </NavLink>
                );
              })}

              <NavLink
                to="/About"
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`
                }
              >
                <FaInfoCircle className="h-4 w-4 opacity-70" />
                About Us
              </NavLink>

              <div className="pt-3 border-t border-slate-100">
                <NavLink to="/LoginPage" className="lms-btn-dark w-full">
                  <FaSignInAlt className="h-3.5 w-3.5" />
                  Admin Login
                </NavLink>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default TopBar;
