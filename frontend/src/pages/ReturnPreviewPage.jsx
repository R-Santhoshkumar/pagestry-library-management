import axios from "axios";
import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CircularProgress, Snackbar, Alert } from "@mui/material";
import { FaPaperPlane, FaCheckCircle, FaBook } from "react-icons/fa";
import BookDetailCard from "../components/ui/BookDetailCard";
import EmptyState from "../components/ui/EmptyState";

function ReturnPreviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const bookDetails = location.state?.bookDetails;

  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  if (!bookDetails) {
    return (
      <EmptyState
        icon={FaBook}
        tone="warning"
        title="No borrowed record selected"
        description="Please search for your issued book in the Return Book service first."
        action={
          <Link to="/ReturnServices" className="lms-btn-primary">
            Go to Return Services
          </Link>
        }
      />
    );
  }

  const showToast = (message, severity = "success") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const otpResponse = await axios.post("http://localhost:5001/api/task/send_otp", {
        borrower_email: bookDetails.borrower_email,
        book_id: bookDetails.book_id,
        borrower_name: bookDetails.borrower_name,
      });

      if (otpResponse.data.success) {
        setOtpSent(true);
        setDemoOtp(otpResponse.data.demoOtp || null);
        showToast(otpResponse.data.message || "OTP sent to your email. Please enter it to confirm your return request.");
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

  const handleOtpVerification = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const verifyResponse = await axios.post("http://localhost:5001/api/task/verify_otp", {
        email: bookDetails.borrower_email,
        otp,
        book_id: bookDetails.book_id,
      });

      if (verifyResponse.data.success) {
        showToast("OTP verified successfully");
        const response = await axios.post("http://localhost:5001/api/task/return_submission", {
          book_id: bookDetails.book_id,
          book_details: bookDetails,
        });

        if (response.data.success) {
          showToast("Return request submitted successfully!");
          await delay(1000);
          navigate("/ReturnServices");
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
    bookDetails.status === "Borrow Requested" ||
    bookDetails.status === "Return Requested" ||
    bookDetails.status === "Available";

  const borrowerSection = (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
      <h2 className="mb-3 text-sm font-bold text-slate-900">Borrower Information</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          { label: "Borrower Name", value: bookDetails.borrower_name },
          { label: "Email Address", value: bookDetails.borrower_email },
          { label: "Register Number", value: bookDetails.register_id, mono: true },
          { label: "Role", value: bookDetails.role },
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
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <BookDetailCard
        book={bookDetails}
        backTo="/ReturnServices"
        backLabel="Back to Issued Books"
        extraSections={borrowerSection}
      >
        <form onSubmit={otpSent ? handleOtpVerification : handleReturnSubmit}>
          {otpSent ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <label htmlFor="otp" className="lms-label text-emerald-800">
                Enter Verification OTP Sent to {bookDetails.borrower_email}
              </label>
              {demoOtp && (
                <p className="mb-2.5 rounded-lg bg-white/80 px-3 py-1.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                  SMTP preview mode active — your verification code is{" "}
                  <span className="font-mono font-bold tracking-widest text-emerald-900">{demoOtp}</span>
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
                <button type="submit" disabled={loading} className="lms-btn-success shrink-0">
                  {loading ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <>
                      <FaCheckCircle className="h-3.5 w-3.5" />
                      Verify & Return
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || isButtonDisabled}
                className="lms-btn-success"
              >
                {loading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <>
                    <FaPaperPlane className="h-3.5 w-3.5" />
                    Submit Return Request & Send OTP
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

export default ReturnPreviewPage;
