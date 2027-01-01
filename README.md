# Pagestry — Open Library Platform

[![React](https://img.shields.io/badge/React-18.2-B39CD0?logo=react&logoColor=1F1B24)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-A8DADC?logo=tailwindcss&logoColor=16292B)](https://tailwindcss.com)
[![Node.js & Express](https://img.shields.io/badge/Express-4.18-6F52A0?logo=express&logoColor=white)](https://expressjs.com)
[![MySQL](https://img.shields.io/badge/MySQL-8.0_Docker-1F6E75?logo=mysql&logoColor=white)](https://www.mysql.com)
[![Vercel](https://img.shields.io/badge/Demo-Vercel_Free-232323?logo=vercel&logoColor=white)](https://vercel.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg)](LICENSE)

**Pagestry** is a modern, security-hardened library management platform featuring catalog discovery, circulation workflows (borrow/return requests with OTP verification), a digital resource hub, interactive Chart.js analytics, audit logs, and role-based access control (**RBAC**).

This repository uses a **two-branch model** so visitors can explore a zero-backend live demo on **Vercel Free** while developers can clone the complete full-stack **React + Express + MySQL** application from the `fullstack` branch.

---

## Table of Contents

- [Repository Branches](#repository-branches)
- [Architecture Diagrams](#architecture-diagrams)
- [Directory Trees](#directory-trees)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Read-Only Demo RBAC Accounts](#read-only-demo-rbac-accounts)
- [Installation & Running Locally](#installation--running-locally)
  - [Option A: Run `main` (Static Demo Frontend)](#option-a-run-main-static-demo-frontend)
  - [Option B: Deploy `main` on Vercel (Free Tier)](#option-b-deploy-main-on-vercel-free-tier)
  - [Option C: Run `fullstack` (Complete App + Docker MySQL)](#option-c-run-fullstack-complete-app--docker-mysql)
- [License](#license)

---

## Repository Branches

| Feature | `main` *(Live Demo Branch)* | `fullstack` *(Complete Source Branch)* |
| --- | --- | --- |
| **Purpose** | Zero-backend static showcase for **Vercel Free** | Complete production-style full-stack application |
| **Data Source** | Static JSON (`frontend/src/data/sampleData.json`) | **MySQL 8.0** (Docker) via **Sequelize ORM** |
| **API Layer** | In-browser mock adapter (`frontend/src/utils/api.js`) | **Express 4** REST API (`backend/`) |
| **Authentication** | Client-side demo profile selector | **Argon2id** + **JWT** (`httpOnly` cookie + Bearer) |
| **Write Operations** | Blocked with simulated `403 READ_ONLY_DEMO` | Enforced server-side via RBAC + `access_mode` |
| **Email / OTP** | Preview OTP `123456` | **crypto.randomInt** + **Nodemailer / Handlebars** |
| **Clone Command** | `git clone https://github.com/R-Santhoshkumar/Library-Management.git` | `git clone -b fullstack https://github.com/R-Santhoshkumar/Library-Management.git` |

> **Currently viewing the complete README** covering both branches. To run the backend, database, and write-enabled admin account, switch to or clone **`fullstack`**.

---

## Architecture Diagrams

### 1. Dual-Branch & Deployment Overview

```mermaid
flowchart LR
    Repo["GitHub Repository: Library-Management"]

    Repo --> Main["main Branch (Static Demo Frontend)"]
    Repo --> Full["fullstack Branch (Complete Full-Stack App)"]

    Main --> Vercel["Vercel Free Hosting (Rewrites + Security Headers)"]
    Vercel --> MockAPI["In-Browser API Adapter (frontend/src/utils/api.js)"]
    MockAPI --> JSON["sampleData.json (24 books, borrows, logs)"]

    Full --> Client["React 18 Frontend (Axios, Tailwind, Chart.js)"]
    Client --> API["Express 4 REST API (Helmet, CORS, Rate Limit, Zod)"]
    API --> DB["MySQL 8.0 Container (Docker / Sequelize)"]
    API --> SMTP["Nodemailer + Handlebars (Optional SMTP / Preview)"]
```

### 2. Full-Stack Request, RBAC & OTP Flow (`fullstack`)

```mermaid
sequenceDiagram
    actor User as Visitor / Staff
    participant FE as React 18 UI
    participant MW as Express Security Middleware
    participant Auth as Auth & RBAC Guard
    participant Ctrl as Controller + Transactions
    participant DB as MySQL 8.0 (Sequelize)

    User->>FE: Submit login or API action
    FE->>MW: HTTP Request (Cookie / Bearer)
    MW->>MW: Helmet CSP · CORS · Rate Limit · CSRF Origin Guard
    MW->>Auth: Protected route check
    Auth->>DB: Load account (role_key, access_mode)
    alt Missing or invalid JWT
        Auth-->>FE: 401 Unauthorized
    else Role mismatch
        Auth-->>FE: 403 Forbidden
    else read_only account on write route
        Auth-->>FE: 403 READ_ONLY_DEMO
    else Authorized
        Auth->>Ctrl: Proceed with validated Zod input
        Ctrl->>DB: Atomic Transaction (LOCK.UPDATE)
        DB-->>Ctrl: Committed result
        Ctrl-->>FE: Sanitized JSON (PII masked for public/demo)
    end
```

### 3. Self-Service Borrow / Return OTP Flow (`fullstack`)

```mermaid
flowchart TD
    A["User selects book (Borrow or Return)"] --> B["POST /api/task/send_otp (crypto.randomInt 6-digit code)"]
    B --> C{"SMTP configured?"}
    C -- Yes --> D["Send email via Nodemailer + Handlebars"]
    C -- "No (dev)" --> E["Console preview (demoOtp only if ALLOW_DEMO_OTP=true)"]
    C -- "No (prod)" --> F["503 Service Unavailable (OTP deleted, never leaked)"]
    D --> G["POST /api/task/verify_otp (timingSafeEqual, max 5 attempts)"]
    E --> G
    G -- "Valid & unexpired" --> H["Mark verified = true in Otp table"]
    G -- "5 failed attempts / expired" --> I["Delete OTP record (429 / 400)"]
    H --> J["POST /request_submission or /return_submission (requires verified=true)"]
    J --> K["DB Transaction: Create Notification + Log, Update Book, Destroy OTP"]
```

---

## Directory Trees

### `main` Branch (Vercel Static Showcase)

```text
Library-Management/
├── .gitignore
├── LICENSE
├── README.md
├── old-screenshots/                    # Legacy screenshots from the previous version of the site
└── frontend/
    ├── package.json
    ├── package-lock.json
    ├── tailwind.config.js
    ├── vercel.json                     # SPA rewrites + HTTP security headers
    ├── public/
    │   ├── favicon.svg                 # Pagestry SVG tab icon
    │   ├── index.html                  # Metadata & Google Fonts (Onest, Instrument Serif, JetBrains Mono)
    │   ├── manifest.json               # Pagestry PWA manifest
    │   └── robots.txt
    └── src/
        ├── index.js
        ├── index.css                   # Dual-theme CSS variables, scrollbars & utility overrides
        ├── App.js                      # Public & protected routes + CommandPalette + ErrorBoundary
        ├── data/
        │   └── sampleData.json         # Static catalog, borrows, notifications, resources, logs, demo accounts
        ├── utils/
        │   └── api.js                  # In-browser mock REST adapter (writes return 403 READ_ONLY_DEMO)
        ├── context/
        │   ├── AuthContext.jsx         # Session & role helper hooks
        │   └── ThemeContext.jsx        # Dark (slate) / Light theme persistence
        ├── assets/
        │   └── images/                 # Architectural library images & publisher logos
        ├── components/
        │   ├── TopBar.jsx              # Public navigation bar
        │   ├── AdmTopBar.jsx           # Standalone admin bar helper
        │   ├── SideNavBar.jsx          # Console navigation, role card, theme toggle & sign out
        │   ├── Footer.jsx              # Centered copyright-only footer
        │   ├── BookInfoBar.jsx         # Live circulation metric strip
        │   ├── QuoteCarousel.jsx       # Rotating literary quote banner
        │   ├── BooksDetails.js         # Shared catalog helpers
        │   ├── CommandPalette.jsx      # Ctrl+K / Cmd+K quick navigation
        │   ├── ErrorBoundary.jsx       # Graceful UI error recovery
        │   ├── ProtectedRoute.js       # Client-side RBAC route guard
        │   └── ui/
        │       ├── BrandLogo.jsx
        │       ├── BookCover.jsx
        │       ├── BookDetailCard.jsx
        │       ├── BookResultCard.jsx
        │       ├── BookSearchForm.jsx
        │       ├── EmptyState.jsx
        │       ├── HoldToConfirmButton.jsx
        │       └── StatusBadge.jsx
        └── pages/
            ├── Layout.jsx
            ├── HomePage.jsx
            ├── DashboardPage.jsx
            ├── ServicePage.jsx
            ├── ReturnServicePage.jsx
            ├── SearchPage.jsx
            ├── ResultPage.jsx
            ├── PreviewPage.jsx
            ├── ReturnPreviewPage.jsx
            ├── ElibraryPage.jsx        # Digital hub with safe URL protocol guard
            ├── AboutPage.jsx
            ├── HelpPage.jsx
            ├── LoginPage.jsx           # RBAC login with one-click demo profile cards
            ├── NotFoundPage.jsx
            └── Admin/
                ├── AdmLayout.jsx       # Fixed sidebar + sticky Read-Only Demo banner
                ├── AdmHome.jsx
                ├── AdmDashboard.jsx
                ├── AdmServices.jsx
                ├── AdmSearchPage.jsx
                ├── AdmSearchPreview.jsx
                ├── AdmAddBook.jsx
                ├── AdmEditBook.jsx
                ├── AdmEditPreview.jsx
                ├── AdmDeleteBook.jsx
                ├── AdmDeletePreview.jsx
                ├── AdmBorrowBook.jsx
                ├── AdmBorrowPreiview.jsx
                ├── AdmReturnBook.jsx
                ├── AdmReturnPreview.jsx
                ├── AdmNotificationPreview.jsx
                ├── AdmPreviewPage.jsx
                ├── AdmElibrary.jsx
                ├── AdmAddQuestion.jsx
                ├── AdmSearchBookOnline.jsx
                ├── AdmAbout.jsx
                └── AdmLogs.jsx         # Searchable & paginated audit log table
```

### `fullstack` Branch (Backend & Infrastructure Additions)

In addition to the `frontend/` React app (configured to call the Express API directly via Axios rather than `sampleData.json`), the `fullstack` branch adds:

```text
Library-Management/
├── docker-compose.yml                  # MySQL 8.0 container (host port 3307 → 3306)
├── backend/
│   ├── .env.example                    # Environment variable template
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js                       # Express entry point, Helmet CSP, CORS, rate limit, static mounts
│   ├── seed.js                         # Idempotent DB seeder (Argon2id RBAC accounts + sample data)
│   ├── controller/
│   │   ├── authHandler.js              # Login (Argon2id/bcrypt verify), Logout, /me
│   │   └── taskHandler.js              # Catalog, borrow/return, OTP, resources, logs, transactions
│   ├── middleware/
│   │   ├── auth.js                     # JWT verification, optionalAuth, requireRole, requireWriteAccess, CSRF guard
│   │   └── MulterCofig.js              # Upload configuration helper
│   ├── models/
│   │   ├── index.js                    # Sequelize MySQL connection (fail-fast in production)
│   │   ├── Admin.js                    # Accounts with role_key & access_mode ENUMs
│   │   ├── Books.js                    # Library catalog & cover BLOBs
│   │   ├── Borrowed_Books.js           # Active checkouts
│   │   ├── Notification.js             # Pending borrow/return requests
│   │   ├── Otp.js                      # OTP code, attempts lockout, verified flag & expiry
│   │   ├── Logs.js                     # Circulation & catalog audit trail
│   │   └── Ques_Mgmt.js                # Digital resources hub records
│   ├── route/
│   │   ├── index.js                    # /api router mount
│   │   ├── auth.js                     # /api/auth/* (rate-limited login)
│   │   └── task.js                     # /api/task/* (RBAC guards + Multer upload rules)
│   ├── utils/
│   │   └── security.js                 # Zod schemas, SSRF filter, magic-byte checks, PII masking, JSON logger
│   ├── mailer/
│   │   ├── sendSafe.js                 # Nodemailer transport wrapper (no OTP log leak in prod)
│   │   ├── Otp-Mail.js
│   │   ├── borrow_request.js
│   │   ├── BorrowRequestStudMail.js
│   │   ├── Borrow_Confirm.js
│   │   ├── RequestRejectMail.js
│   │   ├── Return_mail.js
│   │   ├── ReturnStudMail.js
│   │   └── Return_confirm.js
│   └── handlebars/                     # 8 transactional email templates (.hbs)
│       ├── otp.hbs
│       ├── borrow_request.hbs
│       ├── Borrow_Request_Stud_Mail.hbs
│       ├── borrow_confirm.hbs
│       ├── Reject_mail.hbs
│       ├── Return_mail.hbs
│       ├── Return_Stud_Mail.hbs
│       └── Return_confirm.hbs
└── frontend/                           # Same UI structure as main (Axios calls backend API)
```

---

## Screenshots

The **`old-screenshots/`** folder contains screenshots from the **previous (old) version** of the site, kept for comparison and historical reference.

The application has since been **upgraded to Pagestry** with a redesigned UI, improved workflows, and hardened security. Instead of static screenshots, you can explore the **upgraded Pagestry interface live** via the deployed demo from the `main` branch.

<details>
<summary>View old site screenshots (<code>old-screenshots/</code>)</summary>

| Page | Preview |
| --- | --- |
| Home | ![Legacy Home](old-screenshots/home_page_screenshot.png) |
| Dashboard | ![Legacy Dashboard](old-screenshots/Dashboard_screenshot.png) |
| Services | ![Legacy Services](old-screenshots/services_option_screenshot.png) |
| Book Request Service | ![Legacy Book Request Service](old-screenshots/book_request_service_screenshot.png) |
| E-Library | ![Legacy E-Library](old-screenshots/Elibrary_screenshot.png) |
| Admin Login | ![Legacy Admin Login](old-screenshots/Admin_login_screenshot.png) |
| About Us | ![Legacy About Us](old-screenshots/Aboutus_screenshot.png) |
| About Us Gallery | ![Legacy About Us Gallery](old-screenshots/aboutus_gallery_screenshot.png) |

</details>

---

## Tech Stack

### Frontend (Both Branches)
- **Framework:** React `18.2`, React Router DOM `6.25`
- **Styling:** Tailwind CSS `3.4`, Material UI (`@mui/material` `5.16` + `@emotion/*`)
- **Animation & UX:** Framer Motion `11.3`, `react-spring`, `react-toastify`, `react-icons`, `react-modal`, `react-slick`
- **Charts:** Chart.js `4.4` + `react-chartjs-2` `5.2`
- **HTTP Client:** Axios `1.7` (replaced by static mock adapter on `main`)
- **Typography:** Google Fonts — **Onest**, **Instrument Serif**, **JetBrains Mono**
- **Build Tooling:** Create React App (`react-scripts` `5.0.1`)

### Backend (`fullstack` Branch)
- **Runtime & Framework:** Node.js, Express `4.18`
- **Database & ORM:** MySQL `8.0` (Docker), Sequelize `6.37`, `mysql2` `3.10`
- **Auth & Cryptography:** `argon2` `0.40` (Argon2id), `jsonwebtoken` `9.0`, `cookie-parser`, Node `crypto` (`randomInt`, `timingSafeEqual`)
- **Security & Validation:** `helmet` `8.3`, `cors` `2.8`, `express-rate-limit` `8.7`, `zod` `4.6`, `compression` `1.8`
- **File Handling:** `multer` `1.4.5-lts.1`, `xlsx` `0.18.5`
- **Email & Templates:** `nodemailer` `6.9`, `nodemailer-express-handlebars` `6.1`, `express-handlebars` `8.0`
- **Utilities:** `dotenv` `16.3`, `uuid` `10.0`, `nodemon` `3.0`

### Hosting & Infrastructure
- **Frontend Showcase (`main`):** Vercel Free Tier (`frontend/vercel.json` SPA rewrites + security headers)
- **Database (`fullstack`):** Docker Compose (`mysql:8.0`, named volume `shelfcraft_mysql_data`, healthcheck)

---

## Read-Only Demo RBAC Accounts

Click any profile card on `/LoginPage` to sign in and inspect role-scoped access:

| Role | Username | Password | `role_key` | `access_mode` | Permissions |
| --- | --- | --- | --- | --- | --- |
| **Admin** | `demo_admin` | `DemoAdmin@123` | `admin` | `read_only` | Console, Analytics, Requests, Audit Logs, Hold-to-Delete preview *(writes blocked with `403`)* |
| **Librarian** | `demo_librarian` | `DemoLibrarian@123` | `librarian` | `read_only` | Requests, Circulation, Catalog, Digital Hub, Analytics & Logs *(Delete hidden; writes blocked)* |
| **Member** | `demo_member` | `DemoMember@123` | `member` | `read_only` | Public Catalog, Checkouts, Digital Hub & Analytics *(Console blocked with `403`)* |

- On **`main`**, the preview OTP code for borrow/return demo forms is **`123456`**.
- On **`fullstack`**, `seed.js` also creates a private full-write account (`username: admin`, `access_mode: read_write`). Set `ADMIN_SEED_PASSWORD` in `backend/.env` before seeding (required when `NODE_ENV=production`).

---

## Installation & Running Locally

### Prerequisites
- **Node.js** `18+` and **npm**
- **Git**
- **Docker** & **Docker Compose** *(only required for the `fullstack` branch)*

---

### Option A: Run `main` (Static Demo Frontend)

```bash
# 1. Clone the repository (defaults to main)
git clone https://github.com/R-Santhoshkumar/Library-Management.git
cd Library-Management

# 2. Install frontend dependencies
cd frontend
npm install --legacy-peer-deps

# 3. Start the development server
npm start
```

Open **http://localhost:3000** (or the port shown in your terminal). To create a production build:

```bash
npm run build
```

> `--legacy-peer-deps` is required because of peer dependency metadata on `react-spring@9.7.3` with React 18.

---

### Option B: Deploy `main` on Vercel (Free Tier)

1. Push/import this repository in **Vercel** and select the **`main`** branch.
2. Configure project settings:
   - **Root Directory:** `frontend`
   - **Install Command:** `npm install --legacy-peer-deps`
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
3. Click **Deploy**.
   - [`frontend/vercel.json`](frontend/vercel.json) automatically applies SPA route rewrites and HTTP security headers (CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy).
   - Every future push to `main` automatically triggers a new Vercel deployment.

---

### Option C: Run `fullstack` (Complete App + Docker MySQL)

```bash
# 1. Clone the fullstack branch
git clone -b fullstack https://github.com/R-Santhoshkumar/Library-Management.git
cd Library-Management

# 2. Start MySQL 8.0 via Docker Compose (exposes port 3307 on host)
docker compose up -d

# 3. Configure backend environment variables
cd backend
cp .env.example .env
# Edit backend/.env — IMPORTANT:
#   - Set PORT=5001 (to match the frontend API base URL)
#   - Set MYSQL_PORT=3307 (to match docker-compose.yml)
#   - Set a strong random JWT_SECRET and JSECRET
#   - Optional: set ADMIN_SEED_PASSWORD and ALLOW_DEMO_OTP=true for local dev without SMTP

# 4. Install backend dependencies
npm install

# 5. Seed the database (creates tables + Argon2id RBAC accounts + sample data)
npm run seed

# 6. Start the Express API server
npm start
```

In a **second terminal**, install and start the React frontend:

```bash
cd Library-Management/frontend
npm install --legacy-peer-deps
npm start
```

**Default local endpoints (`fullstack`):**
- Frontend UI: `http://localhost:3000`
- Backend API: `http://localhost:5001`
- Health Check: `http://localhost:5001/api/health`
- MySQL (Docker): `127.0.0.1:3307` (`shelfcraft_db`)

---

## License

Released under the [MIT License](LICENSE).
