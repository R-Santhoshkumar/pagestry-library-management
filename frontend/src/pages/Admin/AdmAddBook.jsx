import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { motion } from "framer-motion";
import { Snackbar, Alert } from "@mui/material";
import { FaPlus, FaCloudUploadAlt, FaFileExcel, FaImage } from "react-icons/fa";

function AdmAddBook() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [publisher, setPublisher] = useState("");
  const [isbn, setIsbn] = useState("");
  const [book_id, setBook_id] = useState("");
  const [edition, setEdition] = useState("");
  const [year, setYear] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [excelFile, setExcelFile] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const navigate = useNavigate();

  const notify = (message, severity = "success") =>
    setSnackbar({ open: true, message, severity });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleExcelChange = (e) => {
    const file = e.target.files[0];
    if (file) setExcelFile(file);
  };

  const handleAddBookSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("title", title);
    formData.append("author", author);
    formData.append("book_id", book_id);
    formData.append("publisher", publisher);
    formData.append("edition", edition);
    formData.append("isbn", isbn);
    formData.append("year", year);
    if (image) formData.append("image", image);

    try {
      const response = await api.post("/task/addbooks", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success) {
        notify("Book added successfully!");
        setTitle("");
        setAuthor("");
        setPublisher("");
        setIsbn("");
        setBook_id("");
        setEdition("");
        setYear("");
        setImage(null);
        setImagePreview(null);
        navigate("/AdmAddBook");
      } else {
        notify("Failed to add the book.", "error");
      }
    } catch (error) {
      console.error("Error adding the book:", error);
      notify(
        error.response?.data?.message || "An error occurred. Please check backend connectivity.",
        "error"
      );
    }
  };

  const handleBulkUploadSubmit = async (e) => {
    e.preventDefault();
    if (!excelFile) {
      notify("Please select an Excel file first.", "warning");
      return;
    }
    const formData = new FormData();
    formData.append("file", excelFile);

    try {
      const response = await api.post("/task/uploadbooks", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (response.data.success) {
        notify("Books uploaded successfully!");
        setExcelFile(null);
      } else {
        notify("Failed to upload the books.", "error");
      }
    } catch (error) {
      console.error("Error uploading the books:", error);
      notify(error.response?.data?.message || "An error occurred during bulk upload.", "error");
    }
  };

  const fields = [
    { label: "Book Title", value: title, setter: setTitle, id: "title", placeholder: "e.g. Clean Code", span: "sm:col-span-2" },
    { label: "Author", value: author, setter: setAuthor, id: "author", placeholder: "e.g. Robert C. Martin" },
    { label: "Publisher", value: publisher, setter: setPublisher, id: "publisher", placeholder: "e.g. Prentice Hall" },
    { label: "Book ID", value: book_id, setter: setBook_id, id: "book_id", placeholder: "e.g. CS-2048", mono: true },
    { label: "ISBN", value: isbn, setter: setIsbn, id: "isbn", placeholder: "e.g. 978-0132350884", mono: true },
    { label: "Edition", value: edition, setter: setEdition, id: "edition", placeholder: "e.g. 3rd" },
    { label: "Year", value: year, setter: setYear, id: "year", placeholder: "e.g. 2024", mono: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="lms-page-title flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <FaPlus className="h-4 w-4" />
          </span>
          Add New Book
        </h1>
        <p className="lms-page-subtitle">
          Register a single title into the catalog or import multiple records from an Excel spreadsheet.
        </p>
      </div>

      {/* Single Book Form */}
      <form onSubmit={handleAddBookSubmit} className="lms-card p-6 sm:p-8">
        <h2 className="mb-5 text-base font-bold text-slate-900">Book Metadata</h2>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
            {fields.map(({ label, value, setter, id, placeholder, span = "", mono = false }) => (
              <div key={id} className={span}>
                <label htmlFor={id} className="lms-label">
                  {label}
                </label>
                <input
                  type="text"
                  id={id}
                  value={value}
                  placeholder={placeholder}
                  onChange={(e) => setter(e.target.value)}
                  className={`lms-input ${mono ? "font-mono text-[13px]" : ""}`}
                  required
                />
              </div>
            ))}
          </div>

          <div className="flex flex-col lg:col-span-4">
            <label htmlFor="image" className="lms-label">
              Cover Image
            </label>
            <label
              htmlFor="image"
              className="group flex flex-1 min-h-[220px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-4 text-center transition hover:border-blue-400 hover:bg-blue-50/30"
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Cover preview"
                  className="h-52 w-auto rounded-xl object-contain shadow-md"
                />
              ) : (
                <>
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm group-hover:text-blue-600 transition-colors">
                    <FaImage className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700">
                    Click to upload cover
                  </p>
                  <p className="mt-1 text-xs text-slate-400">PNG, JPG up to 5MB</p>
                </>
              )}
              <input
                type="file"
                id="image"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button type="submit" className="lms-btn-primary">
            <FaPlus className="h-3.5 w-3.5" />
            Add Book to Catalog
          </button>
        </div>
      </form>

      {/* Bulk Upload */}
      <form onSubmit={handleBulkUploadSubmit} className="lms-card p-6 sm:p-8">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <FaFileExcel className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Bulk Import via Excel</h2>
            <p className="text-xs text-slate-500">
              Upload an `.xlsx` or `.xls` workbook matching the catalog column schema
            </p>
          </div>
        </div>

        <label
          htmlFor="excelFile"
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-6 py-8 text-center transition hover:border-emerald-400 hover:bg-emerald-50/30"
        >
          <FaCloudUploadAlt className="mb-2 h-8 w-8 text-emerald-500" />
          <p className="text-sm font-semibold text-slate-700">
            {excelFile ? excelFile.name : "Choose an Excel spreadsheet"}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            {excelFile ? "Ready to upload" : "Supports .xlsx and .xls files"}
          </p>
          <input
            type="file"
            id="excelFile"
            accept=".xlsx,.xls"
            onChange={handleExcelChange}
            className="hidden"
          />
        </label>

        <div className="mt-5 flex justify-end">
          <button type="submit" className="lms-btn-success">
            <FaCloudUploadAlt className="h-4 w-4" />
            Upload Books
          </button>
        </div>
      </form>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </motion.div>
  );
}

export default AdmAddBook;
