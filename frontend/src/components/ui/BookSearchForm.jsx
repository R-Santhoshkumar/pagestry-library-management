import React from "react";
import { motion } from "framer-motion";
import {
  FaSearch,
  FaBook,
  FaUserEdit,
  FaBuilding,
  FaBarcode,
  FaHashtag,
  FaCalendarAlt,
  FaTimes,
} from "react-icons/fa";

const DEFAULT_FIELDS = [
  { key: "title", label: "Book Title", placeholder: "e.g. Introduction to Algorithms", icon: FaBook },
  { key: "author", label: "Author", placeholder: "e.g. Thomas H. Cormen", icon: FaUserEdit },
  { key: "publisher", label: "Publisher", placeholder: "e.g. MIT Press, Pearson", icon: FaBuilding },
  { key: "isbn", label: "ISBN Number", placeholder: "e.g. 978-0262046305", icon: FaBarcode },
  { key: "book_id", label: "Book ID", placeholder: "e.g. CS-1024", icon: FaHashtag },
  { key: "year", label: "Publication Year", placeholder: "e.g. 2022", icon: FaCalendarAlt },
];

function BookSearchForm({
  values,
  onChange,
  onSubmit,
  onReset,
  loading = false,
  fields = DEFAULT_FIELDS,
  submitLabel = "Search Catalog",
}) {
  const activeCount = fields.filter((f) => (values[f.key] || "").trim().length > 0).length;

  return (
    <motion.form
      onSubmit={onSubmit}
      className="lms-card p-5 sm:p-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map(({ key, label, placeholder, icon: Icon }) => (
          <div key={key}>
            <label htmlFor={`search-${key}`} className="lms-label">
              {label}
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Icon className="h-3.5 w-3.5" />
              </div>
              <input
                type="text"
                id={`search-${key}`}
                placeholder={placeholder}
                value={values[key] || ""}
                onChange={(e) => onChange(key, e.target.value)}
                className="lms-input pl-9"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-xs font-medium text-slate-500">
          {activeCount > 0 ? (
            <>
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 text-[11px] font-bold text-blue-700 mr-1.5">
                {activeCount}
              </span>
              filter{activeCount > 1 ? "s" : ""} active
            </>
          ) : (
            "Enter one or more fields to filter the catalog"
          )}
        </p>

        <div className="flex items-center gap-2.5">
          {onReset && activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="lms-btn-secondary py-2 px-3.5 text-xs"
            >
              <FaTimes className="h-3 w-3" />
              Clear
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="lms-btn-primary"
          >
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : (
              <FaSearch className="h-3.5 w-3.5" />
            )}
            {submitLabel}
          </button>
        </div>
      </div>
    </motion.form>
  );
}

export default BookSearchForm;
