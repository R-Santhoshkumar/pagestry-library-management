import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaQuestionCircle, FaBookMedical, FaUndoAlt, FaLaptop, FaEnvelope } from "react-icons/fa";

const faqs = [
  {
    icon: FaBookMedical,
    q: "How do I borrow a book?",
    a: "Open Services → Borrow Book to browse the catalog, select an Available title, enter your member details, and confirm with the 6-digit OTP verification code.",
  },
  {
    icon: FaUndoAlt,
    q: "How do I return a borrowed book?",
    a: "Go to Services → Return Book, select your active checkout record, and submit a return request. The librarian will confirm check-in once the copy is received.",
  },
  {
    icon: FaLaptop,
    q: "What is inside the Digital Hub?",
    a: "The Digital Hub hosts open guides, handbooks, reading lists, cheatsheets, and archives organized by topic and format — accessible anytime with zero checkout required.",
  },
];

function HelpPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="lms-page-title flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <FaQuestionCircle className="h-4 w-4" />
          </span>
          Help Center
        </h1>
        <p className="lms-page-subtitle">
          Everything you need to know about borrowing, returning, and exploring Pagestry.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {faqs.map(({ icon: Icon, q, a }) => (
          <div key={q} className="lms-card p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Icon className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">{q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{a}</p>
          </div>
        ))}
      </div>

      <div className="lms-card flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
            <FaEnvelope className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Need further assistance?</h3>
            <p className="text-xs text-slate-500">Reach the library desk at admin@pagestry.app</p>
          </div>
        </div>
        <Link to="/About" className="lms-btn-secondary">
          About Pagestry
        </Link>
      </div>
    </motion.div>
  );
}

export default HelpPage;
