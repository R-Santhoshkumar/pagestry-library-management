import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import api from "../../utils/api";
import {
  FaBell,
  FaPlus,
  FaBookReader,
  FaUndoAlt,
  FaFileUpload,
  FaEdit,
  FaTrash,
  FaArrowRight,
  FaInbox,
} from "react-icons/fa";
import BookInfoBar from "../../components/BookInfoBar";
import QuoteCarousel from "../../components/QuoteCarousel";
import StatusBadge from "../../components/ui/StatusBadge";

const ADMIN_SHORTCUTS = [
  { label: "Add Book", desc: "Single or bulk Excel import", to: "/AdmAddBook", icon: FaPlus, color: "bg-blue-50 text-blue-600" },
  { label: "Issue Book", desc: "Lend directly to a borrower", to: "/AdmBorrowBook", icon: FaBookReader, color: "bg-emerald-50 text-emerald-600" },
  { label: "Return Book", desc: "Confirm returned copies", to: "/AdmReturnBook", icon: FaUndoAlt, color: "bg-amber-50 text-amber-600" },
  { label: "Add Resource", desc: "Publish PDF or web guide", to: "/AdmAddQuestion", icon: FaFileUpload, color: "bg-violet-50 text-violet-600" },
  { label: "Edit Book", desc: "Update book info & cover", to: "/AdmEditPage", icon: FaEdit, color: "bg-cyan-50 text-cyan-600" },
  { label: "Delete Book", desc: "Remove available records", to: "/AdmDeleteBook", icon: FaTrash, color: "bg-rose-50 text-rose-600" },
];

function AdmHome() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await api.get("/task/notifications");
        setNotifications(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-[#E2DFE9] bg-gradient-to-br from-[#F2EFF8] via-[#FFFFFF] to-[#EAF5F6] p-6 sm:p-8 text-[#232129] shadow-card dark:border-[#464646] dark:bg-[#232323] dark:bg-none dark:text-[#E4E4E4] transition-colors duration-200">
        <div
          className="pointer-events-none absolute inset-0 opacity-35 dark:opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, #A8DADC 0%, transparent 45%), radial-gradient(circle at 15% 90%, #FFC1CC 0%, transparent 42%)",
          }}
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#1F6E75] dark:text-[#A8DADC]">
              Administrator Command Center
            </span>
            <h1 className="mt-1 font-cardi text-2xl sm:text-3xl font-bold text-[#232129] dark:text-[#E4E4E4]">
              Welcome back, Librarian
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-[#5F5C6B] dark:text-slate-300">
              Review pending borrow & return requests, update catalog inventory, and monitor circulation metrics.
            </p>
          </div>
          <Link to="/AdmAddBook" className="lms-btn-primary">
            <FaPlus className="h-3.5 w-3.5" />
            Add New Book
          </Link>
        </div>
      </div>

      {/* Shortcuts Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {ADMIN_SHORTCUTS.map(({ label, desc, to, icon: Icon, color }) => (
          <Link
            key={to}
            to={to}
            className="group lms-card-hover flex flex-col p-4"
          >
            <div
              className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${color} transition-transform group-hover:scale-105`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
              {label}
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">{desc}</p>
          </Link>
        ))}
      </div>

      {/* Main Split: Notifications Feed + Live Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Notifications Feed */}
        <div className="lms-card flex flex-col p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <FaBell className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Pending Requests</h2>
                <p className="text-xs text-slate-500">Borrow & return approvals awaiting action</p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
              {notifications.length}
            </span>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[420px] pr-1">
            {loading ? (
              <div className="py-12 text-center text-sm text-slate-400">
                Checking for pending requests…
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-14 text-center px-4">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
                  <FaInbox className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold text-slate-700">You’re all caught up</p>
                <p className="mt-1 text-xs text-slate-500 max-w-xs">
                  New member borrow and return requests will appear here automatically.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <Link
                  to={`/notification/${notification.request_id}`}
                  key={notification.request_id}
                  className="group flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 transition-all hover:border-blue-300 hover:bg-blue-50/40"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {notification.borrower_name}
                      </span>
                      <StatusBadge status={notification.status} />
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-600">
                      {notification.title}
                    </p>
                  </div>
                  <FaArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:translate-x-0.5 group-hover:text-blue-600 transition-all" />
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <BookInfoBar />
          <div className="flex-1">
            <QuoteCarousel />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default AdmHome;
