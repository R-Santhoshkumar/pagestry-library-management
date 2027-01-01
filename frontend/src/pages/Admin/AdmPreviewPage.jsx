import React, { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaBook, FaPaperPlane } from "react-icons/fa";
import BookDetailCard from "../../components/ui/BookDetailCard";
import EmptyState from "../../components/ui/EmptyState";

function AdmPreviewPage() {
  const location = useLocation();
  const bookDetails = location.state?.bookDetails;
  const [borrowerName, setBorrowerName] = useState("");
  const [borrowerEmail, setBorrowerEmail] = useState("");
  const [registerId, setRegisterId] = useState("");
  const [role, setRole] = useState("");

  if (!bookDetails) {
    return (
      <EmptyState
        icon={FaBook}
        tone="warning"
        title="No book selected"
        description="Please pick a book from the catalog first."
        action={
          <Link to="/AdmSearchPage" className="lms-btn-primary">
            Browse Catalog
          </Link>
        }
      />
    );
  }

  const isButtonDisabled =
    bookDetails.status === "Requested" ||
    bookDetails.status === "On Due" ||
    bookDetails.status === "Issued";

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <BookDetailCard book={bookDetails} backTo="/AdmSearchPage" backLabel="Back to Catalog">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
        >
          <h2 className="mb-4 text-sm font-bold text-slate-900">Borrow Request</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="borrowerName" className="lms-label">
                Borrower Name
              </label>
              <input
                id="borrowerName"
                placeholder="Full name"
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
                className="lms-input bg-white"
              />
            </div>
            <div>
              <label htmlFor="borrowerEmail" className="lms-label">
                Borrower Email
              </label>
              <input
                type="email"
                id="borrowerEmail"
                placeholder="email@institution.edu"
                value={borrowerEmail}
                onChange={(e) => setBorrowerEmail(e.target.value)}
                className="lms-input bg-white"
              />
            </div>
            <div>
              <label htmlFor="registerId" className="lms-label">
                Register ID
              </label>
              <input
                id="registerId"
                placeholder="Student / Staff ID"
                value={registerId}
                onChange={(e) => setRegisterId(e.target.value)}
                className="lms-input bg-white font-mono"
              />
            </div>
            <div>
              <label htmlFor="role" className="lms-label">
                Role
              </label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="lms-select bg-white"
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
            <button type="submit" disabled={isButtonDisabled} className="lms-btn-primary">
              <FaPaperPlane className="h-3.5 w-3.5" />
              Submit Borrow Request
            </button>
          </div>
        </form>
      </BookDetailCard>
    </motion.div>
  );
}

export default AdmPreviewPage;
