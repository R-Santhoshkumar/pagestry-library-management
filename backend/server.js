const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const dotenv = require("dotenv");
const path = require("path");
const cookieParser = require("cookie-parser");
const { v4: uuidv4 } = require("uuid");

dotenv.config();

const sequelize = require("./models/index");
const indexRoute = require("./route/index");
const { csrfOriginGuard } = require("./middleware/auth");
const { logEvent } = require("./utils/security");

const app = express();
const PORT = process.env.PORT || 5001;
const isProd = process.env.NODE_ENV === "production";

app.disable("x-powered-by");
app.set("trust proxy", 1);

const envOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

// 1. Security Headers (CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "blob:"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        connectSrc: ["'self'", ...envOrigins],
        frameAncestors: ["'none'"],
      },
    },
    hsts: isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
  })
);

// 2. HTTP Compression (gzip/deflate/brotli via proxy)
app.use(compression());

// 3. Enforce HTTPS in production behind TLS proxy
if (isProd) {
  app.use((req, res, next) => {
    if (req.headers["x-forwarded-proto"] && req.headers["x-forwarded-proto"] !== "https") {
      return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
    }
    return next();
  });
}

// 4. Request ID + Structured logging (no secrets/PII logged)
app.use((req, res, next) => {
  const start = Date.now();
  const reqId = uuidv4().slice(0, 8);
  res.setHeader("X-Request-Id", reqId);
  res.on("finish", () => {
    if (req.originalUrl !== "/api/health") {
      logEvent("info", "http_request", {
        reqId,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs: Date.now() - start,
      });
    }
  });
  next();
});

// 5. Strict CORS Allowlist
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (envOrigins.includes(origin)) return callback(null, true);
      if (!isProd && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

// 6. Body Parsing with Strict Size Limits
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// 7. Global API Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Rate limit exceeded. Please slow down." },
});
app.use("/api", apiLimiter);

// 8. CSRF Origin Guard
app.use("/api", csrfOriginGuard);

// 9. Hardened Static File Serving for Uploaded PDFs & Images
app.use(
  "/BookImages",
  express.static(path.join(__dirname, "../frontend/public/BookImages"), {
    dotfiles: "deny",
    setHeaders: (res) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);
app.use(
  "/Resources",
  express.static(path.join(__dirname, "../frontend/public/Resources"), {
    dotfiles: "deny",
    setHeaders: (res) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Disposition", "attachment");
    },
  })
);

app.get("/api/health", async (_req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ success: true, status: "ok", database: "connected" });
  } catch {
    res.status(503).json({ success: false, status: "error", database: "disconnected" });
  }
});

app.use("/api", indexRoute);

// Central error handler (never leaks stack traces in prod)
app.use((err, _req, res, _next) => {
  if (err && err.message === "Not allowed by CORS") {
    return res.status(403).json({ success: false, message: "CORS policy violation." });
  }
  if (err && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ success: false, message: "Uploaded file exceeds allowed size limit." });
  }
  logEvent("error", "unhandled_error", { error: err?.message || "Unknown error" });
  return res.status(500).json({ success: false, message: "Internal server error." });
});

let server;

async function startServer() {
  try {
    await sequelize.authenticate();
    logEvent("info", "MySQL connection established");
    if (!isProd || process.env.DB_SYNC_ALTER === "true") {
      await sequelize.sync({ alter: true });
      logEvent("info", "Database schema synced");
    } else {
      await sequelize.sync();
      logEvent("info", "Database schema verified (alter disabled in production)");
    }
  } catch (err) {
    logEvent("error", "Database connection failed", { error: err.message });
  }

  server = app.listen(PORT, () => {
    logEvent("info", `Pagestry API listening on http://localhost:${PORT}`);
  });
}

function gracefulShutdown(signal) {
  logEvent("info", `Received ${signal}, shutting down gracefully`);
  if (server) {
    server.close(async () => {
      await sequelize.close();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

startServer();
