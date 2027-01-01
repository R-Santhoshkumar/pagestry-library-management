import React from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import BookCover from "./BookCover";
import StatusBadge from "./StatusBadge";

function BookDetailCard({
  book,
  backTo,
  backLabel = "Back",
  extraSections = null,
  headerBadge = null,
  children,
}) {
  const navigate = useNavigate();

  const bookMeta = [
    { label: "Author", value: book.author },
    { label: "Publisher", value: book.publisher },
    { label: "Edition", value: book.edition },
    { label: "Publication Year", value: book.year, mono: true },
    { label: "ISBN", value: book.isbn, mono: true },
    { label: "Book ID", value: book.book_id, mono: true },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
          className="lms-btn-secondary py-2 px-3.5 text-xs"
        >
          <FaArrowLeft className="h-3 w-3" />
          {backLabel}
        </button>
        {headerBadge}
      </div>

      <div className="lms-card overflow-hidden">
        <div className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-12 lg:p-8">
          {/* Cover Column */}
          <div className="flex flex-col items-center lg:col-span-4">
            <BookCover
              image={book.image}
              title={book.title}
              author={book.author}
              size="lg"
              className="shadow-card-hover"
            />
            {book.status && (
              <div className="mt-4">
                <StatusBadge status={book.status} className="px-3.5 py-1.5 text-xs" />
              </div>
            )}
          </div>

          {/* Info & Action Column */}
          <div className="flex flex-col gap-6 lg:col-span-8">
            <div className="border-b border-slate-100 pb-5">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {book.book_id && (
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                    ID: {book.book_id}
                  </span>
                )}
                {book.edition && (
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    {book.edition} Edition
                  </span>
                )}
              </div>
              <h1 className="font-cardi text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {book.title}
              </h1>
              {book.author && (
                <p className="mt-1 text-sm sm:text-base text-slate-500">
                  by <span className="font-semibold text-slate-700">{book.author}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {bookMeta.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </span>
                  <span
                    className={`mt-1 block text-sm font-semibold text-slate-800 break-words ${
                      item.mono ? "font-mono text-[13px]" : ""
                    }`}
                  >
                    {item.value || "—"}
                  </span>
                </div>
              ))}
            </div>

            {extraSections}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookDetailCard;
