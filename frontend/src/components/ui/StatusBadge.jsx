import React from "react";

const STATUS_MAP = {
  Available: {
    bg: "bg-[#E2F2F3] dark:bg-[#A8DADC]/15",
    text: "text-[#1F6E75] dark:text-[#A8DADC]",
    ring: "ring-[#1F6E75]/20 dark:ring-[#A8DADC]/35",
    dot: "bg-[#1F6E75] dark:bg-[#A8DADC]",
  },
  Issued: {
    bg: "bg-[#EFEAF7] dark:bg-[#B39CD0]/18",
    text: "text-[#5D418C] dark:text-[#CBB8E3]",
    ring: "ring-[#6F52A0]/20 dark:ring-[#B39CD0]/40",
    dot: "bg-[#6F52A0] dark:bg-[#B39CD0]",
  },
  "On Due": {
    bg: "bg-[#FCE9EE] dark:bg-[#FFC1CC]/18",
    text: "text-[#B53D5A] dark:text-[#FFC1CC]",
    ring: "ring-[#B53D5A]/20 dark:ring-[#FFC1CC]/40",
    dot: "bg-[#B53D5A] dark:bg-[#FFC1CC]",
  },
  "Borrow Requested": {
    bg: "bg-[#E2F2F3] dark:bg-[#A8DADC]/15",
    text: "text-[#1F6E75] dark:text-[#A8DADC]",
    ring: "ring-[#1F6E75]/20 dark:ring-[#A8DADC]/30",
    dot: "bg-[#1F6E75] dark:bg-[#A8DADC]",
  },
  "Borrow Request": {
    bg: "bg-[#E2F2F3] dark:bg-[#A8DADC]/15",
    text: "text-[#1F6E75] dark:text-[#A8DADC]",
    ring: "ring-[#1F6E75]/20 dark:ring-[#A8DADC]/30",
    dot: "bg-[#1F6E75] dark:bg-[#A8DADC]",
  },
  "Return Requested": {
    bg: "bg-[#FCE9EE] dark:bg-[#FFC1CC]/15",
    text: "text-[#B53D5A] dark:text-[#FFC1CC]",
    ring: "ring-[#B53D5A]/20 dark:ring-[#FFC1CC]/30",
    dot: "bg-[#B53D5A] dark:bg-[#FFC1CC]",
  },
  "Return Request": {
    bg: "bg-[#FCE9EE] dark:bg-[#FFC1CC]/15",
    text: "text-[#B53D5A] dark:text-[#FFC1CC]",
    ring: "ring-[#B53D5A]/20 dark:ring-[#FFC1CC]/30",
    dot: "bg-[#B53D5A] dark:bg-[#FFC1CC]",
  },
  Requested: {
    bg: "bg-[#EFEAF7] dark:bg-[#B39CD0]/15",
    text: "text-[#5D418C] dark:text-[#CBB8E3]",
    ring: "ring-[#6F52A0]/20 dark:ring-[#B39CD0]/30",
    dot: "bg-[#6F52A0] dark:bg-[#B39CD0]",
  },
};

function StatusBadge({ status, className = "" }) {
  const style = STATUS_MAP[status] || {
    bg: "bg-[#F0EEF5] dark:bg-[#3D3D3D]",
    text: "text-[#4D4A59] dark:text-[#E4E4E4]",
    ring: "ring-[#D5D1DF] dark:ring-[#525252]",
    dot: "bg-[#8E8A99] dark:bg-[#A0A0A0]",
  };

  return (
    <span className={`lms-badge ${style.bg} ${style.text} ${style.ring} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status || "Unknown"}
    </span>
  );
}

export default StatusBadge;
