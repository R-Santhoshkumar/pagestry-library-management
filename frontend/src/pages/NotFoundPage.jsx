import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaHome, FaBookOpen } from "react-icons/fa";

function NotFoundPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex min-h-[65vh] flex-col items-center justify-center px-4 py-16 text-center"
    >
      <span className="font-mono text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
        Error 404
      </span>
      <h1 className="mt-3 font-cardi text-5xl sm:text-6xl font-bold text-slate-900 dark:text-white">
        This shelf is empty.
      </h1>
      <p className="mt-3 max-w-md text-sm text-slate-500 dark:text-slate-400">
        The page you’re looking for doesn’t exist or may have been moved. Press{" "}
        <kbd className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-semibold">
          Ctrl+K
        </kbd>{" "}
        to jump anywhere quickly.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="lms-btn-primary">
          <FaHome className="h-3.5 w-3.5" />
          Back to Home
        </Link>
        <Link to="/Services" className="lms-btn-secondary">
          <FaBookOpen className="h-3.5 w-3.5" />
          Browse Catalog
        </Link>
      </div>
    </motion.div>
  );
}

export default NotFoundPage;
