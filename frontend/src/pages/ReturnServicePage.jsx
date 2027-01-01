import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import {
  FaUndoAlt,
  FaHashtag,
  FaIdBadge,
  FaIdCard,
  FaUser,
  FaSearch,
} from "react-icons/fa";
import BookSearchForm from "../components/ui/BookSearchForm";
import BookResultCard from "../components/ui/BookResultCard";
import EmptyState from "../components/ui/EmptyState";

const RETURN_FIELDS = [
  { key: "book_id", label: "Book ID", placeholder: "e.g. TEC-102", icon: FaHashtag },
  { key: "borrow_id", label: "Borrow ID", placeholder: "e.g. BRW-1001", icon: FaIdBadge },
  { key: "register_id", label: "Member ID", placeholder: "e.g. MEM-1042", icon: FaIdCard },
  { key: "name", label: "Member Name", placeholder: "Full name", icon: FaUser },
];

const INITIAL = {
  book_id: "",
  borrow_id: "",
  register_id: "",
  name: "",
};

function ReturnServicePage() {
  const [filters, setFilters] = useState(INITIAL);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchIssued = async (criteria = {}) => {
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5001/api/task/return_books",
        {
          register_id: criteria.register_id || "",
          book_id: criteria.book_id || "",
          borrow_id: criteria.borrow_id || "",
          borrower_name: criteria.name || "",
        },
        { headers: { "Content-Type": "application/json" } }
      );
      setSearchResults(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error loading issued books:", error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssued({});
  }, []);

  function handleChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleReset() {
    setFilters(INITIAL);
    fetchIssued({});
  }

  function handleAdvancedSearch(e) {
    e.preventDefault();
    fetchIssued(filters);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div>
        <h1 className="lms-page-title flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/25">
            <FaUndoAlt className="h-4 w-4" />
          </span>
          Return a Borrowed Book
        </h1>
        <p className="lms-page-subtitle">
          View currently checked-out books and initiate an OTP-verified return request.
        </p>
      </div>

      <BookSearchForm
        fields={RETURN_FIELDS}
        values={filters}
        onChange={handleChange}
        onSubmit={handleAdvancedSearch}
        onReset={handleReset}
        loading={loading}
        submitLabel="Filter Checkouts"
      />

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="lms-card h-36 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : searchResults.length === 0 ? (
        <EmptyState
          icon={FaSearch}
          tone="danger"
          title="No active checkouts found"
          description="No matching issued book records were found."
          action={
            <button type="button" onClick={handleReset} className="lms-btn-secondary">
              Show All Checkouts
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Showing {searchResults.length} active checkout{searchResults.length > 1 ? "s" : ""}
          </p>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {searchResults.map((book, idx) => (
              <BookResultCard
                key={book.id || book.borrow_id}
                book={book}
                index={idx}
                actionLabel="Initiate Return"
                metaItems={[
                  { label: "Member", value: book.borrower_name },
                  { label: "Member ID", value: book.register_id, mono: true },
                  { label: "Borrow ID", value: book.borrow_id, mono: true },
                  { label: "Book ID", value: book.book_id, mono: true },
                  { label: "Issued", value: book.borrow_date, mono: true },
                  { label: "Due Date", value: book.return_date, mono: true },
                ]}
                onClick={() => navigate("/ReturnPreviewPage", { state: { bookDetails: book } })}
              />
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default ReturnServicePage;
