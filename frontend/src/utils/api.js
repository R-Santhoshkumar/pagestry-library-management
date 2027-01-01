import sampleData from "../data/sampleData.json";

const SESSION_KEY = "pagestry_demo_user";

function ok(data, status = 200) {
  return Promise.resolve({ data, status });
}

function fail(status, message, code) {
  const err = new Error(message);
  err.response = {
    status,
    data: { success: false, code, message },
  };
  return Promise.reject(err);
}

function readOnlyError() {
  return fail(
    403,
    "Read-only demo showcase: adding, editing, and deleting records are disabled. Clone the 'fullstack' branch for the full backend + MySQL app.",
    "READ_ONLY_DEMO"
  );
}

function matchLike(value, term) {
  if (!term) return true;
  return String(value || "").toLowerCase().includes(String(term).toLowerCase().trim());
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const api = {
  get(url) {
    if (url === "/auth/me") {
      const user = getCurrentUser();
      if (!user) return fail(401, "Not signed in.");
      return ok({ success: true, user });
    }

    if (url === "/auth/logout") {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem("token");
      return ok({ success: true, message: "Signed out." });
    }

    if (url === "/task/search-admin") {
      return ok({ success: true, details: sampleData.curator });
    }

    if (url === "/task/bookinfostatus") {
      const books = sampleData.books;
      const booksPresent = books.filter((b) => b.status === "Available").length;
      const booksTaken = books.filter((b) => b.status === "Issued").length;
      const booksOnDue = books.filter((b) => b.status === "On Due").length;
      const requestedCount = books.filter(
        (b) => b.status === "Borrow Requested" || b.status === "Return Requested"
      ).length;
      return ok({
        totalBooks: books.length,
        booksPresent,
        booksTaken,
        booksToBeReturned: booksTaken,
        booksOnDue,
        requestedCount,
      });
    }

    if (url === "/task/dashboard-data") {
      const bookIdData = sampleData.books.reduce((acc, b) => {
        const prefix = (b.book_id || "GEN").split("-")[0].toUpperCase();
        acc[prefix] = (acc[prefix] || 0) + 1;
        return acc;
      }, {});
      const statusData = sampleData.books.reduce(
        (acc, b) => {
          if (b.status === "Available") acc.available += 1;
          else if (b.status === "Issued") acc.issued += 1;
          else if (b.status === "On Due") acc.onDue += 1;
          return acc;
        },
        { available: 0, issued: 0, onDue: 0 }
      );
      const programmeData = sampleData.resources.reduce((acc, r) => {
        acc[r.programme] = (acc[r.programme] || 0) + 1;
        return acc;
      }, {});
      const semesterData = sampleData.resources.reduce((acc, r) => {
        acc[r.sem] = (acc[r.sem] || 0) + 1;
        return acc;
      }, {});
      return ok({
        success: true,
        data: { bookIdData, statusData, programmeData, semesterData },
      });
    }

    if (url === "/task/notifications") {
      const user = getCurrentUser();
      if (!user) return fail(401, "Authentication required.");
      if (!["admin", "librarian"].includes(user.role_key)) {
        return fail(403, "Restricted to admin / librarian.");
      }
      return ok(sampleData.notifications);
    }

    if (url.startsWith("/task/notifications/")) {
      const user = getCurrentUser();
      if (!user) return fail(401, "Authentication required.");
      if (!["admin", "librarian"].includes(user.role_key)) {
        return fail(403, "Restricted to admin / librarian.");
      }
      const id = url.split("/").pop();
      const note = sampleData.notifications.find((n) => n.request_id === id);
      if (!note) return fail(404, "Notification not found.");
      const book = sampleData.books.find((b) => b.book_id === note.book_id) || {};
      return ok({ success: true, details: { ...book, ...note } });
    }

    if (url === "/task/logs") {
      const user = getCurrentUser();
      if (!user) return fail(401, "Authentication required.");
      if (!["admin", "librarian"].includes(user.role_key)) {
        return fail(403, "Restricted to admin / librarian.");
      }
      return ok({ success: true, data: sampleData.logs });
    }

    return fail(404, `Demo endpoint not found: ${url}`);
  },

  post(url, body = {}) {
    if (url === "/auth/login") {
      const { username, password } = body;
      const match = sampleData.demoAccounts.find(
        (acc) => acc.username === username && acc.demoKey === password
      );
      if (!match) {
        return fail(
          401,
          "Invalid demo credentials. Select one of the read-only demo profiles below."
        );
      }
      const user = {
        id: match.id,
        username: match.username,
        name: match.name,
        email: match.email,
        role: match.role,
        role_key: match.role_key,
        access_mode: match.access_mode,
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return ok({
        success: true,
        token: `demo-${match.username}`,
        user,
        message: "Signed in to read-only demo mode.",
      });
    }

    if (url === "/auth/logout") {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem("token");
      return ok({ success: true, message: "Signed out." });
    }

    if (url === "/task/search") {
      const { title, publisher, author, isbn, year, book_id, status } = body;
      const results = sampleData.books.filter(
        (b) =>
          matchLike(b.title, title) &&
          matchLike(b.publisher, publisher) &&
          matchLike(b.author, author) &&
          matchLike(b.isbn, isbn) &&
          matchLike(b.year, year) &&
          matchLike(b.book_id, book_id) &&
          (!status || b.status === status)
      );
      return ok(results);
    }

    if (url === "/task/return_books") {
      const { register_id, borrower_name, book_id, borrow_id } = body;
      const bookMap = new Map(sampleData.books.map((b) => [b.book_id, b]));
      const results = sampleData.borrows
        .filter(
          (br) =>
            matchLike(br.register_id, register_id) &&
            matchLike(br.borrower_name, borrower_name) &&
            matchLike(br.book_id, book_id) &&
            matchLike(br.borrow_id, borrow_id)
        )
        .map((br) => ({ ...(bookMap.get(br.book_id) || {}), ...br }));
      return ok(results);
    }

    if (url === "/task/Question_search") {
      const { programme, semester, course_name } = body;
      const results = sampleData.resources.filter(
        (r) =>
          matchLike(r.programme, programme) &&
          matchLike(r.sem, semester) &&
          matchLike(r.course_name, course_name)
      );
      return ok({ success: true, data: results });
    }

    if (url === "/task/send_otp") {
      return ok({
        success: true,
        demoOtp: "123456",
        message: "Static showcase demo — use preview OTP 123456.",
      });
    }

    if (url === "/task/verify_otp") {
      if (String(body.otp).trim() === "123456") {
        return ok({ success: true, message: "Demo OTP verified." });
      }
      return fail(400, "In demo showcase mode, please enter 123456.");
    }

    if (url === "/task/request_submission" || url === "/task/return_submission") {
      return readOnlyError();
    }

    return readOnlyError();
  },

  put() {
    return readOnlyError();
  },

  delete() {
    return readOnlyError();
  },
};

export const API_BASE_URL = "static://sampleData.json";
export default api;
