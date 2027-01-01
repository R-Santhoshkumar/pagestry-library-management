import React, { useState, useEffect } from "react";
import { Doughnut, Bar } from "react-chartjs-2";
import { motion } from "framer-motion";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  LineElement,
} from "chart.js";
import {
  FaBook,
  FaCheckCircle,
  FaClipboardList,
  FaExclamationTriangle,
  FaChartPie,
} from "react-icons/fa";
import { useTheme } from "../context/ThemeContext";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  LineElement
);

const DARK_PALETTE = [
  "#A8DADC",
  "#FFC1CC",
  "#B39CD0",
  "#84C7CA",
  "#F4A8B8",
  "#9B82BE",
  "#D4E8E9",
];

const LIGHT_PALETTE = [
  "#1F6E75",
  "#C44563",
  "#6F52A0",
  "#38989F",
  "#D96B84",
  "#8B6FB8",
  "#5BA8AE",
];

const GENRE_LABELS = {
  TEC: "Technology",
  FIC: "Fiction",
  SCI: "Science",
  BUS: "Business",
  HIS: "History",
  DES: "Design",
  CS: "CS",
  A: "A Series",
  R: "R Series",
};

function DoughnutCard({ title, subtitle, dataMap, labels, colors, unit = "items" }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const activeColors = colors || (isDark ? DARK_PALETTE : LIGHT_PALETTE);
  const keys = labels || Object.keys(dataMap || {});
  const values = Object.values(dataMap || {});
  const total = values.reduce((acc, v) => acc + (Number(v) || 0), 0);

  const chartData = {
    labels: keys,
    datasets: [
      {
        data: total > 0 ? values : [1],
        backgroundColor:
          total > 0 ? activeColors.slice(0, keys.length) : [isDark ? "#464646" : "#E2DFE9"],
        borderWidth: 2,
        borderColor: isDark ? "#353535" : "#FFFFFF",
        hoverOffset: total > 0 ? 6 : 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "68%",
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: total > 0,
        backgroundColor: isDark ? "#232323" : "#232129",
        titleColor: "#E4E4E4",
        bodyColor: "#A8DADC",
        borderColor: isDark ? "#464646" : "#3E3B47",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
      },
    },
  };

  return (
    <div className="lms-card flex flex-col p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      <div className="flex flex-1 flex-col items-center gap-6 sm:flex-row">
        <div className="relative h-44 w-44 shrink-0">
          <Doughnut data={chartData} options={options} />
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
              {total}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Total {unit}
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-2.5">
          {keys.length === 0 ? (
            <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
              No records available yet.
            </div>
          ) : (
            keys.map((label, idx) => {
              const count = Number(values[idx]) || 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={label} className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: total > 0 ? activeColors[idx % activeColors.length] : "#CBD5E1",
                      }}
                    />
                    <span className="truncate text-sm font-medium text-slate-700">
                      {label}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 shrink-0">
                    <span className="font-mono text-sm font-bold tabular-nums text-slate-900">
                      {count}
                    </span>
                    <span className="w-9 text-right font-mono text-[11px] text-slate-400">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

const Dashboard = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const activePalette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
  const [data, setData] = useState({
    bookIdData: {},
    statusData: { available: 0, issued: 0, onDue: 0 },
    programmeData: {},
    semesterData: {},
  });
  const [apiState, setApiState] = useState("loading");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://localhost:5001/api/task/dashboard-data");
        const result = await response.json();
        if (result.success) {
          setData({
            bookIdData: result.data.bookIdData || {},
            statusData: result.data.statusData || { available: 0, issued: 0, onDue: 0 },
            programmeData: result.data.programmeData || {},
            semesterData: result.data.semesterData || {},
          });
          setApiState("live");
        } else {
          setApiState("offline");
        }
      } catch (error) {
        setApiState("offline");
      }
    };
    fetchData();
  }, []);

  const genreKeys = Object.keys(data.bookIdData);
  const genreLabels = genreKeys.map((k) => GENRE_LABELS[k] || k);
  const totalCataloged = Object.values(data.bookIdData).reduce((s, n) => s + (Number(n) || 0), 0);
  const totalResources = Object.values(data.programmeData).reduce((s, n) => s + (Number(n) || 0), 0);

  const kpis = [
    { label: "Total Books", value: totalCataloged, icon: FaBook, bg: "bg-blue-50 text-blue-600" },
    { label: "Available", value: data.statusData.available || 0, icon: FaCheckCircle, bg: "bg-emerald-50 text-emerald-600" },
    { label: "Issued", value: data.statusData.issued || 0, icon: FaClipboardList, bg: "bg-amber-50 text-amber-600" },
    { label: "Overdue", value: data.statusData.onDue || 0, icon: FaExclamationTriangle, bg: "bg-rose-50 text-rose-600" },
  ];

  const barChartData = {
    labels: genreLabels.length > 0 ? genreLabels : ["No Data"],
    datasets: [
      {
        label: "Books per Category",
        data: genreKeys.length > 0 ? Object.values(data.bookIdData) : [0],
        backgroundColor: activePalette.slice(0, Math.max(genreKeys.length, 1)),
        borderRadius: 10,
        maxBarThickness: 56,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark ? "#232323" : "#232129",
        titleColor: "#E4E4E4",
        bodyColor: "#A8DADC",
        borderColor: isDark ? "#464646" : "#3E3B47",
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: isDark ? "#C8C8C8" : "#4D4A59", font: { family: "Onest", weight: "600" } },
      },
      y: {
        beginAtZero: true,
        grid: { color: isDark ? "#424242" : "#ECEAF2" },
        ticks: { color: isDark ? "#A0A0A0" : "#6E6A7A", precision: 0 },
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="lms-page-title flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/25">
              <FaChartPie className="h-4 w-4" />
            </span>
            Library Analytics
          </h1>
          <p className="lms-page-subtitle">
            Live overview of your print collection, circulation health, and digital resources.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 ring-inset ${
            apiState === "live"
              ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
              : apiState === "loading"
              ? "bg-blue-50 text-blue-700 ring-blue-600/20"
              : "bg-amber-50 text-amber-800 ring-amber-600/25"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              apiState === "live"
                ? "bg-emerald-500"
                : apiState === "loading"
                ? "bg-blue-500 animate-pulse"
                : "bg-amber-500"
            }`}
          />
          {apiState === "live" ? "Live MySQL Data" : apiState === "loading" ? "Loading…" : "Backend Offline"}
        </span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, bg }) => (
          <div key={label} className="lms-card p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
              </span>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${bg}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 font-mono text-3xl font-bold tabular-nums text-slate-900">
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Doughnut Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DoughnutCard
          title="Books by Category"
          subtitle="Inventory across catalog shelf sections"
          dataMap={data.bookIdData}
          labels={genreLabels}
          unit="books"
        />

        <DoughnutCard
          title="Circulation Status"
          subtitle="Available vs issued vs overdue copies"
          dataMap={data.statusData}
          labels={["Available", "Issued", "Overdue"]}
          colors={isDark ? ["#A8DADC", "#B39CD0", "#FFC1CC"] : ["#1F6E75", "#6F52A0", "#C44563"]}
          unit="books"
        />

        <DoughnutCard
          title="Digital Hub by Topic"
          subtitle={`${totalResources} curated open resources`}
          dataMap={data.programmeData}
          unit="items"
        />

        <DoughnutCard
          title="Digital Hub by Format"
          subtitle="Breakdown by guides, handbooks, archives & more"
          dataMap={data.semesterData}
          colors={
            isDark
              ? ["#A8DADC", "#B39CD0", "#FFC1CC", "#84C7CA", "#F4A8B8", "#9B82BE"]
              : ["#1F6E75", "#6F52A0", "#C44563", "#38989F", "#D96B84", "#8B6FB8"]
          }
          unit="items"
        />
      </div>

      {/* Bar Chart */}
      <div className="lms-card p-5 sm:p-6">
        <div className="mb-5">
          <h3 className="text-base font-bold text-slate-900">Collection Volume by Genre</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare the number of cataloged titles across each shelf section
          </p>
        </div>
        <div className="h-72 w-full">
          <Bar data={barChartData} options={barOptions} />
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
