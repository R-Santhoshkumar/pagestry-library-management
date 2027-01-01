import React from "react";
import { useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaBook } from "react-icons/fa";
import BookDetailCard from "../../components/ui/BookDetailCard";
import EmptyState from "../../components/ui/EmptyState";

function AdmSearchPreview() {
  const location = useLocation();
  const bookDetails = location.state?.bookDetails;

  if (!bookDetails) {
    return (
      <EmptyState
        icon={FaBook}
        tone="warning"
        title="No book selected"
        description="Search for a book in Search Books first."
        action={
          <Link to="/AdmSearchPage" className="lms-btn-primary">
            Back to Search
          </Link>
        }
      />
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <BookDetailCard book={bookDetails} backTo="/AdmSearchPage" backLabel="Back to Search Results" />
    </motion.div>
  );
}

export default AdmSearchPreview;
