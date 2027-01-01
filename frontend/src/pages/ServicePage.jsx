import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { FaBookMedical, FaSearch } from "react-icons/fa";
import BookSearchForm from "../components/ui/BookSearchForm";
import BookResultCard from "../components/ui/BookResultCard";
import EmptyState from "../components/ui/EmptyState";

const INITIAL = {
  title: "",
  publisher: "",
  author: "",
  isbn: "",
  edition: "",
  year: "",
  book_id: "",
};

const STATUS_TABS = ["All", "Available", "Issued", "On Due", "Borrow Requested"];

function BorrowServicePage() {
  const [filters, setFilters] = useState(INITIAL);
  const [statusTab, setStatusTab] = useState("All");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchBooks = async (criteria = {}, statusFilter = "All") => {
    setLoading(true);
    try {
      const payload = { ...criteria };
      if (statusFilter !== "All") payload.status = statusFilter;

      const response = await axios.post(
        "http://localhost:5001/api/task/search",
        payload,
        { headers: { "Content-Type": "application/json" } }
      );
      setSearchResults(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error loading catalog:", error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks({}, "All");
  }, []);

  function handleChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleReset() {
    setFilters(INITIAL);
    setStatusTab("All");
    fetchBooks({}, "All");
  }

  function handleTab(tab) {
    setStatusTab(tab);
    fetchBooks(filters, tab);
  }

  function handleAdvancedSearch(e) {
    e.preventDefault();
    fetchBooks(filters, statusTab);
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
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/25">
            <FaBookMedical className="h-4 w-4" />
          </span>
          Explore Catalog & Borrow
        </h1>
        <p className="lms-page-subtitle">
          Browse the live Pagestry collection or filter by title, author, publisher, ISBN, or status.
        </p>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => handleTab(tab)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              statusTab === tab
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <BookSearchForm
        values={filters}
        onChange={handleChange}
        onSubmit={handleAdvancedSearch}
        onReset={handleReset}
        loading={loading}
        submitLabel="Filter Catalog"
      />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="lms-card h-36 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : searchResults.length === 0 ? (
        <EmptyState
          icon={FaSearch}
          tone="danger"
          title="No matching books found"
          description="Try broadening your search criteria or switching status filters."
          action={
            <button type="button" onClick={handleReset} className="lms-btn-secondary">
              Show Entire Catalog
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Showing {searchResults.length} book{searchResults.length > 1 ? "s" : ""}
          </p>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {searchResults.map((book, idx) => (
              <BookResultCard
                key={book.id || book.book_id}
                book={book}
                index={idx}
                actionLabel={book.status === "Available" ? "Request Borrow" : "View Details"}
                onClick={() => navigate("/PreviewPage", { state: { bookDetails: book } })}
              />
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default BorrowServicePage;
