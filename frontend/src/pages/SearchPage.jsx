import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaSearch, FaSlidersH, FaArrowRight } from "react-icons/fa";

function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleNormalSearch = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:5001/search?q=${searchQuery}`);
      const data = await response.json();
      navigate("/ResultPage", { state: { searchResult: data } });
    } catch (error) {
      console.error("Error during normal search:", error);
      navigate("/ResultPage", { state: { searchResult: [] } });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="lms-page-title">Catalog Search</h1>
        <p className="lms-page-subtitle">
          Quickly locate books by title or switch to multi-field advanced search.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="lms-card p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FaSearch className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Quick Search</h2>
          <p className="mt-1 text-sm text-slate-500">
            Directly search by book title to view availability and shelf details.
          </p>
          <form onSubmit={handleNormalSearch} className="mt-5 flex gap-2">
            <input
              type="text"
              placeholder="Enter book name…"
              className="lms-input flex-1"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="lms-btn-primary shrink-0">
              Search
            </button>
          </form>
        </div>

        <div className="lms-card flex flex-col justify-between p-6">
          <div>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FaSlidersH className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Advanced Search</h2>
            <p className="mt-1 text-sm text-slate-500">
              Filter simultaneously by title, author, publisher, ISBN, Book ID, and publication year.
            </p>
          </div>
          <NavLink to="/Services" className="lms-btn-dark mt-5 w-full">
            Open Advanced Search
            <FaArrowRight className="h-3.5 w-3.5" />
          </NavLink>
        </div>
      </div>
    </motion.div>
  );
}

export default SearchPage;
