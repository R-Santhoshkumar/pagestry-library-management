import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaArrowRight,
  FaBookMedical,
  FaUndoAlt,
  FaLaptop,
  FaChartPie,
  FaChevronLeft,
  FaChevronRight,
  FaBookOpen,
  FaDatabase,
  FaUsers,
} from "react-icons/fa";
import BookInfoBar from "../components/BookInfoBar";
import QuoteCarousel from "../components/QuoteCarousel";

import libraryHall from "../assets/images/library-hall.jpg";
import libraryShelves from "../assets/images/library-shelves.jpg";
import libraryLounge from "../assets/images/library-lounge.jpg";

const gallerySlides = [
  {
    src: libraryHall,
    caption: "Sunlit Main Reading Hall",
    sub: "A calm, welcoming space designed for deep reading and discovery",
  },
  {
    src: libraryShelves,
    caption: "Curated Print Collections",
    sub: "Hand-picked titles across Technology, Fiction, Science, Business & History",
  },
  {
    src: libraryLounge,
    caption: "Digital Resource Lounge",
    sub: "Seamless access to handbooks, guides, archives, and online reading lists",
  },
];

const quickActions = [
  {
    title: "Browse & Borrow",
    desc: "Explore the live catalog, filter by genre or author, and submit an OTP-verified request.",
    to: "/Services",
    icon: FaBookMedical,
    accent: "bg-blue-50 text-blue-600",
  },
  {
    title: "Return a Book",
    desc: "Locate your checked-out books and initiate a quick check-in request.",
    to: "/ReturnServices",
    icon: FaUndoAlt,
    accent: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Digital Resource Hub",
    desc: "Open curated guides, handbooks, cheatsheets, and archival collections.",
    to: "/Elibrary",
    icon: FaLaptop,
    accent: "bg-violet-50 text-violet-600",
  },
  {
    title: "Live Analytics",
    desc: "Visualize inventory health, category distribution, and circulation activity.",
    to: "/Dashboard",
    icon: FaChartPie,
    accent: "bg-amber-50 text-amber-600",
  },
];

const highlights = [
  { icon: FaBookOpen, value: "Open", label: "For Teams & Communities" },
  { icon: FaDatabase, value: "24/7", label: "Digital Resource Hub" },
  { icon: FaUsers, value: "Instant", label: "Borrow & Return Flows" },
];

function HomePage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!isPaused) {
      const intervalId = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % gallerySlides.length);
      }, 4800);
      return () => clearInterval(intervalId);
    }
  }, [isPaused]);

  const currentSlide = gallerySlides[currentIndex];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-3xl border border-[#E2DFE9] bg-gradient-to-br from-[#F2EFF8] via-[#FFFFFF] to-[#EAF5F6] px-6 py-10 text-[#232129] shadow-card dark:border-[#464646] dark:bg-[#232323] dark:bg-none dark:text-[#E4E4E4] sm:px-10 sm:py-12 transition-colors duration-200"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 20%, #A8DADC 0%, transparent 40%), radial-gradient(circle at 82% 25%, #FFC1CC 0%, transparent 38%), radial-gradient(circle at 55% 95%, #B39CD0 0%, transparent 45%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-15" />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#1F6E75]/20 bg-[#E2F2F3]/80 px-3 py-1 text-xs font-semibold tracking-wide text-[#1F6E75] dark:border-white/15 dark:bg-white/10 dark:text-[#A8DADC] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1F6E75] dark:bg-[#A8DADC]" />
              Pagestry Open Library Platform
            </span>
            <h1 className="mt-4 font-cardi text-3xl font-bold leading-tight tracking-tight text-[#232129] dark:text-[#E4E4E4] sm:text-4xl lg:text-[46px]">
              A sleek, modern home for every book you share.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5F5C6B] dark:text-slate-300 sm:text-base">
              Built for public libraries, reading clubs, workplaces, and personal collections. Browse your live catalog, handle OTP-verified borrowing and returns, organize digital guides, and track real-time insights in one place.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/Services"
                className="lms-btn-primary py-3"
              >
                Explore Catalog
                <FaArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/Elibrary"
                className="lms-btn-secondary py-3"
              >
                Open Digital Hub
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 lg:col-span-5 lg:grid-cols-1">
            {highlights.map(({ icon: Icon, value, label }) => (
              <div
                key={label}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-2xl border border-[#E2DFE9] bg-white/75 p-4 dark:border-white/10 dark:bg-white/5 backdrop-blur-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFEAF7] text-[#6F52A0] dark:bg-[#A8DADC]/15 dark:text-[#A8DADC]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold text-[#232129] dark:text-white">
                    {value}
                  </div>
                  <div className="text-xs font-medium text-[#5F5C6B] dark:text-slate-400">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Main Content Split: Visual Showcase + Live Status/Quotes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="lms-card overflow-hidden p-4 sm:p-5 lg:col-span-7 flex flex-col"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                Spaces & Collections
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Designed for effortless browsing and quiet focus
              </p>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-600 tabular-nums">
              {String(currentIndex + 1).padStart(2, "0")} / {String(gallerySlides.length).padStart(2, "0")}
            </span>
          </div>

          <div
            className="relative h-72 sm:h-[360px] w-full overflow-hidden rounded-2xl bg-slate-100 flex-1"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={currentIndex}
                src={currentSlide.src}
                alt={currentSlide.caption}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent p-5 pt-14 text-white">
              <h3 className="text-base sm:text-lg font-bold tracking-tight">
                {currentSlide.caption}
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 mt-0.5">
                {currentSlide.sub}
              </p>
            </div>

            <button
              type="button"
              aria-label="Previous image"
              onClick={() =>
                setCurrentIndex(
                  currentIndex === 0 ? gallerySlides.length - 1 : currentIndex - 1
                )
              }
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md backdrop-blur-sm transition hover:bg-white hover:scale-105"
            >
              <FaChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() =>
                setCurrentIndex((currentIndex + 1) % gallerySlides.length)
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md backdrop-blur-sm transition hover:bg-white hover:scale-105"
            >
              <FaChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            {gallerySlides.map((slide, idx) => (
              <button
                key={slide.caption}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setCurrentIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  currentIndex === idx
                    ? "w-7 bg-blue-600"
                    : "w-2 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="flex flex-col gap-6 lg:col-span-5"
        >
          <BookInfoBar />
          <div className="flex-1">
            <QuoteCarousel />
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <section className="pt-2">
        <div className="mb-4">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Quick Services
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Jump straight into your library workflows
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.06 * idx }}
              >
                <Link
                  to={action.to}
                  className="group lms-card-hover flex h-full flex-col p-5"
                >
                  <div
                    className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${action.accent} transition-transform duration-150 group-hover:scale-105`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {action.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-500">
                    {action.desc}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                    Open
                    <FaArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
