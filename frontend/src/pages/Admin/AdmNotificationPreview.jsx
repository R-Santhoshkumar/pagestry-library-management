import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../../utils/api";
import { motion } from "framer-motion";
import { CircularProgress, Snackbar, Alert } from "@mui/material";
import { FaCheck, FaTimes, FaBell } from "react-icons/fa";
import BookDetailCard from "../../components/ui/BookDetailCard";
import EmptyState from "../../components/ui/EmptyState";

function AdmNotificationPreview() {
  const { id } = useParams();
  const [notification, setNotification] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNotification = async () => {
      try {
        const response = await api.get(`/task/notifications/${id}`);
        setNotification(response.data.details || null);
      } catch (error) {
        console.error("Error fetching notification:", error);
        setNotification(null);
      } finally {
        setFetching(false);
      }
    };
    fetchNotification();
  }, [id]);

  if (fetching) {
    return (
      <div className="lms-card flex items-center justify-center py-20">
        <CircularProgress size={32} />
      </div>
    );
  }

  if (!notification) {
    return (
      <EmptyState
        icon={FaBell}
        tone="warning"
        title="Notification not found"
        description="This request may have already been processed or the backend is offline."
        action={
          <Link to="/AdmHome" className="lms-btn-primary">
            Back to Admin Home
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

  const handleIssueBook = async () => {
    setLoading(true);
    try {
      const response = await api.post("/task/borrow_book", {
        book_id: notification.book_id,
        borrow_date: notification.borrow_date,
        return_date: notification.return_date,
        borrower_name: notification.borrower_name,
        borrower_email: notification.borrower_email,
        register_id: notification.register_id,
        role: notification.role,
      });

      if (response.data.success) {
        showToast("Book issued successfully!");
        await delay(1000);
        navigate("/AdmHome");
      } else {
        showToast("Failed to issue the book.", "error");
      }
    } catch (error) {
      showToast(error.response?.data?.message || "Error issuing book.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleRejectBook = async () => {
    setLoading(true);
    try {
      const response = await api.post("/task/Reject_book", {
        book_id: notification.book_id,
        borrow_date: notification.borrow_date,
        return_date: notification.return_date,
        borrower_name: notification.borrower_name,
        borrower_email: notification.borrower_email,
        register_id: notification.register_id,
        role: notification.role,
      });

      if (response.data.success) {
        showToast("Book request rejected.");
        await delay(1200);
        navigate("/AdmHome");
      } else {
        showToast("Failed to reject the request!", "error");
      }
    } catch (error) {
      showToast(error.response?.data?.message || "An error occurred while rejecting the request.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReturnBook = async () => {
    setLoading(true);
    try {
      const response = await api.post("/task/return_request_approval", {
          book_id: notification.book_id,
          return_date: notification.return_date,
          borrower_name: notification.borrower_name,
          borrower_email: notification.borrower_email,
          register_id: notification.register_id,
          role: notification.role,
        }
      );

      if (response.data.success) {
        showToast("Book returned successfully!");
        await delay(1200);
        navigate("/AdmHome");
      } else {
        showToast("Failed to return the book.", "error");
      }
    } catch (error) {
      showToast(error.response?.data?.message || "An error occurred while returning the book.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = () => {
    if (notification.status === "Borrow Request") handleIssueBook();
    else if (notification.status === "Return Request") handleReturnBook();
  };

  const borrowerSection = (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
      <h2 className="mb-3 text-sm font-bold text-slate-900">Requester Details</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          { label: "Borrower Name", value: notification.borrower_name },
          { label: "Borrower Email", value: notification.borrower_email },
          { label: "Role", value: notification.role },
          { label: "Register ID", value: notification.register_id, mono: true },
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
        book={notification}
        backTo="/AdmHome"
        backLabel="Back to Requests"
        extraSections={borrowerSection}
      >
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleRejectBook}
            disabled={loading}
            className="lms-btn-danger"
          >
            <FaTimes className="h-3.5 w-3.5" />
            Deny Request
          </button>
          <button
            type="button"
            onClick={handleApprove}
            disabled={loading}
            className="lms-btn-success"
          >
            {loading ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <>
                <FaCheck className="h-3.5 w-3.5" />
                {notification.status === "Borrow Request" ? "Approve & Issue Book" : "Approve Return"}
              </>
            )}
          </button>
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

export default AdmNotificationPreview;
