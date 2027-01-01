import React, { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../../utils/api";
import { CircularProgress, Snackbar, Alert } from "@mui/material";
import { FaEdit, FaSave, FaTimes, FaBook } from "react-icons/fa";
import BookDetailCard from "../../components/ui/BookDetailCard";
import EmptyState from "../../components/ui/EmptyState";

function AdmEditPreview() {
  const location = useLocation();
  const bookDetails = location.state?.bookDetails;

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(bookDetails ? { ...bookDetails } : {});
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(
    bookDetails?.image ? `data:image/jpeg;base64,${bookDetails.image}` : null
  );
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [loading, setLoading] = useState(false);

  if (!bookDetails) {
    return (
      <EmptyState
        icon={FaBook}
        tone="warning"
        title="No book selected"
        description="Search for a book in Edit Book before opening this page."
        action={
          <Link to="/AdmEditPage" className="lms-btn-primary">
            Go to Edit Book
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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach((key) => {
        formDataToSend.append(key, formData[key]);
      });
      if (selectedImage) {
        formDataToSend.append("image", selectedImage);
      }

      const response = await api.put("/task/adm_Edit", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success) {
        setIsEditing(false);
        showToast("Book details updated successfully!");
      } else {
        showToast("Failed to update book details!", "error");
      }
    } catch (error) {
      console.error("Error updating book details:", error);
      showToast(
        error.response?.data?.message || "An error occurred while updating book details!",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const displayBook = {
    ...formData,
    image: previewImage || formData.image,
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <BookDetailCard book={displayBook} backTo="/AdmEditPage" backLabel="Back to Edit Search">
        {isEditing ? (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4"
          >
            <h2 className="text-sm font-bold text-slate-900">Update Metadata</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                { name: "title", label: "Title" },
                { name: "author", label: "Author" },
                { name: "publisher", label: "Publisher" },
                { name: "edition", label: "Edition" },
              ].map((field) => (
                <div key={field.name}>
                  <label htmlFor={field.name} className="lms-label">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    name={field.name}
                    id={field.name}
                    value={formData[field.name] || ""}
                    onChange={handleChange}
                    className="lms-input bg-white"
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label htmlFor="image" className="lms-label">
                  Replace Cover Image
                </label>
                <input
                  type="file"
                  name="image"
                  id="image"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="lms-input bg-white text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="lms-btn-secondary"
              >
                <FaTimes className="h-3 w-3" />
                Cancel
              </button>
              <button type="submit" disabled={loading} className="lms-btn-primary">
                {loading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <>
                    <FaSave className="h-3.5 w-3.5" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="lms-btn-primary"
            >
              <FaEdit className="h-3.5 w-3.5" />
              Edit Details
            </button>
          </div>
        )}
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

export default AdmEditPreview;
