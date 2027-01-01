const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const rateLimit = require("express-rate-limit");

const route = express.Router();
const {
  authenticateToken,
  optionalAuth,
  requireRole,
  requireWriteAccess,
} = require("../middleware/auth");
const { safeFileName } = require("../utils/security");
const {
  Search_book,
  Admin_details,
  Add_Books,
  Bulk_Upload,
  Delete_Book,
  Submit_Borrow_Request,
  Fetch_Request,
  Fetch_Notification_Preview,
  Borrow_Book,
  Return_Books,
  Return_Submit_Request,
  Return_Request_Approval,
  Adm_Return,
  Adm_Borrow,
  DataForCharts,
  AdmEditBooks,
  BookInfoStatus,
  generateAndSendOTP,
  verifyOTPAndSubmitRequest,
  Reject_Notification_Book,
  Question_Management,
  AddQuestion_Bank,
  Fetch_Logs,
} = require("../controller/taskHandler");

const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many OTP requests. Please wait before trying again." },
});

const resourceDir = path.join(__dirname, "../../frontend/public/Resources");
if (!fs.existsSync(resourceDir)) {
  fs.mkdirSync(resourceDir, { recursive: true });
}

const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Only JPEG, PNG, or WebP cover images are allowed."));
    }
    cb(null, true);
  },
});

const uploadExcel = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Only .xlsx or .xls spreadsheet files are allowed."));
    }
    cb(null, true);
  },
});

const uploadPdf = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, resourceDir),
    filename: (_req, file, cb) => cb(null, safeFileName(file.originalname, ".pdf")),
  }),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF documents are allowed."));
    }
    cb(null, true);
  },
});

// ── Public Read Endpoints ─────────────────────────────────────────────
route.post("/search", Search_book);
route.get("/search-admin", Admin_details);
route.get("/bookinfostatus", BookInfoStatus);
route.get("/dashboard-data", DataForCharts);
route.post("/Question_search", Question_Management);
route.post("/return_books", optionalAuth, Return_Books);

// ── Public Self-Service Borrow/Return (rate-limited + validated) ──────
route.post("/send_otp", otpLimiter, generateAndSendOTP);
route.post("/verify_otp", otpLimiter, verifyOTPAndSubmitRequest);
route.post("/request_submission", otpLimiter, Submit_Borrow_Request);
route.post("/return_submission", otpLimiter, Return_Submit_Request);

// ── Protected Read Endpoints (admin & librarian — read_only OK!) ──────
route.get("/notifications", authenticateToken, requireRole("admin", "librarian"), Fetch_Request);
route.get("/notifications/:id", authenticateToken, requireRole("admin", "librarian"), Fetch_Notification_Preview);
route.get("/logs", authenticateToken, requireRole("admin", "librarian"), Fetch_Logs);

// ── Protected Write Endpoints (admin & librarian + read_write ONLY) ───
route.post("/addbooks", authenticateToken, requireRole("admin", "librarian"), requireWriteAccess, uploadImage.single("image"), Add_Books);
route.post("/uploadbooks", authenticateToken, requireRole("admin", "librarian"), requireWriteAccess, uploadExcel.single("file"), Bulk_Upload);
route.put("/adm_Edit", authenticateToken, requireRole("admin", "librarian"), requireWriteAccess, uploadImage.single("image"), AdmEditBooks);
route.post("/borrow_book", authenticateToken, requireRole("admin", "librarian"), requireWriteAccess, Borrow_Book);
route.post("/return_request_approval", authenticateToken, requireRole("admin", "librarian"), requireWriteAccess, Return_Request_Approval);
route.post("/adm_return_book", authenticateToken, requireRole("admin", "librarian"), requireWriteAccess, Adm_Return);
route.post("/adm_borrow_book", authenticateToken, requireRole("admin", "librarian"), requireWriteAccess, Adm_Borrow);
route.post("/Reject_book", authenticateToken, requireRole("admin", "librarian"), requireWriteAccess, Reject_Notification_Book);
route.post("/AddQuestionBank", authenticateToken, requireRole("admin", "librarian"), requireWriteAccess, uploadPdf.single("pdf"), AddQuestion_Bank);

// ── Admin-Only Destructive Endpoint ───────────────────────────────────
route.delete("/deletebook/:book_id", authenticateToken, requireRole("admin"), requireWriteAccess, Delete_Book);

module.exports = route;
