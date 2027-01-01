const { Op } = require("sequelize");
const crypto = require("crypto");
const fs = require("fs");
const xlsx = require("xlsx");
const { v4: uuidv4 } = require("uuid");
const sequelize = require("../models/index");
const Book = require("../models/Books");
const Notification = require("../models/Notification");
const Admin_Info = require("../models/Admin");
const OTP = require("../models/Otp");
const sendMail = require("../mailer/borrow_request");
const sendOTPMail = require("../mailer/Otp-Mail");
const sendRequestRejectMail = require("../mailer/RequestRejectMail");
const sendReturnStudMail = require("../mailer/ReturnStudMail");
const sendReturnMail = require("../mailer/Return_mail");
const sendReturnConfirmMail = require("../mailer/Return_confirm");
const sendBorrowRequestStudMail = require("../mailer/BorrowRequestStudMail");
const sendBorrowConfirmMail = require("../mailer/Borrow_Confirm");
const Logs = require("../models/Logs");
const Borrow = require("../models/Borrowed_Books");
const Question_Bank = require("../models/Ques_Mgmt");
const {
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
  maskEmail,
  formatValidationError,
  logEvent,
} = require("../utils/security");

const isProd = process.env.NODE_ENV === "production";
const MAX_OTP_ATTEMPTS = 5;

const timingSafeOtpEquals = (expected, supplied) => {
  const a = Buffer.from(String(expected || ""), "utf8");
  const b = Buffer.from(String(supplied || ""), "utf8");
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
};

const generateUniqueId = (length = 8) => uuidv4().replace(/-/g, "").slice(0, length);

const serializeBook = (book) => {
  const data = book.dataValues ? { ...book.dataValues } : { ...book };
  return {
    id: data.id,
    book_id: data.book_id,
    title: data.title,
    author: data.author,
    publisher: data.publisher,
    edition: data.edition,
    year: data.year,
    isbn: data.isbn,
    status: data.status,
    image: data.image && Buffer.isBuffer(data.image) ? data.image.toString("base64") : null,
  };
};

async function Search_book(req, res) {
  const parsed = searchBookSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }
  const { title, publisher, author, isbn, year, book_id, status, page, limit } = parsed.data;

  const where = {
    book_id: { [Op.like]: book_id ? `%${book_id}%` : "%" },
    title: { [Op.like]: title ? `%${title}%` : "%" },
    publisher: { [Op.like]: publisher ? `%${publisher}%` : "%" },
    author: { [Op.like]: author ? `%${author}%` : "%" },
    isbn: { [Op.like]: isbn ? `%${isbn}%` : "%" },
    year: { [Op.like]: year ? `%${year}%` : "%" },
  };
  if (status) where.status = status;

  try {
    const queryOpts = { where, order: [["createdAt", "DESC"]] };
    if (page && limit) {
      queryOpts.limit = limit;
      queryOpts.offset = (page - 1) * limit;
    }

    const results = await Book.findAll(queryOpts);
    return res.json(results.map(serializeBook));
  } catch (error) {
    logEvent("error", "Search_book failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
}

async function Admin_details(_req, res) {
  try {
    const admin =
      (await Admin_Info.findOne({
        where: { role_key: "admin", access_mode: "read_write" },
        attributes: ["name", "email", "role", "image"],
      })) ||
      (await Admin_Info.findOne({
        attributes: ["name", "email", "role", "image"],
      }));

    if (!admin) {
      return res.status(404).json({ success: false, message: "Library curator not found" });
    }

    return res.status(200).json({
      success: true,
      details: {
        name: admin.name,
        email: admin.email,
        role: admin.role,
        image: admin.image ? admin.image.toString("base64") : null,
      },
    });
  } catch (error) {
    logEvent("error", "Admin_details failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
}

async function Add_Books(req, res) {
  const parsed = addBookSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }

  let image = null;
  if (req.file) {
    if (!isValidImageBuffer(req.file.buffer)) {
      return res.status(400).json({ success: false, message: "Uploaded file is not a valid image." });
    }
    image = req.file.buffer;
  }

  const { book_id, edition, title, author, publisher, isbn, year } = parsed.data;
  try {
    const newBook = await Book.create({
      book_id,
      title,
      isbn,
      publisher,
      author,
      edition,
      year,
      status: "Available",
      image,
    });

    await Logs.create({
      operation_id: generateUniqueId(8),
      name: req.user.name,
      email: req.user.email,
      register_id: req.user.username,
      role: req.user.role,
      book_id,
      title,
      isbn,
      publisher,
      author,
      edition,
      year,
      mode_of_operation: "Book Added",
      image,
    });

    return res.status(201).json({ success: true, book: serializeBook(newBook) });
  } catch (error) {
    logEvent("error", "Add_Books failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Error adding book (check for duplicate ISBN)." });
  }
}

async function Bulk_Upload(req, res) {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No spreadsheet uploaded." });
  }

  try {
    const workbook = xlsx.read(req.file.buffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(sheet);

    const bulkBooks = [];
    for (const row of rows.slice(0, 500)) {
      const check = addBookSchema.safeParse({
        book_id: String(row.book_id || "").trim(),
        title: String(row.title || "").trim(),
        isbn: String(row.isbn || "").trim(),
        publisher: String(row.publisher || "").trim(),
        author: String(row.author || "").trim(),
        edition: String(row.edition || "1st").trim(),
        year: String(row.year || "").trim(),
      });
      if (check.success) {
        bulkBooks.push({ ...check.data, status: "Available" });
      }
    }

    if (bulkBooks.length === 0) {
      return res.status(400).json({ success: false, message: "No valid book rows found in spreadsheet." });
    }

    await Book.bulkCreate(bulkBooks, { ignoreDuplicates: true });
    return res.json({
      success: true,
      message: `Imported ${bulkBooks.length} valid book record(s).`,
      count: bulkBooks.length,
    });
  } catch (error) {
    logEvent("error", "Bulk_Upload failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Error processing spreadsheet." });
  }
}

