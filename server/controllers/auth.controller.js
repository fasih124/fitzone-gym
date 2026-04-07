const jwt = require("jsonwebtoken");
const crypto = require("crypto"); // built into Node — no install needed
const User = require("../models/User");
const {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
} = require("../services/emailService");

// ─────────────────────────────────────────────
// HELPER — generate a signed JWT token
// Called after register and login
// ─────────────────────────────────────────────
const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role }, // payload — what gets encoded into the token
    process.env.JWT_SECRET, // secret — signs the token
    { expiresIn: process.env.JWT_EXPIRES_IN }, // '7d' — token expires in 7 days
  );
};

// ─────────────────────────────────────────────
// POST /api/auth/register
// Creates a new user account
// Access: Public
// ─────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, businessId } = req.body;

    // 1 — check required fields manually for clear error messages
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "Name, email, password and role are required",
      });
    }

    // 2 — check if email already taken
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    // 3 — create the user
    // password is hashed automatically by the pre-save hook in User model
    const user = await User.create({
      name,
      email,
      password,
      role,
      phone: phone || null,
      businessId: businessId || null,
      isVerified: true,
      // In production you would set isVerified: false and send verification email
      // For this project we keep isVerified: true for simplicity
    });

    // 4 — generate JWT
    const token = generateToken(user._id, user.role);

    // 5 — send welcome email (non-blocking — don't await, don't fail if it errors)
    sendWelcomeEmail(user.name, user.email, user.role);

    // 6 — respond with token and user (never send password)
    res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessId: user.businessId,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    // Handle MongoDB duplicate key error (unique email violated)
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already in use" });
    }
    next(error); // pass to global error handler
  }
};

// ─────────────────────────────────────────────
// POST /api/auth/login
// Authenticates user, returns JWT
// Access: Public
// ─────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1 — check both fields provided
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // 2 — find user by email
    // User.findOne() returns null if not found
    const user = await User.findOne({ email });
    if (!user) {
      // vague message on purpose — don't tell attacker which part was wrong
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 3 — check account is active
    if (!user.isActive) {
      return res.status(401).json({ message: "Account has been deactivated" });
    }

    // 4 — compare password using instance method from User model
    // bcrypt.compare() runs inside comparePassword
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 5 — generate JWT
    const token = generateToken(user._id, user.role);

    // 6 — respond
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessId: user.businessId,
        isVerified: user.isVerified,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/auth/me
// Returns current logged-in user
// Access: Private (requires JWT)
// ─────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    // req.user is populated by auth middleware
    // it already ran User.findById and attached the user to the request
    // we just return it
    res.status(200).json({ user: req.user });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// POST /api/auth/forgotpassword
// Sends password reset email
// Access: Public
// ─────────────────────────────────────────────
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // 1 — find user
    const user = await User.findOne({ email });

    // Always respond with success even if email not found
    // This prevents attackers from discovering which emails are registered
    if (!user) {
      return res.status(200).json({
        message: "If that email exists, a reset link has been sent",
      });
    }

    // 2 — generate a random reset token (not a JWT — plain random string)
    const resetToken = crypto.randomBytes(32).toString("hex");

    // 3 — save token and expiry (1 hour) to user document
    user.resetToken = resetToken;
    user.resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now
    await user.save();
    // Note: save() triggers pre-save hook
    // But isModified('password') is false here — password is NOT re-hashed

    // 4 — build reset URL (frontend route)
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    // 5 — send reset email
    await sendPasswordResetEmail(user.email, resetUrl);

    res.status(200).json({
      message: "If that email exists, a reset link has been sent",
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// POST /api/auth/resetpassword
// Sets a new password using the reset token
// Access: Public
// ─────────────────────────────────────────────
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res
        .status(400)
        .json({ message: "Token and new password are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    // 1 — find user by reset token AND check it hasn't expired
    const user = await User.findOne({
      resetToken: token,
      resetExpires: { $gt: new Date() }, // token expiry is in the future
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: "Invalid or expired reset token" });
    }

    // 2 — set new password (pre-save hook will hash it automatically)
    user.password = password;
    user.resetToken = null; // clear token — can only reset once per request
    user.resetExpires = null;

    await user.save();
    // pre-save hook fires:
    // isModified('password') = true → password gets hashed ✓
    // resetToken and resetExpires are cleared ✓

    // 3 — send confirmation email
    sendPasswordChangedEmail(user.email);

    res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
};
