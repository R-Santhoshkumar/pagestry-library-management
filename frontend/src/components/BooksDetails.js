import React from "react";
import { motion } from "framer-motion";
import BookCover from "./ui/BookCover";
import StatusBadge from "./ui/StatusBadge";

function BookDetails({ bookDetails, button }) {
  const fields = [
    { label: "Publisher", value: bookDetails.publisher },
    { label: "Edition", value: bookDetails.edition },
    { label: "Year", value: bookDetails.year, mono: true },
    { label: "ISBN", value: bookDetails.isbn, mono: true },
    { label: "Book ID", value: bookDetails.book_id, mono: true },
    { label: "Copies", value: bookDetails.book_count, mono: true },
  ];

  return (
    <motion.div
      className="lms-card w-full p-6 sm:p-8"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex flex-col items-center text-center">
        <BookCover
          image={bookDetails.image}
          title={bookDetails.title}
          author={bookDetails.author}
          size="lg"
          className="mb-5 shadow-card-hover"
        />
        <StatusBadge status={bookDetails.status} className="mb-3" />
        <h1 className="font-cardi text-2xl sm:text-3xl font-bold text-slate-900">
          {bookDetails.title}
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-500">
          {bookDetails.author}
        </p>

        <div className="mt-6 grid w-full grid-cols-2 gap-3 text-left sm:grid-cols-3">
          {fields.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-100 bg-slate-50 p-3"
            >
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {item.label}
              </span>
              <span
                className={`mt-1 block text-sm font-semibold text-slate-800 ${
                  item.mono ? "font-mono text-[13px]" : ""
                }`}
              >
                {item.value || "—"}
              </span>
            </div>
          ))}
        </div>

        {button && (
          <button type="button" className="lms-btn-primary mt-6" onClick={button.onClick}>
            {button.label}
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default BookDetails;
