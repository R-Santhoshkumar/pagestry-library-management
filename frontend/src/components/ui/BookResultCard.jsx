import React from "react";
import { motion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa";
import BookCover from "./BookCover";
import StatusBadge from "./StatusBadge";

function BookResultCard({
  book,
  index = 0,
  onClick,
  metaItems,
  actionLabel = "View Details",
}) {
  const defaultMeta = [
    { label: "Book ID", value: book.book_id, mono: true },
    { label: "ISBN", value: book.isbn, mono: true },
    { label: "Publisher", value: book.publisher },
    { label: "Edition", value: book.edition },
    { label: "Year", value: book.year, mono: true },
    book.book_count !== undefined
      ? { label: "Copies", value: book.book_count, mono: true }
      : null,
  ].filter(Boolean);

  const items = metaItems || defaultMeta;

  return (
    <motion.div
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.3) }}
      className="group lms-card-hover flex cursor-pointer flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
    >
      <BookCover image={book.image} title={book.title} author={book.author} size="md" />

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
              {book.title}
            </h3>
            {book.author && (
              <p className="mt-0.5 text-sm font-medium text-slate-500">
                by <span className="text-slate-700">{book.author}</span>
              </p>
            )}
          </div>
          {book.status && <StatusBadge status={book.status} />}
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {item.label}
              </span>
              <span
                className={`block truncate text-xs sm:text-sm font-medium text-slate-700 ${
                  item.mono ? "font-mono text-[12px]" : ""
                }`}
              >
                {item.value || "—"}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
            {actionLabel}
            <FaArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default BookResultCard;
