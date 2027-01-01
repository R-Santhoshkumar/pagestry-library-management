import axios from "axios";
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CircularProgress, Snackbar, Alert } from "@mui/material";
import { FaShieldAlt, FaEnvelope, FaUser, FaIdCard, FaPaperPlane, FaCheckCircle, FaBook } from "react-icons/fa";
import BookDetailCard from "../components/ui/BookDetailCard";
import EmptyState from "../components/ui/EmptyState";

function PreviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const bookDetails = location.state?.bookDetails;

  const [borrowerName, setBorrowerName] = useState("");
  const [borrowerEmail, setBorrowerEmail] = useState("");
  const [registerId, setRegisterId] = useState("");
  const [role, setRole] = useState("");
  const [borrowDate, setBorrowDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState(null);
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
        description="Please search for a book in the Borrow Book service before opening the request form."
        action={
          <Link to="/Services" className="lms-btn-primary">
            Go to Borrow Services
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

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const otpResponse = await axios.post("http://localhost:5001/api/task/send_otp", {
        borrower_email: borrowerEmail,
        book_id: bookDetails.book_id,
        borrower_name: borrowerName,
      });

      if (otpResponse.data.success) {
        setOtpSent(true);
        setDemoOtp(otpResponse.data.demoOtp || null);
        showToast(otpResponse.data.message || "OTP sent to your email. Please enter it to confirm your request.");
      } else {
        showToast("Failed to send OTP", "error");
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      showToast("An error occurred while sending the OTP", "error");
    } finally {
      setLoading(false);
    }
  };

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const otpVerifyResponse = await axios.post("http://localhost:5001/api/task/verify_otp", {
        borrower_email: borrowerEmail,
        otp,
        book_id: bookDetails.book_id,
      });

      if (otpVerifyResponse.data.success) {
        showToast("OTP verified successfully");
        const response = await axios.post("http://localhost:5001/api/task/request_submission", {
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
          showToast("Borrow request submitted successfully!");
          await delay(1000);
          navigate("/Services");
        } else {
          showToast("Failed to submit request", "error");
        }
      } else {
        showToast("OTP verification failed", "error");
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      showToast("An error occurred while verifying the OTP", "error");
    } finally {
      setLoading(false);
    }
  };

  const isButtonDisabled =
    bookDetails.status === "Requested" ||
    bookDetails.status === "On Due" ||
    bookDetails.status === "Issued";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <BookDetailCard book={bookDetails} backTo="/Services" backLabel="Back to Catalog">
        <form
          onSubmit={otpSent ? handleOtpSubmit : handleBorrowSubmit}
          className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Borrow Request Form</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Issue period: <span className="font-mono font-semibold text-slate-700">{borrowDate}</span> →{" "}
                <span className="font-mono font-semibold text-slate-700">{returnDate}</span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
              <FaShieldAlt className="h-3 w-3" />
              OTP Verified
            </span>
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
                  placeholder="Student or Staff ID"
                  required
                  value={registerId}
                  onChange={(e) => setRegisterId(e.target.value)}
                  className="lms-input bg-white pl-9 font-mono"
                />
              </div>
            </div>

            <div>
              <label htmlFor="borrowerEmail" className="lms-label">
                Email Address
              </label>
              <div className="relative">
                <FaEnvelope className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="email"
                  id="borrowerEmail"
                  placeholder="you@institution.edu"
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

          {otpSent ? (
            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
              <label htmlFor="otp" className="lms-label text-blue-800">
                Enter Verification OTP Sent to {borrowerEmail}
              </label>
              {demoOtp && (
                <p className="mb-2.5 rounded-lg bg-white/80 px-3 py-1.5 text-xs font-medium text-blue-700 border border-blue-200">
                  SMTP preview mode active — your verification code is{" "}
                  <span className="font-mono font-bold tracking-widest text-blue-900">{demoOtp}</span>
                </p>
              )}
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  id="otp"
                  placeholder="6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="lms-input bg-white font-mono text-center tracking-widest sm:flex-1"
                  required
                />
                <button type="submit" disabled={loading} className="lms-btn-primary shrink-0">
                  {loading ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <>
                      <FaCheckCircle className="h-3.5 w-3.5" />
                      Verify & Submit
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              {isButtonDisabled && (
                <p className="text-xs font-medium text-rose-600">
                  This book is currently {bookDetails.status.toLowerCase()} and cannot be requested.
                </p>
              )}
              <button
                type="submit"
                disabled={loading || isButtonDisabled}
                className="lms-btn-primary ml-auto"
              >
                {loading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <>
                    <FaPaperPlane className="h-3.5 w-3.5" />
                    Send OTP & Request Book
                  </>
                )}
              </button>
            </div>
          )}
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

export default PreviewPage;
