import React, { useState } from "react";
import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaHome,
  FaChartPie,
  FaSearch,
  FaPlus,
  FaEdit,
  FaTrash,
  FaGlobe,
  FaBookReader,
  FaUndoAlt,
  FaLaptop,
  FaFileUpload,
  FaInfoCircle,
  FaSignOutAlt,
  FaTimes,
  FaExternalLinkAlt,
  FaHistory,
  FaEye,
  FaBars,
  FaShieldAlt,
  FaMoon,
  FaSun,
} from "react-icons/fa";
import BrandLogo from "../../components/ui/BrandLogo";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const SIDEBAR_SECTIONS = [
  {
    title: "Overview",
    items: [
      { label: "Admin Home", to: "/AdmHome", icon: FaHome },
      { label: "Analytics", to: "/AdmDashboard", icon: FaChartPie },
      { label: "Activity Logs", to: "/AdmLogs", icon: FaHistory },
    ],
  },
  {
    title: "Catalog Management",
    items: [
      { label: "Search Books", to: "/AdmSearchPage", icon: FaSearch },
      { label: "Add Book", to: "/AdmAddBook", icon: FaPlus },
      { label: "Edit Book", to: "/AdmEditPage", icon: FaEdit },
      { label: "Delete Book", to: "/AdmDeleteBook", icon: FaTrash, adminOnly: true },
      { label: "Online Stores", to: "/AdmSearchOnline", icon: FaGlobe },
    ],
  },
  {
    title: "Circulation",
    items: [
      { label: "Issue Book", to: "/AdmBorrowBook", icon: FaBookReader },
      { label: "Return Book", to: "/AdmReturnBook", icon: FaUndoAlt },
      { label: "Request Portal", to: "/AdmServices", icon: FaExternalLinkAlt },
    ],
  },
  {
    title: "Digital Hub & Info",
    items: [
      { label: "Digital Hub", to: "/AdmElibrary", icon: FaLaptop },
      { label: "Add Resource", to: "/AdmAddQuestion", icon: FaFileUpload },
      { label: "About Library", to: "/AdmAbout", icon: FaInfoCircle },
    ],
  },
];

function SidebarContent({ onClose, onLogout, user, isReadOnly, theme, toggleTheme }) {
  return (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white text-slate-600 dark:border-[#464646] dark:bg-[#232323] dark:text-[#C8C8C8] transition-colors duration-200">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-[#464646] px-5">
        <Link to="/AdmHome" onClick={onClose}>
          <BrandLogo
            dark={theme === "dark"}
            subtitle={user?.role_key === "librarian" ? "Librarian" : "Admin Console"}
          />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-[#A0A0A0] dark:hover:bg-white/10 dark:hover:text-[#E4E4E4] lg:hidden"
          >
            <FaTimes className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.title}>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-[#8E8E8E]">
              {section.title}
            </p>
            <div className="space-y-0.5">
              {section.items
                .filter((item) => !item.adminOnly || user?.role_key === "admin")
                .map(({ label, to, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-150 ${
                        isActive
                          ? "bg-[#6F52A0] dark:bg-[#7E61AB] text-white shadow-glow"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-[#C8C8C8] dark:hover:bg-[#353535] dark:hover:text-[#A8DADC]"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0 opacity-90" />
                    <span className="truncate">{label}</span>
                  </NavLink>
                ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Footer: User Role + Theme Switch + Sign Out */}
      <div className="border-t border-slate-200 dark:border-[#464646] p-3 space-y-2">
        {/* User Role Card */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 dark:border-[#464646] dark:bg-[#2C2C2C] px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#A8DADC]/25 text-[#2C5F63] dark:bg-[#A8DADC]/15 dark:text-[#A8DADC]">
              <FaShieldAlt className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-900 dark:text-[#E4E4E4]">
                {user?.name || "User"}
              </p>
              <p className="truncate text-[11px] font-medium text-[#2C5F63] dark:text-[#A8DADC]">
                {user?.role || "Console"}
              </p>
            </div>
          </div>
          {isReadOnly && (
            <span className="shrink-0 rounded-full bg-[#FFC1CC]/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#6E2635] dark:bg-[#FFC1CC]/18 dark:text-[#FFC1CC]">
              RO
            </span>
          )}
        </div>

        {/* Light / Dark Mode Button */}
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:border-slate-300 dark:border-[#464646] dark:bg-[#2C2C2C] dark:text-[#E4E4E4] dark:hover:border-[#A8DADC]/60 dark:hover:text-[#A8DADC] px-3 py-2.5 text-[13px] font-semibold transition-colors active:scale-[0.98]"
        >
          <span className="flex items-center gap-2.5">
            {theme === "dark" ? (
              <FaSun className="h-4 w-4 text-[#FFC1CC]" />
            ) : (
              <FaMoon className="h-4 w-4 text-[#7E5CA8]" />
            )}
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </span>
          <span className="rounded-md bg-slate-200 text-slate-600 dark:bg-[#3D3D3D] dark:text-[#B4B4B4] px-1.5 py-0.5 font-mono text-[10px] uppercase">
            {theme}
          </span>
        </button>

        {/* Sign Out */}
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#9E3148] hover:bg-[#FFC1CC]/25 dark:text-[#FFC1CC] dark:hover:bg-[#FFC1CC]/15 transition-colors active:scale-[0.98]"
        >
          <FaSignOutAlt className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

function AdmLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { user, isReadOnly, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen flex bg-[#F5F4F8] text-[#232129] dark:bg-[#2C2C2C] dark:text-[#E4E4E4] transition-colors duration-200">
      {/* Desktop Fixed Viewport-Height Sidebar */}
      <aside className="hidden lg:block lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:w-64 lg:h-dvh">
        <SidebarContent
          onLogout={handleLogout}
          user={user}
          isReadOnly={isReadOnly}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-64 shadow-2xl lg:hidden"
            >
              <SidebarContent
                onClose={() => setSidebarOpen(false)}
                onLogout={handleLogout}
                user={user}
                isReadOnly={isReadOnly}
                theme={theme}
                toggleTheme={toggleTheme}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content (no top bar) */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Read-Only Banner kept at the top */}
        {isReadOnly && (
          <div className="sticky top-0 z-30 flex items-center justify-center gap-2 border-b border-[#FFC1CC]/30 bg-[#FFC1CC]/15 px-4 py-2.5 text-center text-xs font-semibold text-[#3A1620] dark:text-[#FFC1CC] backdrop-blur-md">
            <FaEye className="h-3.5 w-3.5 shrink-0" />
            <span>
              Read-Only Demo Mode ({user?.role}) — You can explore all views and analytics, but adding, editing, and deleting records are blocked server-side.
            </span>
          </div>
        )}

        {/* Mobile-only sidebar toggle trigger */}
        <div className="flex items-center justify-between px-4 pt-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white text-slate-800 dark:border-[#464646] dark:bg-[#353535] dark:text-[#E4E4E4] px-3 py-2 text-xs font-semibold"
            aria-label="Open menu"
          >
            <FaBars className="h-3.5 w-3.5" />
            Menu
          </button>
          <BrandLogo subtitle={user?.role_key === "librarian" ? "Librarian" : "Console"} />
        </div>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
          <div className="w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdmLayout;
