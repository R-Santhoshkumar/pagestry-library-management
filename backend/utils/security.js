const { z } = require("zod");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const ALLOWED_ROLES = ["Member", "Premium Member", "Researcher", "Staff"];
const ALLOWED_STATUSES = [
  "Available",
  "Issued",
  "On Due",
  "Borrow Requested",
  "Return Requested",
];
const ALLOWED_CATEGORIES = [
  "Technology",
  "Design & UX",
  "Science",
  "Business",
  "History",
  "Literature",
];
const ALLOWED_FORMATS = [
  "Guide",
  "Handbook",
  "Reference",
  "Archive",
  "Cheatsheet",
  "Reading List",
  "Workbook",
];

// Schemas prevent mass assignment and enforce strict types/lengths
const loginSchema = z.object({
  username: z.string().trim().min(2).max(64),
  password: z.string().min(6).max(128),
  website: z.string().max(0).optional(), // honeypot
});

const searchBookSchema = z.object({
  title: z.string().trim().max(160).optional().default(""),
  publisher: z.string().trim().max(120).optional().default(""),
  author: z.string().trim().max(120).optional().default(""),
  isbn: z.string().trim().max(32).optional().default(""),
  year: z.string().trim().max(10).optional().default(""),
  book_id: z.string().trim().max(40).optional().default(""),
  status: z.enum(ALLOWED_STATUSES).optional(),
  page: z.coerce.number().int().min(1).max(1000).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

const addBookSchema = z.object({
  book_id: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9_-]+$/),
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1).max(160),
  publisher: z.string().trim().min(1).max(160),
  edition: z.string().trim().min(1).max(40),
  year: z.string().trim().regex(/^\d{4}$/),
  isbn: z.string().trim().min(5).max(32),
});

const editBookSchema = z.object({
  book_id: z.string().trim().min(2).max(40),
  title: z.string().trim().min(1).max(200).optional(),
  author: z.string().trim().min(1).max(160).optional(),
  publisher: z.string().trim().min(1).max(160).optional(),
  edition: z.string().trim().min(1).max(40).optional(),
  year: z.string().trim().regex(/^\d{4}$/).optional(),
  isbn: z.string().trim().min(5).max(32).optional(),
  status: z.enum(ALLOWED_STATUSES).optional(),
});

const borrowRequestSchema = z.object({
  book_id: z.string().trim().min(2).max(40),
  borrower_name: z.string().trim().min(2).max(120),
  borrower_email: z.string().trim().email().max(160),
  register_id: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9_-]+$/),
  borrow_date: z.string().trim().min(4).max(24),
  return_date: z.string().trim().min(4).max(24),
  role: z.enum(ALLOWED_ROLES),
  website: z.string().max(0).optional(), // honeypot
});

const returnSearchSchema = z.object({
  register_id: z.string().trim().max(40).optional().default(""),
  borrower_name: z.string().trim().max(120).optional().default(""),
  book_id: z.string().trim().max(40).optional().default(""),
  borrow_id: z.string().trim().max(40).optional().default(""),
});

const otpSendSchema = z.object({
  book_id: z.string().trim().min(2).max(40),
  borrower_name: z.string().trim().min(1).max(120),
  borrower_email: z.string().trim().email().max(160),
  website: z.string().max(0).optional(),
});

const otpVerifySchema = z.object({
  book_id: z.string().trim().min(2).max(40),
  otp: z.string().trim().regex(/^\d{6}$/),
  borrower_email: z.string().trim().max(160).optional(),
  email: z.string().trim().max(160).optional(),
});

const bookIdOnlySchema = z.object({
  book_id: z.string().trim().min(2).max(40),
});

const rejectNotificationSchema = z.object({
  book_id: z.string().trim().min(2).max(40),
  borrower_name: z.string().trim().min(1).max(120),
  register_id: z.string().trim().min(1).max(40),
  borrower_email: z.string().trim().max(160).optional(),
  borrow_date: z.string().trim().max(24).optional().default(""),
  return_date: z.string().trim().max(24).optional().default(""),
  role: z.string().trim().max(40).optional(),
});

const returnApprovalSchema = z.object({
  book_id: z.string().trim().min(2).max(40),
  borrower_name: z.string().trim().min(1).max(120),
  register_id: z.string().trim().min(1).max(40),
  role: z.string().trim().max(40).optional(),
});

const resourceSearchSchema = z.object({
  programme: z.string().trim().max(80).optional().default(""),
  semester: z.string().trim().max(60).optional().default(""),
  course_name: z.string().trim().max(160).optional().default(""),
});

const addResourceSchema = z.object({
  programme: z.enum(ALLOWED_CATEGORIES),
  semester: z.enum(ALLOWED_FORMATS),
  course_name: z.string().trim().min(2).max(200),
  course_id: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9_-]+$/),
  year: z.string().trim().regex(/^\d{4}$/),
  resource_url: z.string().trim().max(500).optional().default(""),
});

// SSRF protection: reject non-http(s) protocols and private/metadata hosts
function isSafeExternalUrl(rawUrl) {
  if (!rawUrl) return false;
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return false;
  }
  const host = parsed.hostname.toLowerCase();
  const blockedPatterns = [
    /^localhost$/,
    /^127\./,
    /^10\./,
    /^192\.168\./,
    /^169\.254\./,
    /^172\.(1[6-9]|2\d|3[0-1])\./,
    /^0\./,
    /^::1$/,
    /^\[::1\]$/,
    /^metadata\.google\.internal$/,
    /\.internal$/,
    /\.local$/,
  ];
  return !blockedPatterns.some((re) => re.test(host));
}

// File upload magic-byte verification
function isValidImageBuffer(buffer) {
  if (!buffer || buffer.length < 12) return false;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isWebp =
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";
  return isJpeg || isPng || isWebp;
}

function isValidPdfHeader(buffer) {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
}

function safeFileName(originalName, fallbackExt = ".pdf") {
  const ext = path.extname(path.basename(originalName || "")).toLowerCase();
  const safeExt = [".pdf", ".jpg", ".jpeg", ".png", ".webp", ".xlsx", ".xls"].includes(ext)
    ? ext
    : fallbackExt;
  return `${uuidv4()}${safeExt}`;
}

// Mask PII email for unauthenticated public endpoints
function maskEmail(email) {
  if (!email || !email.includes("@")) return "hidden";
  const [local, domain] = email.split("@");
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${"*".repeat(Math.max(local.length - visible.length, 2))}@${domain}`;
}

// Trim Zod error into a readable message
function formatValidationError(zodError) {
  return zodError.issues
    .map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`)
    .join("; ");
}

// Structured JSON logger (never logs passwords/tokens/OTPs)
function logEvent(level, message, meta = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    message,
    ...meta,
  };
  if (level === "error") console.error(JSON.stringify(entry));
  else console.log(JSON.stringify(entry));
}

module.exports = {
  ALLOWED_ROLES,
  ALLOWED_STATUSES,
  ALLOWED_CATEGORIES,
  ALLOWED_FORMATS,
  loginSchema,
  searchBookSchema,
  addBookSchema,
  editBookSchema,
  borrowRequestSchema,
  returnSearchSchema,
  otpSendSchema,
  otpVerifySchema,
  bookIdOnlySchema,
  rejectNotificationSchema,
  returnApprovalSchema,
  resourceSearchSchema,
  addResourceSchema,
  isSafeExternalUrl,
  isValidImageBuffer,
  isValidPdfHeader,
  safeFileName,
  maskEmail,
  formatValidationError,
  logEvent,
};
