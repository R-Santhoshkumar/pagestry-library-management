import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { motion } from "framer-motion";
import { CircularProgress, Snackbar, Alert } from "@mui/material";
import { FaFileUpload, FaFilePdf, FaLink, FaExternalLinkAlt } from "react-icons/fa";

const CATEGORIES = [
  "Technology",
  "Design & UX",
  "Science",
  "Business",
  "History",
  "Literature",
];

const FORMATS = [
  "Guide",
  "Handbook",
  "Reference",
  "Archive",
  "Cheatsheet",
  "Reading List",
  "Workbook",
];

function AdmAddQuestions() {
  const [programme, setProgramme] = useState("");
  const [course_name, setCourse_name] = useState("");
  const [course_id, setCourse_id] = useState("");
  const [semester, setSemester] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [resourceUrl, setResourceUrl] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfFilePreview, setPdfFilePreview] = useState(null);
  const [pdfFileName, setPdfFileName] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePdfFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPdfFile(file);
      setPdfFilePreview(URL.createObjectURL(file));
      setPdfFileName(file.name);
    }
  };

  const notify = (message, severity = "success") =>
    setSnackbar({ open: true, message, severity });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pdfFile && !resourceUrl.trim()) {
      notify("Please upload a PDF file or enter a resource URL.", "warning");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("programme", programme);
    formData.append("course_name", course_name);
    formData.append("course_id", course_id);
    formData.append("semester", semester);
    formData.append("year", year);
    formData.append("resource_url", resourceUrl.trim());
    if (pdfFile) {
      formData.append("pdfFileName", pdfFileName);
      formData.append("pdf", pdfFile);
    }

    try {
      const response = await api.post("/task/AddQuestionBank", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success) {
        setProgramme("");
        setCourse_id("");
        setCourse_name("");
        setSemester("");
        setResourceUrl("");
        setPdfFile(null);
        setPdfFilePreview(null);
        setPdfFileName("");
        notify("Digital resource added successfully!");
        setTimeout(() => navigate("/AdmElibrary"), 900);
      } else {
        notify(response.data.message || "Failed to add resource!", "error");
      }
    } catch (error) {
      console.error("Error adding resource:", error);
      notify(
        error.response?.data?.message || "An error occurred while saving the resource.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="lms-page-title flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
            <FaFileUpload className="h-4 w-4" />
          </span>
          Add Digital Resource
        </h1>
        <p className="lms-page-subtitle">
          Publish a PDF guide or link an external open resource to the Pagestry Digital Hub.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="lms-card p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="sm:col-span-2">
              <label htmlFor="course_name" className="lms-label">
                Resource Title
              </label>
              <input
                type="text"
                id="course_name"
                placeholder="e.g. Modern JavaScript Field Guide"
                value={course_name}
                onChange={(e) => setCourse_name(e.target.value)}
                className="lms-input"
                required
              />
            </div>

            <div>
              <label htmlFor="programme" className="lms-label">
                Topic Category
              </label>
              <select
                id="programme"
                value={programme}
                onChange={(e) => setProgramme(e.target.value)}
                className="lms-select"
                required
              >
                <option value="">Select category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="semester" className="lms-label">
                Format
              </label>
              <select
                id="semester"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="lms-select"
                required
              >
                <option value="">Select format</option>
                {FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="course_id" className="lms-label">
                Resource Code
              </label>
              <input
                type="text"
                id="course_id"
                placeholder="e.g. RES-CS04"
                value={course_id}
                onChange={(e) => setCourse_id(e.target.value)}
                className="lms-input font-mono text-[13px]"
                required
              />
            </div>

            <div>
              <label htmlFor="year" className="lms-label">
                Year
              </label>
              <input
                type="text"
                id="year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="lms-input font-mono text-[13px]"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="resource_url" className="lms-label">
                External URL (Optional if uploading PDF)
              </label>
              <div className="relative">
                <FaLink className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="url"
                  id="resource_url"
                  placeholder="https://example.com/resource"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  className="lms-input pl-9"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:col-span-5">
            <label htmlFor="pdfFile" className="lms-label">
              Upload PDF File (Optional)
            </label>
            <label
              htmlFor="pdfFile"
              className="group flex flex-1 min-h-[210px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-6 text-center transition hover:border-violet-400 hover:bg-violet-50/30"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                <FaFilePdf className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-slate-700">
                {pdfFileName || "Click to upload PDF"}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {pdfFileName ? "Ready to publish" : "Only .pdf files supported"}
              </p>
              <input
                type="file"
                id="pdfFile"
                accept=".pdf"
                onChange={handlePdfFileChange}
                className="hidden"
              />
            </label>

            {pdfFilePreview && (
              <a
                href={pdfFilePreview}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 transition"
              >
                Preview Selected PDF
                <FaExternalLinkAlt className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button type="submit" disabled={loading} className="lms-btn-primary">
            {loading ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <>
                <FaFileUpload className="h-3.5 w-3.5" />
                Publish Resource
              </>
            )}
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

export default AdmAddQuestions;
