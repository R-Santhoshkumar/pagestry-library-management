import React, { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate, useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaChevronDown,
  FaSignOutAlt,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaGlobe,
  FaBookReader,
  FaUndoAlt,
  FaFileUpload,
  FaBars,
  FaTimes,
  FaShieldAlt,
  FaMoon,
  FaSun,
} from "react-icons/fa";
import BrandLogo from "./ui/BrandLogo";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

const MENU_GROUPS = [
  {
    id: "books",
    label: "Catalog",
    paths: ["/AdmSearchPage", "/AdmAddBook", "/AdmEditPage", "/AdmDeleteBook", "/AdmSearchOnline", "/AdmSearchPreview", "/AdmEditPreview", "/AdmDeletePreview"],
    items: [
      { name: "Search Books", path: "/AdmSearchPage", icon: FaSearch, desc: "Browse & inspect catalog" },
      { name: "Add New Book", path: "/AdmAddBook", icon: FaPlus, desc: "Single entry or bulk Excel" },
      { name: "Edit Book", path: "/AdmEditPage", icon: FaEdit, desc: "Update metadata & cover" },
      { name: "Delete Book", path: "/AdmDeleteBook", icon: FaTrash, desc: "Remove available copies" },
      { name: "Search Online", path: "/AdmSearchOnline", icon: FaGlobe, desc: "Publisher & store directory" },
    ],
  },
  {
    id: "circulation",
    label: "Circulation",
    paths: ["/AdmBorrowBook", "/AdmReturnBook", "/AdmBorrowPreview", "/AdmReturnPreview", "/AdmServices"],
    items: [
      { name: "Issue / Borrow Book", path: "/AdmBorrowBook", icon: FaBookReader, desc: "Issue books directly" },
      { name: "Process Return", path: "/AdmReturnBook", icon: FaUndoAlt, desc: "Mark issued books returned" },
    ],
  },
  {
    id: "elibrary",
    label: "Digital Hub",
    paths: ["/AdmElibrary", "/AdmAddQuestion"],
    items: [
      { name: "Browse Digital Hub", path: "/AdmElibrary", icon: FaSearch, desc: "Find guides & references" },
      { name: "Add Resource", path: "/AdmAddQuestion", icon: FaFileUpload, desc: "Publish PDF or external link" },
    ],
  },
];

const AdmTopBar = ({ onToggleSidebar }) => {
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, isReadOnly, logout } = useAuth();

  useEffect(() => {
    function handleOutside(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-[#464646] bg-white/90 dark:bg-[#232323]/90 backdrop-blur-md shadow-nav">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Toggle sidebar"
            >
              <FaBars className="h-4 w-4" />
            </button>
          )}
          {!onToggleSidebar && (
            <Link to="/AdmHome">
              <BrandLogo subtitle="Admin Console" />
            </Link>
          )}
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-slate-900 dark:bg-blue-600 px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
            <FaShieldAlt className="h-3 w-3 text-blue-300" />
            {user?.role || "Console"}
          </span>
          {isReadOnly && (
            <span className="hidden md:inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Read-Only
            </span>
          )}
        </div>

        {/* Standalone Top Nav (when used without sidebar) */}
        {!onToggleSidebar && (
          <nav ref={navRef} className="hidden lg:flex items-center gap-1">
            <NavLink
              to="/AdmHome"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
                }`
              }
            >
              Overview
            </NavLink>
            <NavLink
              to="/AdmDashboard"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
                }`
              }
            >
              Dashboard
            </NavLink>

            {MENU_GROUPS.map((group) => {
              const isActive = group.paths.includes(location.pathname);
              return (
                <div key={group.id} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === group.id ? null : group.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      isActive || openMenu === group.id
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {group.label}
                    <FaChevronDown
                      className={`h-2.5 w-2.5 transition-transform ${
                        openMenu === group.id ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {openMenu === group.id && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.14 }}
                        className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10"
                      >
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          return (
                            <NavLink
                              key={item.path}
                              to={item.path}
                              className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-slate-50 transition-colors"
                            >
                              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                                <Icon className="h-3.5 w-3.5" />
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-slate-900">{item.name}</div>
                                <div className="text-[11px] text-slate-500">{item.desc}</div>
                              </div>
                            </NavLink>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition active:scale-90 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            {theme === "dark" ? <FaSun className="h-3.5 w-3.5 text-amber-400" /> : <FaMoon className="h-3.5 w-3.5" />}
          </button>
          <Link
            to="/AdmAddBook"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
          >
            <FaPlus className="h-3 w-3" />
            Add Book
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 transition-colors"
          >
            <FaSignOutAlt className="h-3 w-3" />
            <span className="hidden sm:inline">Logout</span>
          </button>

          {!onToggleSidebar && (
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"
            >
              {mobileOpen ? <FaTimes className="h-4 w-4" /> : <FaBars className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Standalone Mobile Dropdown */}
      {!onToggleSidebar && mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden space-y-2">
          <NavLink to="/AdmHome" className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Overview
          </NavLink>
          <NavLink to="/AdmDashboard" className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Dashboard
          </NavLink>
          {MENU_GROUPS.map((group) => (
            <div key={group.id} className="pt-1">
              <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </div>
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {item.name}
                </NavLink>
              ))}
            </div>
          ))}
        </div>
      )}
    </header>
  );
};

export default AdmTopBar;
