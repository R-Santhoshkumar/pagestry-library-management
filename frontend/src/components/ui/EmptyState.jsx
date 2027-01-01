import React from "react";
import { FaSearch } from "react-icons/fa";

function EmptyState({
  icon: Icon = FaSearch,
  title = "Nothing to show yet",
  description = "Try adjusting your criteria or check back later.",
  tone = "neutral",
  action = null,
}) {
  const toneStyles = {
    neutral: "bg-slate-100 text-slate-500",
    danger: "bg-rose-50 text-rose-500",
    primary: "bg-blue-50 text-blue-600",
    warning: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="lms-card flex flex-col items-center justify-center px-6 py-14 text-center">
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${
          toneStyles[tone] || toneStyles.neutral
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
