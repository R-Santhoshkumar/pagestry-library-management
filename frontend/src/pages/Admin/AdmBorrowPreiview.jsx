import api from "../../utils/api";
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CircularProgress, Snackbar, Alert, Tooltip } from "@mui/material";
import { FaBookReader, FaUser, FaIdCard, FaEnvelope, FaBook } from "react-icons/fa";
import BookDetailCard from "../../components/ui/BookDetailCard";
import EmptyState from "../../components/ui/EmptyState";

function AdmBorrowPreview() {
  const location = useLocation();
  const navigate = useNavigate();
  const bookDetails = location.state?.bookDetails;

  const [borrowerName, setBorrowerName] = useState("");
  const [borrowerEmail, setBorrowerEmail] = useState("");
  const [registerId, setRegisterId] = useState("");
  const [role, setRole] = useState("");
  const [borrowDate, setBorrowDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  useEffect(() => {
    const currentDate = new Date();
    const twoMonthsLater = new Date();
    twoMonthsLater.setMonth(currentDate.getMonth() + 2);

    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${day}/${month}/${year}`;
    };

    setBorrowDate(formatDate(currentDate));
    setReturnDate(formatDate(twoMonthsLater));
  }, []);

  if (!bookDetails) {
    return (
      <EmptyState
        icon={FaBook}
        tone="warning"
        title="No book selected"
        description="Search for an available book in Issue Book before opening this form."
        action={
          <Link to="/AdmBorrowBook" className="lms-btn-primary">
            Go to Issue Book
          </Link>
        }
      />
    );
  }

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const showToast = (msg, severity = "success") => {
    setSnackbarMessage(msg);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post("/task/adm_borrow_book", {
        book_id: bookDetails.book_id,
        borrower_name: borrowerName,
        borrower_email: borrowerEmail,
        borrow_date: borrowDate,
        return_date: returnDate,
        register_id: registerId,
        role,
        book_details: bookDetails,
      });

      if (response.data.success) {
        showToast("Book issued successfully!");
        await delay(1000);
        navigate("/AdmBorrowBook");
      } else {
        showToast("Failed to issue book.", "error");
      }
    } catch (error) {
      console.error("Error submitting request:", error);
      showToast(
        error.response?.data?.message || "An error occurred while issuing the book.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const isButtonDisabled =
    bookDetails.status === "Requested" ||
    bookDetails.status === "On Due" ||
    bookDetails.status === "Issued";

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <BookDetailCard book={bookDetails} backTo="/AdmBorrowBook" backLabel="Back to Issue Search">
        <form
          onSubmit={handleBorrowSubmit}
          className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Direct Issue Form</h2>
              <p className="text-xs text-slate-500">
                Period: <span className="font-mono font-semibold">{borrowDate}</span> →{" "}
                <span className="font-mono font-semibold">{returnDate}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="borrowerName" className="lms-label">
                Borrower Name
              </label>
              <div className="relative">
                <FaUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  id="borrowerName"
                  placeholder="Full name"
                  required
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  className="lms-input bg-white pl-9"
                />
              </div>
            </div>

            <div>
              <label htmlFor="registerId" className="lms-label">
                Register ID
              </label>
              <div className="relative">
                <FaIdCard className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  id="registerId"
                  placeholder="Student / Staff ID"
                  required
                  value={registerId}
                  onChange={(e) => setRegisterId(e.target.value)}
                  className="lms-input bg-white pl-9 font-mono"
                />
              </div>
            </div>

            <div>
              <label htmlFor="borrowerEmail" className="lms-label">
                Borrower Email
              </label>
              <div className="relative">
                <FaEnvelope className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="email"
                  id="borrowerEmail"
                  placeholder="email@institution.edu"
                  required
                  value={borrowerEmail}
                  onChange={(e) => setBorrowerEmail(e.target.value)}
                  className="lms-input bg-white pl-9"
                />
              </div>
            </div>

            <div>
              <label htmlFor="role" className="lms-label">
                Role
              </label>
              <select
                id="role"
                className="lms-select bg-white"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="">Select Role</option>
                <option value="Member">Member</option>
                <option value="Premium Member">Premium Member</option>
                <option value="Researcher">Researcher</option>
                <option value="Staff">Staff</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <Tooltip title={isButtonDisabled ? "Book is already issued or requested." : ""} arrow>
              <span>
                <button
                  type="submit"
                  disabled={isButtonDisabled || loading}
                  className="lms-btn-success"
                >
                  {loading ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <>
                      <FaBookReader className="h-3.5 w-3.5" />
                      Issue Book
                    </>
                  )}
                </button>
              </span>
            </Tooltip>
          </div>
        </form>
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

export default AdmBorrowPreview;
