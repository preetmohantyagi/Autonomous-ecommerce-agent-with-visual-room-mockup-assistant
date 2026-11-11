
const express = require("express");

const router = express.Router();

const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const csrfMiddleware = require("../middleware/csrfMiddleware");
const validateMiddleware = require("../middleware/validateMiddleware");

const { authLimiter } = require("../middleware/rateLimiter");

const {
  registerSchema,
  loginSchema,
} = require("../validators/authValidators");

// Register
router.post(
  "/register",
  authLimiter,
  csrfMiddleware,
  validateMiddleware(registerSchema),
  authController.register
);

// Login
router.post(
  "/login",
  authLimiter,
  csrfMiddleware,
  validateMiddleware(loginSchema),
  authController.login
);

// Logout
router.post(
  "/logout",
  authMiddleware,
  csrfMiddleware,
  authController.logout
);

// Get logged-in user
router.get(
  "/me",
  authMiddleware,
  authController.getMe
);

module.exports = router;
