import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import {
  FaBullseye,
  FaEye,
  FaBookOpen,
  FaDatabase,
  FaUsers,
  FaGlobe,
  FaChevronLeft,
  FaChevronRight,
  FaEnvelope,
  FaUserTie,
} from "react-icons/fa";

import libraryHall from "../assets/images/library-hall.jpg";
import libraryShelves from "../assets/images/library-shelves.jpg";
import libraryLounge from "../assets/images/library-lounge.jpg";

const galleryImages = [
  { src: libraryHall, label: "Main Reading Hall" },
  { src: libraryShelves, label: "Curated Print Stacks" },
  { src: libraryLounge, label: "Digital Resource Lounge" },
];

const stats = [
  { icon: FaBookOpen, value: "Flexible", label: "Custom Catalogs" },
  { icon: FaDatabase, value: "Unified", label: "Digital Resource Hub" },
  { icon: FaUsers, value: "Role-Based", label: "Member Lending" },
  { icon: FaGlobe, value: "Open", label: "For Any Community" },
];

function AboutPage() {
  const [adminDetails, setAdminDetails] = useState({
    name: "Elena Carter",
    role: "Head Librarian",
    email: "admin@pagestry.app",
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    async function fetchAdminDetails() {
      try {
        const response = await axios.get("http://localhost:5001/api/task/search-admin");
        if (response.data.success && response.data.details) {
          setAdminDetails({
            name: response.data.details.name || "Elena Carter",
            role: response.data.details.role || "Head Librarian",
            email: response.data.details.email || "admin@pagestry.app",
          });
        }
      } catch (error) {
        // Keep defaults if backend unavailable
      }
    }
    fetchAdminDetails();
  }, []);

  useEffect(() => {
    if (!isPaused) {
      const intervalId = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % galleryImages.length);
      }, 4500);
      return () => clearInterval(intervalId);
    }
  }, [isPaused]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      {/* Editorial Intro */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E2DFE9] bg-gradient-to-br from-[#F2EFF8] via-[#FFFFFF] to-[#EAF5F6] px-6 py-12 text-center text-[#232129] shadow-card dark:border-[#464646] dark:bg-[#232323] dark:bg-none dark:text-[#E4E4E4] sm:px-12 sm:py-14 transition-colors duration-200">
        <div
          className="pointer-events-none absolute inset-0 opacity-35 dark:opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 0%, #B39CD0 0%, transparent 55%), radial-gradient(circle at 15% 85%, #A8DADC 0%, transparent 45%), radial-gradient(circle at 85% 85%, #FFC1CC 0%, transparent 45%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-3xl">
          <span className="inline-flex items-center rounded-full border border-[#6F52A0]/20 bg-[#EFEAF7] px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#5D418C] dark:border-white/15 dark:bg-white/10 dark:text-[#A8DADC]">
            About Pagestry
          </span>
          <h1 className="mt-4 font-cardi text-3xl font-bold tracking-tight text-[#232129] dark:text-[#E4E4E4] sm:text-5xl">
            Library management, reimagined for everyone.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#5F5C6B] dark:text-slate-300 sm:text-base">
            Pagestry is a general-purpose, open library web application built for community libraries, teams, book clubs, co-working spaces, and personal collections — bringing print lending, digital resources, and real-time analytics together effortlessly.
          </p>
        </div>
      </section>

      {/* Highlights */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ icon: Icon, value, label }) => (
          <div key={label} className="lms-card p-5 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Icon className="h-5 w-5" />
            </div>
            <div className="text-xl font-bold text-slate-900">{value}</div>
            <div className="mt-0.5 text-xs font-medium text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="lms-card p-6 sm:p-8">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <FaBullseye className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Our Mission</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            To make organizing, discovering, and sharing books effortless for any group or community through clean design, fast search, and transparent circulation workflows.
          </p>
        </div>

        <div className="lms-card p-6 sm:p-8">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <FaEye className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Our Vision</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            To power modern reading spaces everywhere — uniting physical shelves and digital handbooks in a single calm, accessible interface.
          </p>
        </div>
      </div>

      {/* Showcase Gallery */}
      <section className="lms-card p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Atmosphere Gallery</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hover to pause or select a preview below
            </p>
          </div>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-600">
            {currentIndex + 1} / {galleryImages.length}
          </span>
        </div>

        <div
          className="relative h-72 sm:h-[420px] w-full overflow-hidden rounded-2xl bg-slate-100"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={currentIndex}
              src={galleryImages[currentIndex].src}
              alt={galleryImages[currentIndex].label}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="h-full w-full object-cover"
            />
          </AnimatePresence>

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent p-5 text-white">
            <p className="text-base font-bold">{galleryImages[currentIndex].label}</p>
          </div>

          <button
            type="button"
            aria-label="Previous gallery image"
            onClick={() =>
              setCurrentIndex(
                currentIndex === 0 ? galleryImages.length - 1 : currentIndex - 1
              )
            }
            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white transition"
          >
            <FaChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next gallery image"
            onClick={() =>
              setCurrentIndex((currentIndex + 1) % galleryImages.length)
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white transition"
          >
            <FaChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {galleryImages.map((img, idx) => (
            <button
              key={img.label}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`relative h-20 overflow-hidden rounded-xl border-2 transition-all ${
                currentIndex === idx
                  ? "border-blue-600 ring-2 ring-blue-600/20 opacity-100"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <img src={img.src} alt={img.label} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </section>

      {/* Curator & Support */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="lms-card flex items-center gap-5 p-6">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
            <FaUserTie className="h-7 w-7 text-blue-400" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600">
              Library Curator
            </span>
            <h3 className="mt-1 text-lg font-bold text-slate-900">{adminDetails.name}</h3>
            <p className="text-sm text-slate-500">{adminDetails.role}</p>
          </div>
        </div>

        <div className="lms-card p-6">
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Support & Inquiries
          </span>
          <h3 className="mt-1 text-lg font-bold text-slate-900">Pagestry Library Desk</h3>
          <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
            <FaEnvelope className="h-3.5 w-3.5 text-blue-600" />
            <span>{adminDetails.email}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default AboutPage;
