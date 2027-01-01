import React, { useState, useRef } from "react";
import { FaTrash } from "react-icons/fa";

function HoldToConfirmButton({
  onConfirm,
  disabled = false,
  label = "Hold to Delete",
  holdMs = 1500,
}) {
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const startRef = useRef(null);

  const stop = () => {
    if (timerRef.current) {
      cancelAnimationFrame(timerRef.current);
      timerRef.current = null;
    }
    setProgress(0);
  };

  const start = () => {
    if (disabled) return;
    startRef.current = performance.now();
    const tick = (now) => {
      const pct = Math.min(((now - startRef.current) / holdMs) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        stop();
        onConfirm?.();
      } else {
        timerRef.current = requestAnimationFrame(tick);
      }
    };
    timerRef.current = requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onMouseDown={start}
      onMouseUp={stop}
      onMouseLeave={stop}
      onTouchStart={start}
      onTouchEnd={stop}
      className="relative overflow-hidden inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#FFC1CC] px-5 py-2.5 text-sm font-bold text-[#3A1620] shadow-glow-pink select-none transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <span
        className="pointer-events-none absolute inset-y-0 left-0 bg-[#E08A9A]/70 transition-none"
        style={{ width: `${progress}%` }}
      />
      <FaTrash className="relative z-10 h-3.5 w-3.5" />
      <span className="relative z-10">
        {progress > 0 ? `Holding… ${Math.round(progress)}%` : label}
      </span>
    </button>
  );
}

export default HoldToConfirmButton;
