const jwt = require("jsonwebtoken");
const Admin_Info = require("../models/Admin");

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET || process.env.JSECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is required.");
  }
  return secret;
};

function extractToken(req) {
  const cookieToken = req.cookies?.token;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function authenticateToken(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Please sign in.",
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await Admin_Info.findOne({
      where: { username: decoded.username },
      attributes: ["id", "username", "name", "email", "role", "role_key", "access_mode"],
    });

    if (!user) {
      res.clearCookie("token");
      return res.status(401).json({
        success: false,
        message: "Account no longer exists. Please sign in again.",
      });
    }

    req.user = user.dataValues;
    return next();
  } catch (error) {
    res.clearCookie("token");
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session. Please sign in again.",
    });
  }
}

async function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await Admin_Info.findOne({
      where: { username: decoded.username },
      attributes: ["id", "username", "name", "email", "role", "role_key", "access_mode"],
    });
    if (user) req.user = user.dataValues;
  } catch {
    // ignore invalid optional token
  }
  return next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }
    if (!allowedRoles.includes(req.user.role_key)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Requires one of: ${allowedRoles.join(", ")}.`,
      });
    }
    return next();
  };
}

function requireWriteAccess(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Authentication required." });
  }
  if (req.user.access_mode !== "read_write") {
    return res.status(403).json({
      success: false,
      code: "READ_ONLY_DEMO",
      message: "Read-only demo profile: creating, editing, and deleting records are disabled in showcase mode.",
    });
  }
  return next();
}

// CSRF defense-in-depth for cookie-authenticated state-changing requests
function csrfOriginGuard(req, res, next) {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];
  if (safeMethods.includes(req.method)) return next();

  const origin = req.headers.origin;
  if (origin && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    const allowed = (process.env.CORS_ORIGINS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!allowed.includes(origin)) {
      return res.status(403).json({
        success: false,
        message: "Blocked cross-origin state-changing request.",
      });
    }
  }
  return next();
}

module.exports = {
  getJwtSecret,
  authenticateToken,
  optionalAuth,
  requireRole,
  requireWriteAccess,
  csrfOriginGuard,
};
