const express = require("express");
const rateLimit = require("express-rate-limit");
const { LoginHandler, logoutHandler, MeHandler } = require("../controller/authHandler");
const { authenticateToken } = require("../middleware/auth");

const route = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 login attempts per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many sign-in attempts. Please wait 15 minutes and try again.",
  },
});

route.post("/login", loginLimiter, LoginHandler);
route.get("/logout", logoutHandler);
route.post("/logout", logoutHandler);
route.get("/me", authenticateToken, MeHandler);

module.exports = route;
