import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { FaBookReader, FaSearch } from "react-icons/fa";
import BookSearchForm from "../../components/ui/BookSearchForm";
import BookResultCard from "../../components/ui/BookResultCard";
import EmptyState from "../../components/ui/EmptyState";

const INITIAL = {
  title: "",
  publisher: "",
  author: "",
  isbn: "",
  edition: "",
  year: "",
  book_id: "",
};

function AdmBorrowBook() {
  const [filters, setFilters] = useState(INITIAL);
  const [searchResults, setSearchResults] = useState([]);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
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
    if (!Object.values(filters).some((v) => v.trim().length > 0)) {
      setAlertOpen(true);
      return;
    }

    setAlertOpen(false);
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
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <FaBookReader className="h-4 w-4" />
          </span>
          Issue Book Directly
        </h1>
        <p className="lms-page-subtitle">
          Search for an available title and issue it straight to a library member.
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
          title="Search for a book to issue"
          description="Use any filter above to find available inventory."
        />
      )}

      {searchPerformed && searchResults.length === 0 && (
        <EmptyState
          icon={FaSearch}
          tone="danger"
          title="No books found"
          description="No matching books were returned for your query."
        />
      )}

      {searchResults.length > 0 && (
        <div className="space-y-3">
          {searchResults.map((book, idx) => (
            <BookResultCard
              key={book.id || book.book_id}
              book={book}
              index={idx}
              actionLabel="Issue Book"
              onClick={() => navigate("/AdmBorrowPreview", { state: { bookDetails: book } })}
            />
          ))}
        </div>
      )}

      <Snackbar
        open={alertOpen}
        autoHideDuration={5000}
        onClose={() => setAlertOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={() => setAlertOpen(false)} severity="warning" variant="filled">
          Please fill at least one search criterion.
        </Alert>
      </Snackbar>
    </motion.div>
  );
}

export default AdmBorrowBook;
