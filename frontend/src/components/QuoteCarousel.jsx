import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaQuoteLeft } from "react-icons/fa";

const quotes = [
  {
    quote:
      "The very existence of libraries affords the best evidence that we may yet have hope for the future of man.",
    author: "T.S. Eliot",
  },
  {
    quote: "Libraries are the true universities of the poor.",
    author: "Charles B. Fee",
  },
  {
    quote: "Without libraries what have we? We have no past and no future.",
    author: "Ray Bradbury",
  },
  {
    quote:
      "A library card is the most important key a person can hold in a hand.",
    author: "Barbara Kingsolver",
  },
  {
    quote:
      "Libraries store the energy that fuels the imagination. They open up windows to the world and inspire us to explore and achieve.",
    author: "Sidney Sheldon",
  },
  {
    quote: "A library is not a luxury but one of the necessities of life.",
    author: "Henry Ward Beecher",
  },
  {
    quote: "I have always imagined that Paradise will be a kind of library.",
    author: "Jorge Luis Borges",
  },
  {
    quote: "When in doubt go to the library.",
    author: "J.K. Rowling",
  },
  {
    quote:
      "The only thing that you absolutely have to know, is the location of the library.",
    author: "Albert Einstein",
  },
  {
    quote:
      "A library is the delivery room for the birth of ideas, a place where history comes to life.",
    author: "Norman Cousins",
  },
];

const QuoteCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(
    () => Math.floor(Math.random() * quotes.length)
  );

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % quotes.length);
    }, 6000);
    return () => clearInterval(intervalId);
  }, []);

  const currentQuote = quotes[currentIndex];

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#E2DFE9] bg-[#F0EEF5] p-6 text-[#232129] dark:border-[#464646] dark:bg-[#232323] dark:text-[#E4E4E4] shadow-card transition-colors duration-200">
      {/* Subtle pastel ambient glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#A8DADC]/35 dark:bg-[#A8DADC]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-[#FFC1CC]/35 dark:bg-[#FFC1CC]/15 blur-3xl" />

      <div className="relative z-10 flex items-center gap-2 text-[#1F6E75] dark:text-[#A8DADC]">
        <FaQuoteLeft className="h-5 w-5 opacity-90" />
        <span className="text-[11px] font-bold uppercase tracking-widest text-[#5F5C6B] dark:text-[#B4B4B4]">
          Daily Reading Note
        </span>
      </div>

      <div className="relative z-10 my-5 min-h-[104px] flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
          >
            <p className="font-cardi text-lg sm:text-[19px] italic leading-relaxed text-[#232129] dark:text-slate-100">
              “{currentQuote.quote}”
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-[#B53D5A] dark:text-[#FFC1CC]">
              — {currentQuote.author}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative z-10 flex items-center gap-1.5">
        {quotes.map((_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Show quote ${index + 1}`}
            onClick={() => setCurrentIndex(index)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              currentIndex === index
                ? "w-6 bg-[#6F52A0] dark:bg-[#B39CD0]"
                : "w-1.5 bg-[#232129]/20 hover:bg-[#232129]/40 dark:bg-white/20 dark:hover:bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default QuoteCarousel;
