require("dotenv").config();
const argon2 = require("argon2");
const sequelize = require("./models/index");
const Admin_Info = require("./models/Admin");
const Books = require("./models/Books");
const Borrowed_Books = require("./models/Borrowed_Books");
const Notification = require("./models/Notification");
const Logs = require("./models/Logs");
const Question_Mgmt = require("./models/Ques_Mgmt");

const hashArgon2id = (plain) =>
  argon2.hash(plain, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

const isProd = process.env.NODE_ENV === "production";
if (isProd && !process.env.ADMIN_SEED_PASSWORD) {
  throw new Error("ADMIN_SEED_PASSWORD environment variable is required when seeding in production.");
}

// RBAC Accounts: private full-write admin + read-only showcase profile for EVERY role
const ACCOUNTS = [
  {
    username: "admin",
    passwordPlain: process.env.ADMIN_SEED_PASSWORD || "Admin@123",
    name: "Elena Carter",
    email: "admin@pagestry.app",
    role: "Head Librarian",
    role_key: "admin",
    access_mode: "read_write",
  },
  {
    username: "demo_admin",
    passwordPlain: "DemoAdmin@123",
    name: "Demo Admin",
    email: "demo.admin@pagestry.app",
    role: "Admin (Read-Only)",
    role_key: "admin",
    access_mode: "read_only",
  },
  {
    username: "demo_librarian",
    passwordPlain: "DemoLibrarian@123",
    name: "Demo Librarian",
    email: "demo.librarian@pagestry.app",
    role: "Librarian (Read-Only)",
    role_key: "librarian",
    access_mode: "read_only",
  },
  {
    username: "demo_member",
    passwordPlain: "DemoMember@123",
    name: "Demo Member",
    email: "demo.member@pagestry.app",
    role: "Member (Read-Only)",
    role_key: "member",
    access_mode: "read_only",
  },
];

const SAMPLE_BOOKS = [
  { book_id: "TEC-101", title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", publisher: "O'Reilly Media", edition: "1st", year: "2017", isbn: "978-1449373320", status: "Available" },
  { book_id: "TEC-102", title: "Clean Code: A Handbook of Agile Craftsmanship", author: "Robert C. Martin", publisher: "Prentice Hall", edition: "1st", year: "2008", isbn: "978-0132350884", status: "Issued" },
  { book_id: "TEC-103", title: "The Pragmatic Programmer", author: "David Thomas & Andrew Hunt", publisher: "Addison-Wesley", edition: "2nd", year: "2019", isbn: "978-0135957059", status: "Available" },
  { book_id: "TEC-104", title: "System Design Interview", author: "Alex Xu", publisher: "ByteByteGo", edition: "1st", year: "2020", isbn: "978-1736049112", status: "Borrow Requested" },
  { book_id: "TEC-105", title: "Refactoring: Improving the Design of Existing Code", author: "Martin Fowler", publisher: "Addison-Wesley", edition: "2nd", year: "2018", isbn: "978-0134757599", status: "Available" },
  { book_id: "FIC-201", title: "Project Hail Mary", author: "Andy Weir", publisher: "Ballantine Books", edition: "1st", year: "2021", isbn: "978-0593135204", status: "Available" },
  { book_id: "FIC-202", title: "Dune", author: "Frank Herbert", publisher: "Ace Books", edition: "Deluxe", year: "2019", isbn: "978-0441172719", status: "Issued" },
  { book_id: "FIC-203", title: "The Midnight Library", author: "Matt Haig", publisher: "Viking", edition: "1st", year: "2020", isbn: "978-0525559474", status: "Available" },
  { book_id: "FIC-204", title: "Klara and the Sun", author: "Kazuo Ishiguro", publisher: "Knopf", edition: "1st", year: "2021", isbn: "978-0593318171", status: "On Due" },
  { book_id: "FIC-205", title: "The Shadow of the Wind", author: "Carlos Ruiz Zafón", publisher: "Penguin Books", edition: "Reprint", year: "2005", isbn: "978-0143034902", status: "Available" },
  { book_id: "SCI-301", title: "A Brief History of Time", author: "Stephen Hawking", publisher: "Bantam", edition: "Anniversary", year: "1998", isbn: "978-0553380163", status: "Available" },
  { book_id: "SCI-302", title: "The Gene: An Intimate History", author: "Siddhartha Mukherjee", publisher: "Scribner", edition: "1st", year: "2016", isbn: "978-1476733500", status: "Return Requested" },
  { book_id: "SCI-303", title: "Astrophysics for People in a Hurry", author: "Neil deGrasse Tyson", publisher: "W. W. Norton", edition: "1st", year: "2017", isbn: "978-0393609394", status: "Available" },
  { book_id: "SCI-304", title: "Entangled Life", author: "Merlin Sheldrake", publisher: "Random House", edition: "1st", year: "2020", isbn: "978-0525510314", status: "Available" },
  { book_id: "BUS-401", title: "Atomic Habits", author: "James Clear", publisher: "Avery", edition: "1st", year: "2018", isbn: "978-0735211292", status: "Issued" },
  { book_id: "BUS-402", title: "The Psychology of Money", author: "Morgan Housel", publisher: "Harriman House", edition: "1st", year: "2020", isbn: "978-0857197689", status: "Available" },
  { book_id: "BUS-403", title: "Thinking, Fast and Slow", author: "Daniel Kahneman", publisher: "Farrar, Straus & Giroux", edition: "1st", year: "2011", isbn: "978-0374533557", status: "Available" },
  { book_id: "BUS-404", title: "Zero to One", author: "Peter Thiel", publisher: "Currency", edition: "1st", year: "2014", isbn: "978-0804139298", status: "Available" },
  { book_id: "HIS-501", title: "Sapiens: A Brief History of Humankind", author: "Yuval Noah Harari", publisher: "Harper", edition: "1st", year: "2015", isbn: "978-0062316097", status: "On Due" },
  { book_id: "HIS-502", title: "Meditations", author: "Marcus Aurelius", publisher: "Modern Library", edition: "Hays Trans.", year: "2002", isbn: "978-0679642602", status: "Available" },
  { book_id: "HIS-503", title: "The Silk Roads", author: "Peter Frankopan", publisher: "Vintage", edition: "1st", year: "2017", isbn: "978-1101912379", status: "Available" },
  { book_id: "DES-601", title: "The Design of Everyday Things", author: "Don Norman", publisher: "Basic Books", edition: "Revised", year: "2013", isbn: "978-0465050659", status: "Available" },
  { book_id: "DES-602", title: "Refactoring UI", author: "Adam Wathan & Steve Schoger", publisher: "Tailwind Labs", edition: "1st", year: "2018", isbn: "978-0999999901", status: "Issued" },
  { book_id: "DES-603", title: "Steal Like an Artist", author: "Austin Kleon", publisher: "Workman Publishing", edition: "1st", year: "2012", isbn: "978-0761169253", status: "Available" },
];

const SAMPLE_BORROWS = [
  { borrow_id: "BRW-1001", book_id: "TEC-102", borrower_name: "Maya Lin", borrower_email: "maya.lin@example.com", register_id: "MEM-1042", role: "Member", borrow_date: "02/12/2026", return_date: "02/02/2027" },
  { borrow_id: "BRW-1002", book_id: "FIC-202", borrower_name: "Daniel Brooks", borrower_email: "daniel.b@example.com", register_id: "MEM-1088", role: "Premium Member", borrow_date: "10/12/2026", return_date: "10/02/2027" },
  { borrow_id: "BRW-1003", book_id: "FIC-204", borrower_name: "Priya Nair", borrower_email: "priya.nair@example.com", register_id: "MEM-1019", role: "Member", borrow_date: "15/10/2026", return_date: "15/12/2026" },
  { borrow_id: "BRW-1004", book_id: "BUS-401", borrower_name: "Lucas Rivera", borrower_email: "lucas.r@example.com", register_id: "MEM-1104", role: "Researcher", borrow_date: "20/12/2026", return_date: "20/02/2027" },
  { borrow_id: "BRW-1005", book_id: "HIS-501", borrower_name: "Hannah Abbott", borrower_email: "hannah.a@example.com", register_id: "MEM-1033", role: "Member", borrow_date: "01/10/2026", return_date: "01/12/2026" },
  { borrow_id: "BRW-1006", book_id: "SCI-302", borrower_name: "Omar Hassan", borrower_email: "omar.h@example.com", register_id: "MEM-1071", role: "Researcher", borrow_date: "05/11/2026", return_date: "05/01/2027" },
  { borrow_id: "BRW-1007", book_id: "DES-602", borrower_name: "Chloe Park", borrower_email: "chloe.park@example.com", register_id: "MEM-1125", role: "Member", borrow_date: "18/12/2026", return_date: "18/02/2027" },
];

const SAMPLE_NOTIFICATIONS = [
  { request_id: "REQ-9001", book_id: "TEC-104", title: "System Design Interview", borrower_name: "Noah Patel", borrower_email: "noah.patel@example.com", register_id: "MEM-1140", role: "Member", borrow_date: "01/01/2027", return_date: "01/03/2027", status: "Borrow Request" },
  { request_id: "REQ-9002", book_id: "SCI-302", title: "The Gene: An Intimate History", borrower_name: "Omar Hassan", borrower_email: "omar.h@example.com", register_id: "MEM-1071", role: "Researcher", borrow_date: "05/11/2026", return_date: "05/01/2027", status: "Return Request" },
];

const SAMPLE_RESOURCES = [
  { course_id: "RES-CS01", course_name: "Distributed Systems Architecture Field Guide", programme: "Technology", sem: "Guide", year: "2026", ques_link: "https://pdos.csail.mit.edu/6.824/notes/" },
  { course_id: "RES-CS02", course_name: "Web Accessibility Checklist & Patterns", programme: "Design & UX", sem: "Reference", year: "2026", ques_link: "https://www.w3.org/WAI/standards-guidelines/wcag/" },
  { course_id: "RES-SC01", course_name: "Open Handbook of Modern Cosmology", programme: "Science", sem: "Handbook", year: "2025", ques_link: "https://arxiv.org/list/astro-ph/recent" },
  { course_id: "RES-BU01", course_name: "Founder's Playbook: Metrics & Unit Economics", programme: "Business", sem: "Guide", year: "2026", ques_link: "https://www.ycombinator.com/library" },
  { course_id: "RES-HI01", course_name: "World Digital Library Historical Maps Archive", programme: "History", sem: "Archive", year: "2025", ques_link: "https://www.loc.gov/collections/world-digital-library/" },
  { course_id: "RES-FI01", course_name: "Classic Literature Reading List & Study Notes", programme: "Literature", sem: "Reading List", year: "2026", ques_link: "https://www.gutenberg.org/" },
  { course_id: "RES-CS03", course_name: "Practical SQL & Database Indexing Cheatsheet", programme: "Technology", sem: "Cheatsheet", year: "2026", ques_link: "https://use-the-index-luke.com/" },
  { course_id: "RES-DE01", course_name: "Typography & Grid Systems Visual Primer", programme: "Design & UX", sem: "Guide", year: "2025", ques_link: "https://practicaltypography.com/" },
  { course_id: "RES-SC02", course_name: "Linear Algebra Visual Intuition Notes", programme: "Science", sem: "Handbook", year: "2025", ques_link: "https://www.3blue1brown.com/" },
  { course_id: "RES-BU02", course_name: "Personal Finance Foundations Workbook", programme: "Business", sem: "Workbook", year: "2026", ques_link: "https://www.khanacademy.org/college-careers-more/personal-finance" },
];

async function waitForDb(retries = 20) {
  for (let i = 1; i <= retries; i++) {
    try {
      await sequelize.authenticate();
      return;
    } catch {
      console.log(`Waiting for MySQL (${i}/${retries})...`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error("Could not connect to MySQL after multiple attempts.");
}

async function seed() {
  await waitForDb();
  await sequelize.sync({ alter: true });

  // 1. Seed / upgrade RBAC accounts with Argon2id hashes
  for (const acc of ACCOUNTS) {
    const hashed = await hashArgon2id(acc.passwordPlain);
    const existing = await Admin_Info.findOne({ where: { username: acc.username } });
    if (existing) {
      await existing.update({
        password: hashed,
        name: acc.name,
        email: acc.email,
        role: acc.role,
        role_key: acc.role_key,
        access_mode: acc.access_mode,
      });
    } else {
      await Admin_Info.create({
        username: acc.username,
        password: hashed,
        name: acc.name,
        email: acc.email,
        role: acc.role,
        role_key: acc.role_key,
        access_mode: acc.access_mode,
        image: null,
      });
    }
  }

  for (const book of SAMPLE_BOOKS) {
    await Books.findOrCreate({ where: { book_id: book.book_id }, defaults: book });
  }
  for (const borrow of SAMPLE_BORROWS) {
    await Borrowed_Books.findOrCreate({ where: { borrow_id: borrow.borrow_id }, defaults: borrow });
  }
  for (const note of SAMPLE_NOTIFICATIONS) {
    await Notification.findOrCreate({ where: { request_id: note.request_id }, defaults: note });
  }
  for (const resItem of SAMPLE_RESOURCES) {
    await Question_Mgmt.findOrCreate({ where: { course_id: resItem.course_id }, defaults: resItem });
  }

  const seedLogs = [
    { operation_id: "LOG-1001", name: "Elena Carter", email: "admin@pagestry.app", register_id: "LIB-001", role: "Head Librarian", book_id: "TEC-101", title: "Designing Data-Intensive Applications", isbn: "978-1449373320", publisher: "O'Reilly Media", author: "Martin Kleppmann", edition: "1st", year: "2017", mode_of_operation: "Book Added" },
    { operation_id: "LOG-1002", name: "Maya Lin", email: "maya.lin@example.com", register_id: "MEM-1042", role: "Member", book_id: "TEC-102", title: "Clean Code: A Handbook of Agile Craftsmanship", isbn: "978-0132350884", publisher: "Prentice Hall", author: "Robert C. Martin", edition: "1st", year: "2008", mode_of_operation: "Book Issued" },
    { operation_id: "LOG-1003", name: "Noah Patel", email: "noah.patel@example.com", register_id: "MEM-1140", role: "Member", book_id: "TEC-104", title: "System Design Interview", isbn: "978-1736049112", publisher: "ByteByteGo", author: "Alex Xu", edition: "1st", year: "2020", mode_of_operation: "Borrow Request" },
    { operation_id: "LOG-1004", name: "Omar Hassan", email: "omar.h@example.com", register_id: "MEM-1071", role: "Researcher", book_id: "SCI-302", title: "The Gene: An Intimate History", isbn: "978-1476733500", publisher: "Scribner", author: "Siddhartha Mukherjee", edition: "1st", year: "2016", mode_of_operation: "Return Request" },
  ];
  for (const log of seedLogs) {
    await Logs.findOrCreate({ where: { operation_id: log.operation_id }, defaults: log });
  }

  console.log("Seed complete with Argon2id-hashed RBAC profiles!");
  console.log("  admin (read_write):         username=admin");
  console.log("  demo_admin (read_only):     username=demo_admin     password=DemoAdmin@123");
  console.log("  demo_librarian (read_only): username=demo_librarian password=DemoLibrarian@123");
  console.log("  demo_member (read_only):    username=demo_member    password=DemoMember@123");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
