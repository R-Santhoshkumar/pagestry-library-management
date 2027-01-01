import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaBook,
  FaCheckCircle,
  FaClipboardList,
  FaHandsHelping,
  FaExclamationCircle,
} from "react-icons/fa";

const BookInfoBar = () => {
  const [bookData, setBookData] = useState({
    totalBooks: 0,
    booksPresent: 0,
    booksTaken: 0,
    booksToBeReturned: 0,
    booksOnDue: 0,
    requestedCount: 0,
  });
  const [status, setStatus] = useState("loading"); // loading | live | offline

  useEffect(() => {
    axios
      .get("http://localhost:5001/api/task/bookinfostatus")
      .then((response) => {
        setBookData(response.data);
        setStatus("live");
      })
      .catch(() => {
        setStatus("offline");
      });
  }, []);

  const total = Math.max(bookData.totalBooks || 0, 1);

  const metrics = [
    {
      label: "Total Books in Library",
      value: bookData.totalBooks || 0,
      icon: FaBook,
      iconBg: "bg-[#EFEAF7] text-[#5D418C] dark:bg-[#B39CD0]/18 dark:text-[#B39CD0]",
      barColor: "bg-[#6F52A0] dark:bg-[#B39CD0]",
      pct: bookData.totalBooks ? 100 : 0,
    },
    {
      label: "Available at Present",
      value: bookData.booksPresent || 0,
      icon: FaCheckCircle,
      iconBg: "bg-[#E2F2F3] text-[#1F6E75] dark:bg-[#A8DADC]/18 dark:text-[#A8DADC]",
      barColor: "bg-[#1F6E75] dark:bg-[#A8DADC]",
      pct: Math.round(((bookData.booksPresent || 0) / total) * 100),
    },
    {
      label: "Currently Issued",
      value: bookData.booksTaken || 0,
      icon: FaClipboardList,
      iconBg: "bg-[#EFEAF7] text-[#6F52A0] dark:bg-[#B39CD0]/15 dark:text-[#CBB8E3]",
      barColor: "bg-[#8D71BD] dark:bg-[#CBB8E3]",
      pct: Math.round(((bookData.booksTaken || 0) / total) * 100),
    },
    {
      label: "Pending Requests",
      value: bookData.requestedCount || 0,
      icon: FaHandsHelping,
      iconBg: "bg-[#E2F2F3] text-[#1F6E75] dark:bg-[#A8DADC]/15 dark:text-[#A8DADC]",
      barColor: "bg-[#43939A] dark:bg-[#89C2C5]",
      pct: Math.round(((bookData.requestedCount || 0) / total) * 100),
    },
    {
      label: "Books Overdue",
      value: bookData.booksOnDue || 0,
      icon: FaExclamationCircle,
      iconBg: "bg-[#FCE9EE] text-[#B53D5A] dark:bg-[#FFC1CC]/18 dark:text-[#FFC1CC]",
      barColor: "bg-[#C44563] dark:bg-[#FFC1CC]",
      pct: Math.round(((bookData.booksOnDue || 0) / total) * 100),
    },
  ];

  return (
    <div className="lms-card w-full p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Library Books Status
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live snapshot of catalog inventory
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
            status === "live"
              ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
              : status === "loading"
              ? "bg-blue-50 text-blue-700 ring-blue-600/20"
              : "bg-slate-100 text-slate-600 ring-slate-500/20"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              status === "live"
                ? "bg-emerald-500"
                : status === "loading"
                ? "bg-blue-500 animate-pulse"
                : "bg-slate-400"
            }`}
          />
          {status === "live" ? "Live" : status === "loading" ? "Syncing" : "API Offline"}
        </span>
      </div>

      <div className="space-y-3.5">
        {metrics.map(({ label, value, icon: Icon, iconBg, barColor, pct }) => (
          <div key={label} className="group">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBg} transition-transform duration-150 group-hover:scale-105`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-medium text-slate-700">
                    {label}
                  </span>
                  <span className="font-mono text-base font-bold tabular-nums text-slate-900">
                    {value}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE9F2] dark:bg-[#242424]">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BookInfoBar;