async function Delete_Book(req, res) {
  const parsed = bookIdOnlySchema.safeParse({ book_id: req.params.book_id });
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }
  const { book_id } = parsed.data;
  try {
    const result = await sequelize.transaction(async (t) => {
      const book = await Book.findOne({ where: { book_id }, transaction: t, lock: t.LOCK.UPDATE });
      if (!book) return { status: 404, message: "Book not found." };
      if (book.status !== "Available") {
        return { status: 400, message: "Only Available books can be deleted." };
      }

      await Book.destroy({ where: { book_id, status: "Available" }, transaction: t });
      await Logs.create(
        {
          operation_id: generateUniqueId(8),
          name: req.user.name,
          email: req.user.email,
          register_id: req.user.username,
          role: req.user.role,
          book_id: book.book_id,
          title: book.title,
          isbn: book.isbn,
          publisher: book.publisher,
          author: book.author,
          edition: book.edition,
          year: book.year,
          mode_of_operation: "Book Deleted",
        },
        { transaction: t }
      );
      return { status: 200, message: "Book deleted successfully." };
    });

    return res.status(result.status).json({
      success: result.status === 200,
      message: result.message,
    });
  } catch (error) {
    logEvent("error", "Delete_Book failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Error deleting book." });
  }
}

async function Submit_Borrow_Request(req, res) {
  const parsed = borrowRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }

  const { book_id, borrower_name, borrower_email, register_id, borrow_date, return_date, role } =
    parsed.data;
  const status = "Borrow Request";
  const request_id = generateUniqueId(8);

  try {
    const result = await sequelize.transaction(async (t) => {
      const otpRecord = await OTP.findOne({
        where: { book_id, email: borrower_email, verified: true },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!otpRecord || new Date() > otpRecord.expiresAt) {
        return {
          status: 403,
          message: "OTP verification is required before submitting a borrow request.",
        };
      }

      const bookdata = await Book.findOne({
        where: { book_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!bookdata) return { status: 404, message: "Book not found." };
      if (bookdata.status !== "Available") {
        return { status: 400, message: "Book is not available for borrowing." };
      }

      await Notification.create(
        {
          request_id,
          borrower_name,
          borrower_email,
          register_id,
          role,
          borrow_date,
          return_date,
          book_id,
          title: bookdata.title,
          status,
        },
        { transaction: t }
      );

      await Book.update({ status: "Borrow Requested" }, { where: { book_id }, transaction: t });
      await Logs.create(
        {
          operation_id: request_id,
          name: borrower_name,
          email: borrower_email,
          register_id,
          role,
          book_id,
          title: bookdata.title,
          isbn: bookdata.isbn,
          publisher: bookdata.publisher,
          author: bookdata.author,
          edition: bookdata.edition,
          year: bookdata.year,
          mode_of_operation: status,
          image: bookdata.image,
        },
        { transaction: t }
      );
      await OTP.destroy({ where: { book_id, email: borrower_email }, transaction: t });
      return { status: 200, title: bookdata.title };
    });

    if (result.status !== 200) {
      return res.status(result.status).json({ success: false, message: result.message });
    }

    await sendMail({ title: result.title, borrower_name, borrower_email, borrow_date, return_date, register_id });
    await sendBorrowRequestStudMail({ title: result.title, borrower_name, borrower_email, borrow_date, return_date, register_id });

    return res.status(200).json({ success: true, message: "Borrow request submitted successfully." });
  } catch (error) {
    logEvent("error", "Submit_Borrow_Request failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Failed to submit request." });
  }
}

async function Fetch_Request(req, res) {
  try {
    const notifications = await Notification.findAll({ order: [["createdAt", "DESC"]] });
    const isReadOnly = req.user?.access_mode === "read_only";
    const payload = notifications.map((n) => ({
      id: n.id,
      request_id: n.request_id,
      book_id: n.book_id,
      title: n.title,
      status: n.status,
      borrower_name: n.borrower_name,
      borrower_email: isReadOnly ? maskEmail(n.borrower_email) : n.borrower_email,
      register_id: n.register_id,
      role: n.role,
      borrow_date: n.borrow_date,
      return_date: n.return_date,
      createdAt: n.createdAt,
    }));
    return res.json(payload);
  } catch (error) {
    logEvent("error", "Fetch_Request failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Failed to fetch notifications." });
  }
}

