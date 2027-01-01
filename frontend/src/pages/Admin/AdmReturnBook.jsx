import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import {
  FaUndoAlt,
  FaHashtag,
  FaIdBadge,
  FaIdCard,
  FaUser,
  FaSearch,
} from "react-icons/fa";
import BookSearchForm from "../../components/ui/BookSearchForm";
import BookResultCard from "../../components/ui/BookResultCard";
import EmptyState from "../../components/ui/EmptyState";

const RETURN_FIELDS = [
  { key: "book_id", label: "Book ID", placeholder: "e.g. CS-1024", icon: FaHashtag },
  { key: "borrow_id", label: "Borrow ID", placeholder: "e.g. BRW-2041", icon: FaIdBadge },
  { key: "register_id", label: "Register ID", placeholder: "Student / Staff ID", icon: FaIdCard },
  { key: "name", label: "Borrower Name", placeholder: "Full name", icon: FaUser },
];

const INITIAL = {
  book_id: "",
  borrow_id: "",
  register_id: "",
  name: "",
};

function AdmReturnPage() {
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
        "http://localhost:5001/api/task/return_books",
        {
          register_id: filters.register_id,
          book_id: filters.book_id,
          borrow_id: filters.borrow_id,
          borrower_name: filters.name,
        },
        { headers: { "Content-Type": "application/json" } }
      );
      setSearchResults(Array.isArray(response.data) ? response.data : []);
      setSearchPerformed(true);
    } catch (error) {
      console.error("Error during return search:", error);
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
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-white">
            <FaUndoAlt className="h-4 w-4" />
          </span>
          Process Book Return
        </h1>
        <p className="lms-page-subtitle">
          Search issued records to confirm and complete a book return.
        </p>
      </div>

      <BookSearchForm
        fields={RETURN_FIELDS}
        values={filters}
        onChange={handleChange}
        onSubmit={handleAdvancedSearch}
        onReset={handleReset}
        loading={loading}
        submitLabel="Find Issued Books"
      />

      {!searchPerformed && (
        <EmptyState
          icon={FaSearch}
          tone="warning"
          title="Search issued books"
          description="Enter Book ID, Borrow ID, Register ID, or borrower name."
        />
      )}

      {searchPerformed && searchResults.length === 0 && (
        <EmptyState
          icon={FaSearch}
          tone="danger"
          title="No issued records found"
          description="Verify your search details or backend connectivity."
        />
      )}

      {searchResults.length > 0 && (
        <div className="space-y-3">
          {searchResults.map((book, idx) => (
            <BookResultCard
              key={book.id || book.borrow_id}
              book={book}
              index={idx}
              actionLabel="Process Return"
              metaItems={[
                { label: "Borrower", value: book.borrower_name },
                { label: "Register ID", value: book.register_id, mono: true },
                { label: "Borrow ID", value: book.borrow_id, mono: true },
                { label: "ISBN", value: book.isbn, mono: true },
                { label: "Issue Date", value: book.borrow_date, mono: true },
                { label: "Return Date", value: book.return_date, mono: true },
              ]}
              onClick={() => navigate("/AdmReturnPreview", { state: { bookDetails: book } })}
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

export default AdmReturnPage;
