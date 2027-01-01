import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { FaBookMedical, FaSearch } from "react-icons/fa";
import BookSearchForm from "../../components/ui/BookSearchForm";
import BookResultCard from "../../components/ui/BookResultCard";
import EmptyState from "../../components/ui/EmptyState";

const INITIAL = {
  title: "",
  publisher: "",
  author: "",
  isbn: "",
  year: "",
  book_id: "",
};

function AdmServices() {
  const [filters, setFilters] = useState(INITIAL);
  const [searchResults, setSearchResults] = useState([]);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleReset() {
    setFilters(INITIAL);
    setSearchResults([]);
    setSearchPerformed(false);
  }

  async function handleAdvancedSearch(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5001/api/task/search",
        filters,
        { headers: { "Content-Type": "application/json" } }
      );
      setSearchResults(Array.isArray(response.data) ? response.data : []);
      setSearchPerformed(true);
    } catch (error) {
      console.error("Error during advanced search:", error);
      setSearchResults([]);
      setSearchPerformed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="lms-page-title flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <FaBookMedical className="h-4 w-4" />
          </span>
          Request Portal
        </h1>
        <p className="lms-page-subtitle">
          Search library titles and open the borrow request preview form.
        </p>
      </div>

      <BookSearchForm
        values={filters}
        onChange={handleChange}
        onSubmit={handleAdvancedSearch}
        onReset={handleReset}
        loading={loading}
      />

      {!searchPerformed && (
        <EmptyState
          icon={FaSearch}
          tone="primary"
          title="Search the catalog"
          description="Use any combination of fields above to find books."
        />
      )}

      {searchPerformed && searchResults.length === 0 && (
        <EmptyState
          icon={FaSearch}
          tone="danger"
          title="No books found"
          description="Try different criteria or check backend connectivity."
        />
      )}

      {searchResults.length > 0 && (
        <div className="space-y-3">
          {searchResults.map((book, idx) => (
            <BookResultCard
              key={book.id || book.book_id}
              book={book}
              index={idx}
              actionLabel="Open Preview"
              onClick={() => navigate("/PreviewPage", { state: { bookDetails: book } })}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default AdmServices;
