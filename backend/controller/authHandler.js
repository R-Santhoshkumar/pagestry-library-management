const argon2 = require("argon2");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin_Info = require("../models/Admin");
const { getJwtSecret } = require("../middleware/auth");
const { loginSchema, formatValidationError, logEvent } = require("../utils/security");

const isProd = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: isProd,
  maxAge: 10 * 60 * 60 * 1000, // 10h
  path: "/",
};

async function verifyPassword(plain, storedHash) {
  if (storedHash.startsWith("$argon2")) {
    return argon2.verify(storedHash, plain);
  }
  return bcrypt.compare(plain, storedHash);
}

async function LoginHandler(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: formatValidationError(parsed.error),
    });
  }

  const { username, password } = parsed.data;
  try {
    const account = await Admin_Info.findOne({ where: { username } });
    if (!account) {
      logEvent("warn", "Failed login attempt", { username, ip: req.ip });
      return res.status(401).json({ success: false, message: "Invalid username or password." });
    }

    const passMatch = await verifyPassword(password, account.password);
    if (!passMatch) {
      logEvent("warn", "Failed login attempt", { username, ip: req.ip });
      return res.status(401).json({ success: false, message: "Invalid username or password." });
    }

    const userPayload = {
      id: account.id,
      username: account.username,
      name: account.name,
      email: account.email,
      role: account.role,
      role_key: account.role_key,
      access_mode: account.access_mode,
    };

    const token = jwt.sign(
      { username: account.username, role_key: account.role_key },
      getJwtSecret(),
      { expiresIn: "10h" }
    );

    res.cookie("token", token, cookieOptions);
    logEvent("info", "User signed in", {
      username: account.username,
      role_key: account.role_key,
      access_mode: account.access_mode,
    });

    return res.status(200).json({
      success: true,
      token,
      user: userPayload,
      message: "Signed in successfully.",
    });
  } catch (err) {
    logEvent("error", "Login handler error", { error: err.message });
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
}

async function logoutHandler(_req, res) {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
  });
  return res.status(200).json({ success: true, message: "Signed out successfully." });
}

async function MeHandler(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}

module.exports = {
  LoginHandler,
  logoutHandler,
  MeHandler,
};