async function Fetch_Notification_Preview(req, res) {
  try {
    const notification = await Notification.findOne({ where: { request_id: req.params.id } });
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found." });

    const bookdata = await Book.findOne({ where: { book_id: notification.book_id } });
    if (!bookdata) return res.status(404).json({ success: false, message: "Book data not found." });

    const isReadOnly = req.user?.access_mode === "read_only";
    return res.status(200).json({
      success: true,
      details: {
        ...serializeBook(bookdata),
        request_id: notification.request_id,
        status: notification.status,
        borrow_date: notification.borrow_date,
        return_date: notification.return_date,
        borrower_name: notification.borrower_name,
        borrower_email: isReadOnly ? maskEmail(notification.borrower_email) : notification.borrower_email,
        register_id: notification.register_id,
        role: notification.role,
      },
    });
  } catch (error) {
    logEvent("error", "Fetch_Notification_Preview failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

async function Borrow_Book(req, res) {
  const parsed = borrowRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }

  const { book_id, borrow_date, return_date, borrower_name, borrower_email, register_id, role } =
    parsed.data;

  try {
    const borrow_id = `BRW-${generateUniqueId(6).toUpperCase()}`;
    const result = await sequelize.transaction(async (t) => {
      const bookdata = await Book.findOne({
        where: { book_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!bookdata) return { status: 404, message: "Book not found." };
      if (!["Available", "Borrow Requested"].includes(bookdata.status)) {
        return { status: 400, message: "Book is not available to issue." };
      }

      const newBorrow = await Borrow.create(
        {
          borrow_id,
          book_id,
          borrower_name,
          borrower_email,
          register_id,
          role,
          borrow_date,
          return_date,
        },
        { transaction: t }
      );

      await Book.update({ status: "Issued" }, { where: { book_id }, transaction: t });
      await Logs.create(
        {
          operation_id: borrow_id,
          name: borrower_name,
          email: borrower_email,
          register_id,
          role,
          book_id,
          title: bookdata.title,
          isbn: bookdata.isbn,
          publisher: bookdata.publisher,
          author: bookdata.author,
          edition: bookdata.edition,
          year: bookdata.year,
          mode_of_operation: "Book Issued",
          image: bookdata.image,
        },
        { transaction: t }
      );
      await Notification.destroy({ where: { book_id }, transaction: t });
      return { status: 201, title: bookdata.title, data: newBorrow };
    });

    if (result.status !== 201) {
      return res.status(result.status).json({ success: false, message: result.message });
    }

    await sendBorrowConfirmMail({ title: result.title, borrower_name, borrower_email, borrow_date, return_date, register_id });
    return res.status(201).json({ success: true, message: "Book issued successfully.", data: result.data });
  } catch (error) {
    logEvent("error", "Borrow_Book failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

async function Reject_Notification_Book(req, res) {
  const parsed = rejectNotificationSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }
  const { book_id, borrow_date, return_date, borrower_name, borrower_email, register_id, role } =
    parsed.data;

  try {
    const result = await sequelize.transaction(async (t) => {
      const notificationdata = await Notification.findOne({
        where: { book_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      const bookdata = await Book.findOne({
        where: { book_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!bookdata) return { status: 404, message: "Book not found." };

      const requestType = notificationdata ? notificationdata.status : "Request";
      const targetEmail = notificationdata?.borrower_email || borrower_email;

      await Book.update(
        { status: requestType === "Return Request" ? "Issued" : "Available" },
        { where: { book_id }, transaction: t }
      );

      await Logs.create(
        {
          operation_id: generateUniqueId(8),
          name: borrower_name,
          email: targetEmail || "unknown",
          register_id,
          role: role || "Member",
          book_id,
          title: bookdata.title,
          isbn: bookdata.isbn,
          publisher: bookdata.publisher,
          author: bookdata.author,
          edition: bookdata.edition,
          year: bookdata.year,
          mode_of_operation: `${requestType} Rejected`,
          image: bookdata.image,
        },
        { transaction: t }
      );

      await Notification.destroy({ where: { book_id }, transaction: t });
      return { status: 200, title: bookdata.title, targetEmail, requestType };
    });

    if (result.status !== 200) {
      return res.status(result.status).json({ success: false, message: result.message });
    }

    await sendRequestRejectMail({
      title: result.title,
      borrower_name,
      borrower_email: result.targetEmail,
      borrow_date,
      return_date,
      register_id,
      request_type: result.requestType,
    });

    return res.status(200).json({ success: true, message: "Request rejected." });
  } catch (error) {
    logEvent("error", "Reject_Notification_Book failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// Fixed N+1 query: fetch all matching books in ONE Op.in query
async function Return_Books(req, res) {
  const parsed = returnSearchSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }

  const { register_id, borrower_name, book_id, borrow_id } = parsed.data;
  const isPrivileged =
    req.user &&
    ["admin", "librarian"].includes(req.user.role_key) &&
    req.user.access_mode === "read_write";

  try {
    const borrows = await Borrow.findAll({
      where: {
        book_id: { [Op.like]: book_id ? `%${book_id}%` : "%" },
        register_id: { [Op.like]: register_id ? `%${register_id}%` : "%" },
        borrower_name: { [Op.like]: borrower_name ? `%${borrower_name}%` : "%" },
        borrow_id: { [Op.like]: borrow_id ? `%${borrow_id}%` : "%" },
      },
      order: [["createdAt", "DESC"]],
    });

    if (borrows.length === 0) return res.status(200).json([]);

    const bookIds = [...new Set(borrows.map((b) => b.book_id))];
    const books = await Book.findAll({ where: { book_id: { [Op.in]: bookIds } } });
    const bookMap = new Map(books.map((b) => [b.book_id, serializeBook(b)]));

    const combined = borrows
      .map((borrow) => {
        const book = bookMap.get(borrow.book_id);
        if (!book) return null;
        return {
          ...book,
          borrow_id: borrow.borrow_id,
          borrower_name: borrow.borrower_name,
          borrower_email: isPrivileged ? borrow.borrower_email : maskEmail(borrow.borrower_email),
          register_id: borrow.register_id,
          role: borrow.role,
          borrow_date: borrow.borrow_date,
          return_date: borrow.return_date,
        };
      })
      .filter(Boolean);

    return res.status(200).json(combined);
  } catch (error) {
    logEvent("error", "Return_Books failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
}

async function Return_Submit_Request(req, res) {
  const parsed = bookIdOnlySchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }
  const { book_id } = parsed.data;

  const return_id = generateUniqueId(8);
  const status = "Return Request";

  try {
    const result = await sequelize.transaction(async (t) => {
      const otpRecord = await OTP.findOne({
        where: { book_id, verified: true },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!otpRecord || new Date() > otpRecord.expiresAt) {
        return {
          status: 403,
          message: "OTP verification is required before submitting a return request.",
        };
      }

      const fetchdetail = await Borrow.findOne({
        where: { book_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!fetchdetail) return { status: 404, message: "Borrow details not found." };

      const bookdata = await Book.findOne({
        where: { book_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!bookdata) return { status: 404, message: "Book not found." };

      await Notification.create(
        {
          request_id: return_id,
          borrower_name: fetchdetail.borrower_name,
          borrower_email: fetchdetail.borrower_email,
          register_id: fetchdetail.register_id,
          role: fetchdetail.role,
          borrow_date: fetchdetail.borrow_date,
          return_date: fetchdetail.return_date,
          book_id,
          title: bookdata.title,
          status,
        },
        { transaction: t }
      );

      await Book.update({ status: "Return Requested" }, { where: { book_id }, transaction: t });
      await Logs.create(
        {
          operation_id: return_id,
          name: fetchdetail.borrower_name,
          email: fetchdetail.borrower_email,
          register_id: fetchdetail.register_id,
          role: fetchdetail.role,
          book_id,
          title: bookdata.title,
          isbn: bookdata.isbn,
          publisher: bookdata.publisher,
          author: bookdata.author,
          edition: bookdata.edition,
          year: bookdata.year,
          mode_of_operation: status,
          image: bookdata.image,
        },
        { transaction: t }
      );

      await OTP.destroy({ where: { book_id }, transaction: t });
      return { status: 200, title: bookdata.title, fetchdetail };
    });

    if (result.status !== 200) {
      return res.status(result.status).json({ success: false, message: result.message });
    }

    const { title, fetchdetail } = result;
    await sendReturnMail({
      title,
      borrower_name: fetchdetail.borrower_name,
      borrower_email: fetchdetail.borrower_email,
      borrow_date: fetchdetail.borrow_date,
      return_date: fetchdetail.return_date,
      register_id: fetchdetail.register_id,
    });
    await sendReturnStudMail({
      title,
      borrower_name: fetchdetail.borrower_name,
      borrower_email: fetchdetail.borrower_email,
      borrow_date: fetchdetail.borrow_date,
      return_date: fetchdetail.return_date,
      register_id: fetchdetail.register_id,
    });

    return res.status(200).json({ success: true, message: "Return request submitted successfully." });
  } catch (error) {
    logEvent("error", "Return_Submit_Request failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Failed to submit return request." });
  }
}

async function Return_Request_Approval(req, res) {
  const parsed = returnApprovalSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }
  const { book_id, borrower_name, register_id, role } = parsed.data;

  try {
    const result = await sequelize.transaction(async (t) => {
      const bookData = await Book.findOne({ where: { book_id }, transaction: t, lock: t.LOCK.UPDATE });
      const notificationData = await Notification.findOne({
        where: { book_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!bookData) return { status: 404, message: "Book not found." };
      if (!notificationData) return { status: 404, message: "Notification not found." };

      await Book.update({ status: "Available" }, { where: { book_id }, transaction: t });
      await Logs.create(
        {
          operation_id: generateUniqueId(8),
          name: borrower_name,
          email: notificationData.borrower_email,
          register_id,
          role: role || "Member",
          book_id,
          title: bookData.title,
          isbn: bookData.isbn,
          publisher: bookData.publisher,
          author: bookData.author,
          edition: bookData.edition,
          year: bookData.year,
          mode_of_operation: "Book Returned",
          image: bookData.image,
        },
        { transaction: t }
      );

      await Borrow.destroy({ where: { book_id }, transaction: t });
      await Notification.destroy({ where: { book_id }, transaction: t });
      return { status: 200, notificationData };
    });

    if (result.status !== 200) {
      return res.status(result.status).json({ success: false, message: result.message });
    }

    const { notificationData } = result;
    await sendReturnConfirmMail({
      title: notificationData.title,
      borrower_name: notificationData.borrower_name,
      borrower_email: notificationData.borrower_email,
      borrow_date: notificationData.borrow_date,
      return_date: notificationData.return_date,
      register_id: notificationData.register_id,
    });

    return res.status(200).json({ success: true, message: "Book returned successfully." });
  } catch (error) {
    logEvent("error", "Return_Request_Approval failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
}

async function Adm_Return(req, res) {
  const parsed = bookIdOnlySchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }
  const { book_id } = parsed.data;

  try {
    const result = await sequelize.transaction(async (t) => {
      const bookData = await Book.findOne({ where: { book_id }, transaction: t, lock: t.LOCK.UPDATE });
      if (!bookData) return { status: 404, message: "Book not found." };

      const borrowData = await Borrow.findOne({
        where: { book_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!borrowData) return { status: 404, message: "Borrow record not found." };

      await Logs.create(
        {
          operation_id: generateUniqueId(8),
          name: borrowData.borrower_name,
          email: borrowData.borrower_email,
          register_id: borrowData.register_id,
          role: borrowData.role,
          book_id,
          title: bookData.title,
          isbn: bookData.isbn,
          publisher: bookData.publisher,
          author: bookData.author,
          edition: bookData.edition,
          year: bookData.year,
          mode_of_operation: "Book Returned",
          image: bookData.image,
        },
        { transaction: t }
      );

      await Book.update({ status: "Available" }, { where: { book_id }, transaction: t });
      await Borrow.destroy({ where: { book_id }, transaction: t });
      await Notification.destroy({ where: { book_id }, transaction: t });
      return { status: 200, message: "Book returned successfully." };
    });

    return res.status(result.status).json({
      success: result.status === 200,
      message: result.message,
    });
  } catch (error) {
    logEvent("error", "Adm_Return failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Error returning book." });
  }
}

async function Adm_Borrow(req, res) {
  const parsed = borrowRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }

  const { book_id, borrow_date, return_date, borrower_name, borrower_email, register_id, role } =
    parsed.data;

  try {
    const result = await sequelize.transaction(async (t) => {
      const bookData = await Book.findOne({ where: { book_id }, transaction: t, lock: t.LOCK.UPDATE });
      if (!bookData) return { status: 404, message: "Book not found." };
      if (bookData.status !== "Available") {
        return { status: 400, message: "Book is currently not available." };
      }

      const borrow_id = `BRW-${generateUniqueId(6).toUpperCase()}`;
      await Borrow.create(
        {
          borrow_id,
          book_id,
          borrower_name,
          borrower_email,
          register_id,
          role,
          borrow_date,
          return_date,
        },
        { transaction: t }
      );

      await Logs.create(
        {
          operation_id: borrow_id,
          name: borrower_name,
          email: borrower_email,
          register_id,
          role,
          book_id,
          title: bookData.title,
          isbn: bookData.isbn,
          publisher: bookData.publisher,
          author: bookData.author,
          edition: bookData.edition,
          year: bookData.year,
          mode_of_operation: "Book Issued",
          image: bookData.image,
        },
        { transaction: t }
      );

      await Book.update({ status: "Issued" }, { where: { book_id, status: "Available" }, transaction: t });
      return { status: 200, message: "Book issued successfully." };
    });

    return res.status(result.status).json({
      success: result.status === 200,
      message: result.message,
    });
  } catch (error) {
    logEvent("error", "Adm_Borrow failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Error issuing book." });
  }
}

async function BookInfoStatus(_req, res) {
  try {
    const [totalBooks, booksPresent, booksTaken, booksOnDue, borrowRequestedCount, returnRequestedCount] =
      await Promise.all([
        Book.count(),
        Book.count({ where: { status: "Available" } }),
        Book.count({ where: { status: "Issued" } }),
        Book.count({ where: { status: "On Due" } }),
        Book.count({ where: { status: "Borrow Requested" } }),
        Book.count({ where: { status: "Return Requested" } }),
      ]);

    return res.json({
      totalBooks,
      booksPresent,
      booksTaken,
      booksToBeReturned: booksTaken,
      booksOnDue,
      requestedCount: borrowRequestedCount + returnRequestedCount,
    });
  } catch (error) {
    logEvent("error", "BookInfoStatus failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

async function DataForCharts(_req, res) {
  try {
    const [books, resources] = await Promise.all([
      Book.findAll({ attributes: ["book_id", "status"] }),
      Question_Bank.findAll({ attributes: ["programme", "sem"] }),
    ]);

    const bookIdData = books.reduce((acc, book) => {
      const prefix = (book.book_id || "GEN").split("-")[0].toUpperCase();
      acc[prefix] = (acc[prefix] || 0) + 1;
      return acc;
    }, {});

    const statusData = books.reduce(
      (acc, book) => {
        if (book.status === "Available") acc.available += 1;
        else if (book.status === "Issued") acc.issued += 1;
        else if (book.status === "On Due") acc.onDue += 1;
        return acc;
      },
      { available: 0, issued: 0, onDue: 0 }
    );

    const programmeData = resources.reduce((acc, r) => {
      acc[r.programme] = (acc[r.programme] || 0) + 1;
      return acc;
    }, {});

    const semesterData = resources.reduce((acc, r) => {
      acc[r.sem] = (acc[r.sem] || 0) + 1;
      return acc;
    }, {});

    return res.json({
      success: true,
      data: { bookIdData, statusData, programmeData, semesterData },
    });
  } catch (error) {
    logEvent("error", "DataForCharts failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Error fetching chart data." });
  }
}

async function AdmEditBooks(req, res) {
  const parsed = editBookSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }

  const { book_id, title, author, publisher, edition, year, isbn, status } = parsed.data;
  try {
    const book = await Book.findOne({ where: { book_id } });
    if (!book) return res.status(404).json({ success: false, message: "Book not found." });

    if (title !== undefined) book.title = title;
    if (author !== undefined) book.author = author;
    if (publisher !== undefined) book.publisher = publisher;
    if (edition !== undefined) book.edition = edition;
    if (year !== undefined) book.year = year;
    if (isbn !== undefined) book.isbn = isbn;
    if (status !== undefined) book.status = status;

    if (req.file) {
      if (!isValidImageBuffer(req.file.buffer)) {
        return res.status(400).json({ success: false, message: "Uploaded file is not a valid image." });
      }
      book.image = req.file.buffer;
    }

    await book.save();
    await Logs.create({
      operation_id: generateUniqueId(8),
      name: req.user.name,
      email: req.user.email,
      register_id: req.user.username,
      role: req.user.role,
      book_id,
      title: book.title,
      isbn: book.isbn,
      publisher: book.publisher,
      author: book.author,
      edition: book.edition,
      year: book.year,
      mode_of_operation: "Book Edited",
      image: book.image,
    });

    return res.json({ success: true, message: "Book details updated successfully." });
  } catch (error) {
    logEvent("error", "AdmEditBooks failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Error updating book details." });
  }
}

async function generateAndSendOTP(req, res) {
  const parsed = otpSendSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }

  const { book_id, borrower_name, borrower_email } = parsed.data;
  const otp = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  try {
    const bookdata = await Book.findOne({ where: { book_id } });
    if (!bookdata) return res.status(404).json({ success: false, message: "Book not found." });

    await OTP.upsert({
      book_id,
      email: borrower_email,
      otp,
      attempts: 0,
      verified: false,
      expiresAt,
    });
    const mailResult = await sendOTPMail({ title: bookdata.title, borrower_name, borrower_email, otp });

    if (mailResult?.preview && isProd) {
      await OTP.destroy({ where: { book_id, email: borrower_email } });
      return res.status(503).json({
        success: false,
        message: "Email delivery is temporarily unavailable. Please try again later.",
      });
    }

    const allowDemoOtp = !isProd && process.env.ALLOW_DEMO_OTP === "true";
    const payload = {
      success: true,
      message: mailResult?.preview
        ? "OTP generated in local preview mode. Check server logs or demo code."
        : "OTP sent to email. Please verify to complete the request.",
    };
    if (mailResult?.preview && allowDemoOtp) payload.demoOtp = otp;

    return res.status(200).json(payload);
  } catch (error) {
    logEvent("error", "generateAndSendOTP failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Failed to generate OTP." });
  }
}

async function verifyOTPAndSubmitRequest(req, res) {
  const parsed = otpVerifySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }

  const { otp, book_id, borrower_email, email } = parsed.data;
  const suppliedEmail = borrower_email || email;
  const where = { book_id };
  if (suppliedEmail && !suppliedEmail.includes("*")) {
    where.email = suppliedEmail;
  }

  try {
    const otpRecord = await OTP.findOne({ where });
    if (!otpRecord) return res.status(400).json({ success: false, message: "No OTP found for this request." });
    if (new Date() > otpRecord.expiresAt) {
      await otpRecord.destroy();
      return res.status(400).json({ success: false, message: "OTP expired. Please request a new code." });
    }
    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      await otpRecord.destroy();
      return res.status(429).json({
        success: false,
        message: "Too many invalid OTP attempts. Please request a new code.",
      });
    }
    if (!timingSafeOtpEquals(otpRecord.otp, otp)) {
      await otpRecord.update({ attempts: otpRecord.attempts + 1 });
      if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
        await otpRecord.destroy();
        return res.status(429).json({
          success: false,
          message: "Too many invalid OTP attempts. Please request a new code.",
        });
      }
      return res.status(400).json({ success: false, message: "Invalid OTP." });
    }

    await otpRecord.update({ verified: true, attempts: 0 });
    return res.json({ success: true, message: "OTP verified successfully." });
  } catch (error) {
    logEvent("error", "verifyOTPAndSubmitRequest failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Failed to verify OTP." });
  }
}

async function Question_Management(req, res) {
  const parsed = resourceSearchSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }

  const { programme, semester, course_name } = parsed.data;
  try {
    const resources = await Question_Bank.findAll({
      where: {
        programme: { [Op.like]: programme ? `%${programme}%` : "%" },
        sem: { [Op.like]: semester ? `%${semester}%` : "%" },
        course_name: { [Op.like]: course_name ? `%${course_name}%` : "%" },
      },
      attributes: ["id", "programme", "year", "course_id", "course_name", "sem", "ques_link"],
      order: [["year", "DESC"]],
    });

    return res.json({ success: true, data: resources });
  } catch (error) {
    logEvent("error", "Question_Management failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
}

async function AddQuestion_Bank(req, res) {
  const parsed = addResourceSchema.safeParse(req.body);
  if (!parsed.success) {
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(400).json({ success: false, message: formatValidationError(parsed.error) });
  }

  const { programme, course_name, course_id, semester, year, resource_url } = parsed.data;
  let link = "";

  if (req.file) {
    // Verify magic header (%PDF-)
    const header = Buffer.alloc(5);
    const fd = fs.openSync(req.file.path, "r");
    fs.readSync(fd, header, 0, 5, 0);
    fs.closeSync(fd);
    if (!isValidPdfHeader(header)) {
      fs.unlink(req.file.path, () => {});
      return res.status(400).json({ success: false, message: "Uploaded file is not a valid PDF." });
    }
    link = `/Resources/${req.file.filename}`;
  } else if (resource_url) {
    if (!isSafeExternalUrl(resource_url)) {
      return res.status(400).json({
        success: false,
        message: "External URL must be a valid public http(s) address.",
      });
    }
    link = resource_url;
  } else {
    return res.status(400).json({
      success: false,
      message: "Please attach a PDF file or provide a valid resource URL.",
    });
  }

  try {
    const record = await Question_Bank.create({
      programme,
      year,
      course_id,
      course_name,
      sem: semester,
      ques_link: link,
    });

    return res.status(201).json({ success: true, message: "Digital resource published!", data: record });
  } catch (error) {
    logEvent("error", "AddQuestion_Bank failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Failed to save resource (check duplicate code)." });
  }
}

async function Fetch_Logs(req, res) {
  try {
    const isReadOnly = req.user?.access_mode === "read_only";
    const logs = await Logs.findAll({
      attributes: [
        "id",
        "operation_id",
        "name",
        "email",
        "register_id",
        "role",
        "book_id",
        "title",
        "isbn",
        "publisher",
        "author",
        "year",
        "mode_of_operation",
        "createdAt",
      ],
      order: [["createdAt", "DESC"]],
      limit: 100,
    });

    return res.json({
      success: true,
      data: logs.map((log) => ({
        ...log.dataValues,
        email: isReadOnly ? maskEmail(log.email) : log.email,
      })),
    });
  } catch (error) {
    logEvent("error", "Fetch_Logs failed", { error: error.message });
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
}

module.exports = {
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
};
