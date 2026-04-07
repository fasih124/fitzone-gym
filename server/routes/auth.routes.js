const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
} = require("../controllers/auth.controller");

const protect = require("../middleware/auth");

// Public routes — no token needed
router.post("/register", register);
router.post("/login", login);
router.post("/forgotpassword", forgotPassword);
router.post("/resetpassword", resetPassword);

// Private route — protect middleware runs first, then getMe
router.get("/me", protect, getMe);

module.exports = router;
