import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FaHistory, FaSearch, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import api from "../../utils/api";
import EmptyState from "../../components/ui/EmptyState";

const ACTION_COLORS = {
  "Book Added": "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300",
  "Book Issued": "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300",
  "Book Returned": "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/15 dark:text-blue-300",
  "Book Edited": "bg-cyan-50 text-cyan-700 ring-cyan-600/20 dark:bg-cyan-500/15 dark:text-cyan-300",
  "Book Deleted": "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300",
  "Borrow Request": "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/15 dark:text-violet-300",
  "Return Request": "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/15 dark:text-indigo-300",
};

const PAGE_SIZE = 10;

function AdmLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    api
      .get("/task/logs")
      .then((res) => setLogs(res.data?.success ? res.data.data : []))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        (l.title || "").toLowerCase().includes(q) ||
        (l.name || "").toLowerCase().includes(q) ||
        (l.book_id || "").toLowerCase().includes(q) ||
        (l.mode_of_operation || "").toLowerCase().includes(q)
    );
  }, [logs, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="lms-page-title flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 dark:bg-blue-600 text-white">
              <FaHistory className="h-4 w-4" />
            </span>
            Activity & Audit Logs
          </h1>
          <p className="lms-page-subtitle">
            Server-recorded audit trail of catalog edits, borrowing, returns, and requests.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search logs by book, user, action…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="lms-input pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="lms-card p-6 space-y-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-11 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : paged.length === 0 ? (
        <EmptyState
          icon={FaHistory}
          title="No matching audit events"
          description="Try clearing your search filter."
        />
      ) : (
        <div className="lms-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Operation</th>
                  <th className="px-4 py-3.5">Action</th>
                  <th className="px-4 py-3.5">Book</th>
                  <th className="px-4 py-3.5">Actor</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paged.map((row) => (
                  <tr
                    key={row.operation_id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {row.operation_id}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`lms-badge ${
                          ACTION_COLORS[row.mode_of_operation] ||
                          "bg-slate-100 text-slate-700 ring-slate-500/20"
                        }`}
                      >
                        {row.mode_of_operation}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {row.title}
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">{row.book_id}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{row.name}</div>
                      <div className="text-[11px] text-slate-400">{row.email}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {row.role}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Page <strong className="font-mono">{page}</strong> of{" "}
              <strong className="font-mono">{totalPages}</strong> ({filtered.length} records)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="lms-btn-secondary py-1.5 px-2.5 text-xs"
              >
                <FaChevronLeft className="h-2.5 w-2.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="lms-btn-secondary py-1.5 px-2.5 text-xs"
              >
                Next
                <FaChevronRight className="h-2.5 w-2.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default AdmLogs;
