import React from "react";
import { FaBookOpen } from "react-icons/fa";

const COVER_PALETTES = [
  "from-slate-800 via-slate-900 to-blue-950",
  "from-blue-700 via-blue-800 to-indigo-950",
  "from-emerald-700 via-teal-800 to-slate-900",
  "from-indigo-700 via-violet-800 to-slate-900",
  "from-amber-700 via-orange-800 to-stone-900",
];

function BookCover({ image, title = "Book", author = "", size = "md", className = "" }) {
  const sizeClasses = {
    sm: "w-20 h-28",
    md: "w-28 h-36 sm:w-28 sm:h-40",
    lg: "w-full max-w-[280px] aspect-[3/4]",
  };

  const paletteIndex =
    title.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % COVER_PALETTES.length;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 shadow-sm ${sizeClasses[size] || sizeClasses.md} ${className}`}
    >
      {image ? (
        <img
          src={image.startsWith("data:") || image.startsWith("http") ? image : `data:image/jpeg;base64,${image}`}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col justify-between bg-gradient-to-br p-3 text-white ${COVER_PALETTES[paletteIndex]}`}
        >
          {/* Subtle spine highlight */}
          <div className="absolute inset-y-0 left-0 w-2 bg-white/10" />
          <div className="flex items-center justify-between opacity-70">
            <FaBookOpen className="h-3.5 w-3.5" />
            <span className="h-1 w-6 rounded-full bg-white/30" />
          </div>
          <div className="relative z-10">
            <p className="font-cardi text-xs font-bold leading-snug line-clamp-3">
              {title}
            </p>
            {author && size === "lg" && (
              <p className="mt-1.5 text-[11px] text-white/70 line-clamp-1">{author}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default BookCover;
