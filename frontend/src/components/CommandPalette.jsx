import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaSearch,
  FaHome,
  FaChartPie,
  FaBookOpen,
  FaUndoAlt,
  FaLaptop,
  FaInfoCircle,
  FaQuestionCircle,
  FaSignInAlt,
  FaShieldAlt,
  FaHistory,
  FaMoon,
  FaSun,
  FaPlus,
  FaArrowRight,
} from "react-icons/fa";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, hasRole } = useAuth();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const actions = useMemo(() => {
    const list = [
      { id: "home", label: "Home", group: "Navigate", icon: FaHome, run: () => navigate("/") },
      { id: "catalog", label: "Explore Catalog & Borrow", group: "Navigate", icon: FaBookOpen, run: () => navigate("/Services") },
      { id: "returns", label: "Return a Book", group: "Navigate", icon: FaUndoAlt, run: () => navigate("/ReturnServices") },
      { id: "digital", label: "Digital Resource Hub", group: "Navigate", icon: FaLaptop, run: () => navigate("/Elibrary") },
      { id: "analytics", label: "Library Analytics", group: "Navigate", icon: FaChartPie, run: () => navigate("/Dashboard") },
      { id: "about", label: "About Pagestry", group: "Navigate", icon: FaInfoCircle, run: () => navigate("/About") },
      { id: "help", label: "Help Center", group: "Navigate", icon: FaQuestionCircle, run: () => navigate("/Help") },
      {
        id: "theme",
        label: `Switch to ${theme === "dark" ? "Light" : "Dark"} Theme`,
        group: "Preferences",
        icon: theme === "dark" ? FaSun : FaMoon,
        run: toggleTheme,
      },
    ];

    if (user && hasRole("admin", "librarian")) {
      list.push(
        { id: "adm-home", label: "Admin Console Home", group: "Console", icon: FaShieldAlt, run: () => navigate("/AdmHome") },
        { id: "adm-add", label: "Add New Book", group: "Console", icon: FaPlus, run: () => navigate("/AdmAddBook") },
        { id: "adm-logs", label: "Audit & Activity Logs", group: "Console", icon: FaHistory, run: () => navigate("/AdmLogs") }
      );
    } else if (!user) {
      list.push({ id: "login", label: "Sign In / Demo Profiles", group: "Account", icon: FaSignInAlt, run: () => navigate("/LoginPage") });
    }
    return list;
  }, [navigate, theme, toggleTheme, user, hasRole]);

  const filtered = actions.filter(
    (a) =>
      a.label.toLowerCase().includes(query.toLowerCase()) ||
      a.group.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (action) => {
    action.run();
    setOpen(false);
    setQuery("");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-950/50 px-4 pt-24 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 px-4 py-3.5">
              <FaSearch className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a page or action…"
                className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />
              <kbd className="hidden sm:inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">No matching commands.</p>
              ) : (
                filtered.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => handleSelect(action)}
                      className="group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-blue-50 dark:hover:bg-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-100">
                            {action.label}
                          </div>
                          <div className="text-[11px] text-slate-400">{action.group}</div>
                        </div>
                      </div>
                      <FaArrowRight className="h-3 w-3 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default CommandPalette;
