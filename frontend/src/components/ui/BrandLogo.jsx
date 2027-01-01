import React from "react";

function BrandLogo({ dark = false, compact = false, subtitle = "Open Library" }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B39CD0] text-[#1F1B24] shadow-glow">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 7h7M9 11h5"
            stroke="#16292B"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span
            className={`text-[15px] font-bold tracking-tight ${
              dark ? "text-[#E4E4E4]" : "text-[#2C2C2C] dark:text-[#E4E4E4]"
            }`}
          >
            Page<span className="text-[#A8DADC] font-semibold">stry</span>
          </span>
          <span className="text-[10px] font-semibold tracking-widest uppercase text-[#B4B4B4]">
            {subtitle}
          </span>
        </div>
      )}
    </div>
  );
}

export default BrandLogo;
