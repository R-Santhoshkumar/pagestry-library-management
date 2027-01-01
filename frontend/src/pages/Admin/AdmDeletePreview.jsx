import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../../utils/api";
import { Snackbar, Alert, Tooltip } from "@mui/material";
import { FaBook } from "react-icons/fa";
import BookDetailCard from "../../components/ui/BookDetailCard";
import EmptyState from "../../components/ui/EmptyState";
import HoldToConfirmButton from "../../components/ui/HoldToConfirmButton";

function AdmDeletePreview() {
  const location = useLocation();
  const navigate = useNavigate();
  const bookDetails = location.state?.bookDetails;
  const [loading, setLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  if (!bookDetails) {
    return (
      <EmptyState
        icon={FaBook}
        tone="warning"
        title="No book selected"
        description="Search for a book in Delete Book before opening this page."
        action={
          <Link to="/AdmDeleteBook" className="lms-btn-primary">
            Go to Delete Book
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

  async function handleDeleteSubmit() {
    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    if (bookDetails.status !== "Available") {
      showToast("Book cannot be deleted unless it is Available.", "error");
      return;
    }

    try {
      setLoading(true);
      const response = await api.delete(`/task/deletebook/${bookDetails.book_id}`);

      if (response.data.success) {
        showToast("Book deleted successfully!");
        await delay(1000);
        navigate("/AdmDeleteBook");
      } else {
        showToast(response.data.message || "Failed to delete the book!", "error");
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || "An error occurred. Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  const isButtonDisabled =
    bookDetails.status === "Return Requested" ||
    bookDetails.status === "Borrow Requested" ||
    bookDetails.status === "On Due" ||
    bookDetails.status === "Issued";

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <BookDetailCard book={bookDetails} backTo="/AdmDeleteBook" backLabel="Back to Delete Search">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
          <p className="text-xs font-medium text-rose-800">
            {isButtonDisabled
              ? "This book is currently active in circulation and cannot be removed."
              : "Deleting this book removes its record permanently from the catalog."}
          </p>
          <Tooltip title={isButtonDisabled ? "Book is currently issued or requested." : "Press and hold to confirm deletion"} arrow>
            <span>
              <HoldToConfirmButton
                onConfirm={handleDeleteSubmit}
                disabled={isButtonDisabled || loading}
                label={loading ? "Deleting…" : "Hold to Delete"}
              />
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

export default AdmDeletePreview;
