import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import {
  FaSearch,
  FaBookOpen,
  FaExternalLinkAlt,
  FaLaptop,
  FaTimes,
  FaFilePdf,
} from "react-icons/fa";
import EmptyState from "../components/ui/EmptyState";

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

function getSafeResourceHref(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "#";
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "#";
  } catch {
    return "#";
  }
}

function ElibraryPage() {
  const [programme, setProgramme] = useState("");
  const [semester, setSemester] = useState("");
  const [course_name, setCourse_name] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchResources = async (filters = {}) => {
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5001/api/task/Question_search",
        {
          programme: filters.programme || "",
          semester: filters.semester || "",
          course_name: filters.course_name || "",
        }
      );
      setResults(response.data.success ? response.data.data : []);
    } catch (error) {
      console.error("Error loading resources:", error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    fetchResources({ programme, semester, course_name });
  }

  function handleReset() {
    setProgramme("");
    setSemester("");
    setCourse_name("");
    fetchResources({});
  }

  function handleQuickCategory(cat) {
    const next = programme === cat ? "" : cat;
    setProgramme(next);
    fetchResources({ programme: next, semester, course_name });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div>
        <h1 className="lms-page-title flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm shadow-violet-600/25">
            <FaLaptop className="h-4 w-4" />
          </span>
          Digital Resource Hub
        </h1>
        <p className="lms-page-subtitle">
          Discover curated open guides, handbooks, reading lists, and reference materials across every topic.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleQuickCategory("")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            programme === ""
              ? "bg-slate-900 text-white shadow-sm"
              : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300"
          }`}
        >
          All Topics
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleQuickCategory(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              programme === cat
                ? "bg-violet-600 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:border-violet-300 hover:text-violet-700"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="lms-card p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label htmlFor="course_name" className="lms-label">
              Resource Title
            </label>
            <div className="relative">
              <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                id="course_name"
                placeholder="e.g. Distributed Systems, Typography, Finance"
                className="lms-input pl-9"
                value={course_name}
                onChange={(e) => setCourse_name(e.target.value)}
              />
            </div>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="programme" className="lms-label">
              Topic Category
            </label>
            <select
              id="programme"
              className="lms-select"
              value={programme}
              onChange={(e) => setProgramme(e.target.value)}
            >
              <option value="">All Topics</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="semester" className="lms-label">
              Format
            </label>
            <select
              id="semester"
              className="lms-select"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            >
              <option value="">All Formats</option>
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          {(programme || semester || course_name) && (
            <button
              type="button"
              onClick={handleReset}
              className="lms-btn-secondary py-2 px-3.5 text-xs"
            >
              <FaTimes className="h-3 w-3" />
              Reset Filters
            </button>
          )}
          <button type="submit" disabled={loading} className="lms-btn-primary">
            <FaSearch className="h-3.5 w-3.5" />
            Filter Resources
          </button>
        </div>
      </form>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="lms-card h-28 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <EmptyState
          icon={FaSearch}
          tone="danger"
          title="No matching resources found"
          description="Try clearing a filter or searching with broader keywords."
          action={
            <button type="button" onClick={handleReset} className="lms-btn-secondary">
              Show All Resources
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Showing {results.length} digital resource{results.length > 1 ? "s" : ""}
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {results.map((item, index) => {
              const isPdf = (item.ques_link || "").toLowerCase().endsWith(".pdf");
              return (
                <motion.a
                  key={item.course_id || index}
                  href={getSafeResourceHref(item.ques_link)}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.04, 0.25) }}
                  className="group lms-card-hover flex items-start gap-4 p-5"
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${
                      isPdf
                        ? "bg-rose-50 text-rose-600"
                        : "bg-violet-50 text-violet-600"
                    }`}
                  >
                    {isPdf ? <FaFilePdf className="h-5 w-5" /> : <FaBookOpen className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {item.course_name}
                      </h3>
                      <FaExternalLinkAlt className="mt-1 h-3 w-3 shrink-0 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        {item.course_id}
                      </span>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        {item.programme}
                      </span>
                      <span className="rounded-md bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                        {item.sem}
                      </span>
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
                        {item.year}
                      </span>
                    </div>
                  </div>
                </motion.a>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default ElibraryPage;
