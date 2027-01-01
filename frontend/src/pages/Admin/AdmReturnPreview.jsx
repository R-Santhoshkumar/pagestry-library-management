import api from "../../utils/api";
import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CircularProgress, Snackbar, Alert, Tooltip } from "@mui/material";
import { FaUndoAlt, FaBook } from "react-icons/fa";
import BookDetailCard from "../../components/ui/BookDetailCard";
import EmptyState from "../../components/ui/EmptyState";

function AdmReturnPreview() {
  const location = useLocation();
  const navigate = useNavigate();
  const bookDetails = location.state?.bookDetails;
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [loading, setLoading] = useState(false);

  if (!bookDetails) {
    return (
      <EmptyState
        icon={FaBook}
        tone="warning"
        title="No borrowed record selected"
        description="Search for an issued book in Return Book first."
        action={
          <Link to="/AdmReturnBook" className="lms-btn-primary">
            Go to Return Book
          </Link>
        }
      />
    );
  }

  const showToast = (msg, severity = "success") => {
    setSnackbarMessage(msg);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    try {
      const response = await api.post("/task/adm_return_book", {
        book_id: bookDetails.book_id,
        book_details: bookDetails,
      });
      if (response.data.success) {
        showToast("Book returned successfully!");
        await delay(1000);
        navigate("/AdmReturnBook");
      } else {
        showToast("Failed to return the book!", "error");
      }
    } catch (error) {
      console.error("Error submitting return request:", error);
      showToast(
        error.response?.data?.message || "An error occurred while returning the book!",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const isButtonDisabled =
    bookDetails.status === "Return Requested" ||
    bookDetails.status === "Borrow Requested" ||
    bookDetails.status === "On Due" ||
    bookDetails.status === "Available";

  const borrowerSection = (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
      <h2 className="mb-3 text-sm font-bold text-slate-900">Borrower Information</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          { label: "Borrower Name", value: bookDetails.borrower_name },
          { label: "Borrower Email", value: bookDetails.borrower_email },
          { label: "Role", value: bookDetails.role },
          { label: "Register ID", value: bookDetails.register_id, mono: true },
        ].map((item) => (
          <div key={item.label} className="rounded-xl bg-white p-3 border border-slate-100">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {item.label}
            </span>
            <span
              className={`mt-0.5 block text-sm font-semibold text-slate-800 ${
                item.mono ? "font-mono text-[13px]" : ""
              }`}
            >
              {item.value || "—"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <BookDetailCard
        book={bookDetails}
        backTo="/AdmReturnBook"
        backLabel="Back to Issued Books"
        extraSections={borrowerSection}
      >
        <div className="flex justify-end pt-2">
          <Tooltip title={isButtonDisabled ? "Book is not eligible for direct return." : ""} arrow>
            <span>
              <button
                type="button"
                onClick={handleReturnSubmit}
                disabled={isButtonDisabled || loading}
                className="lms-btn-primary"
              >
                {loading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <>
                    <FaUndoAlt className="h-3.5 w-3.5" />
                    Confirm Return
                  </>
                )}
              </button>
            </span>
          </Tooltip>
        </div>
      </BookDetailCard>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} variant="filled">
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </motion.div>
  );
}

export default AdmReturnPreview;
