import express from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import User from "../models/User.js";
import OtpVerification from "../models/OtpVerification.js";
import { sendOtpEmail } from "../utils/sendOtpEmail.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const authAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.ip),
  message: {
    error:
      "Too many authentication attempts. Please wait 15 minutes and try again.",
  },
});

const otpSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 6,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.ip),
  message: {
    error:
      "Too many OTP requests. Please wait 15 minutes before requesting another code.",
  },
});

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured on the server.");
  }
  return jwt.sign({ userId }, secret, { expiresIn: "30d" });
}

function formatUser(u) {
  return {
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    gender: u.gender,
    bio: u.bio,
    avatar: u.avatar,
  };
}

// 1. POST /api/auth/send-otp -> Signup OTP
router.post("/send-otp", otpSendLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || name.trim().length < 2) {
      return res
        .status(400)
        .json({ error: "Name must be at least 2 characters." });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res
        .status(400)
        .json({ error: "Please enter a valid email address." });
    }
    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res
        .status(409)
        .json({ error: "Email already registered. Please log in." });
    }

    const otpCode = String(crypto.randomInt(100000, 999999));
    const otpHash = await bcrypt.hash(otpCode, 10);

    await OtpVerification.findOneAndUpdate(
      { email: cleanEmail },
      { email: cleanEmail, otpHash, attempts: 0, createdAt: new Date() },
      { upsert: true, returnDocument: "after" }
    );

    const mailResult = await sendOtpEmail(
      cleanEmail,
      otpCode,
      name.trim(),
      "signup"
    );

    return res.json({
      ok: true,
      emailSent: Boolean(mailResult?.sent),
      message: mailResult?.sent
        ? `6-digit verification OTP sent to ${cleanEmail}`
        : `OTP generated for ${cleanEmail}. Check server logs if email is delayed.`,
    });
  } catch (err) {
    console.error("[Auth] send-otp error:", err);
    return res
      .status(500)
      .json({ error: err.message || "Failed to send OTP." });
  }
});

// 2. POST /api/auth/verify-signup -> Complete Signup
router.post("/verify-signup", authAttemptLimiter, async (req, res) => {
  try {
    const { name, email, password, gender = "male", otp } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanOtp = String(otp || "").trim();

    if (!cleanEmail || cleanOtp.length !== 6) {
      return res
        .status(400)
        .json({ error: "Enter the 6-digit OTP sent to your email." });
    }
    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters." });
    }

    const record = await OtpVerification.findOne({ email: cleanEmail });
    if (!record) {
      return res
        .status(400)
        .json({ error: "OTP expired or not found. Resend OTP." });
    }

    if (record.attempts >= 5) {
      await OtpVerification.deleteOne({ email: cleanEmail });
      return res
        .status(429)
        .json({ error: "Too many wrong attempts. Request a new OTP." });
    }

    const isOtpValid = await bcrypt.compare(cleanOtp, record.otpHash);
    if (!isOtpValid) {
      record.attempts += 1;
      await record.save();
      return res
        .status(400)
        .json({ error: "Incorrect OTP. Please check your email." });
    }

    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      await OtpVerification.deleteOne({ email: cleanEmail });
      return res
        .status(409)
        .json({ error: "Account already exists. Please log in." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const safeName =
      typeof name === "string" && name.trim().length >= 2
        ? name.trim()
        : cleanEmail.split("@")[0];

    const user = await User.create({
      name: safeName,
      email: cleanEmail,
      passwordHash,
      gender: gender === "female" ? "female" : "male",
    });

    await OtpVerification.deleteOne({ email: cleanEmail });
    const token = signToken(user._id);
    return res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    console.error("[Auth] verify-signup error:", err);
    return res
      .status(500)
      .json({ error: err.message || "Signup verification failed." });
  }
});

// 3. POST /api/auth/login -> Email + Password Login
router.post("/login", authAttemptLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select(
      "+passwordHash"
    );
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = signToken(user._id);
    return res.json({ token, user: formatUser(user) });
  } catch (err) {
    console.error("[Auth] login error:", err);
    return res.status(500).json({ error: err.message || "Login failed." });
  }
});

// 4. POST /api/auth/forgot-password/send-otp -> Send Reset OTP
router.post("/forgot-password/send-otp", otpSendLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res
        .status(400)
        .json({ error: "Please enter a valid email address." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res
        .status(404)
        .json({ error: "No account found with this email." });
    }

    const otpCode = String(crypto.randomInt(100000, 999999));
    const otpHash = await bcrypt.hash(otpCode, 10);

    await OtpVerification.findOneAndUpdate(
      { email: cleanEmail },
      { email: cleanEmail, otpHash, attempts: 0, createdAt: new Date() },
      { upsert: true, returnDocument: "after" }
    );

    const mailResult = await sendOtpEmail(cleanEmail, otpCode, user.name, "reset");
    return res.json({
      ok: true,
      emailSent: Boolean(mailResult?.sent),
      message: mailResult?.sent
        ? `Password reset OTP sent to ${cleanEmail}`
        : `OTP generated for ${cleanEmail}. Check your email.`,
    });
  } catch (err) {
    console.error("[Auth] forgot-password/send-otp error:", err);
    return res
      .status(500)
      .json({ error: err.message || "Failed to send reset OTP." });
  }
});

// 5. POST /api/auth/forgot-password/reset -> Verify OTP & Update Password
router.post("/forgot-password/reset", authAttemptLimiter, async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanOtp = String(otp || "").trim();

    if (!cleanEmail || cleanOtp.length !== 6) {
      return res
        .status(400)
        .json({ error: "Enter the 6-digit OTP sent to your email." });
    }
    if (!newPassword || newPassword.length < 6) {
      return res
        .status(400)
        .json({ error: "New password must be at least 6 characters." });
    }

    const record = await OtpVerification.findOne({ email: cleanEmail });
    if (!record) {
      return res
        .status(400)
        .json({ error: "OTP expired or not found. Request a new OTP." });
    }

    if (record.attempts >= 5) {
      await OtpVerification.deleteOne({ email: cleanEmail });
      return res
        .status(429)
        .json({ error: "Too many wrong attempts. Request a new OTP." });
    }

    const isOtpValid = await bcrypt.compare(cleanOtp, record.otpHash);
    if (!isOtpValid) {
      record.attempts += 1;
      await record.save();
      return res
        .status(400)
        .json({ error: "Incorrect OTP. Please check your email." });
    }

    const user = await User.findOne({ email: cleanEmail }).select(
      "+passwordHash"
    );
    if (!user) {
      await OtpVerification.deleteOne({ email: cleanEmail });
      return res.status(404).json({ error: "User account not found." });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    await OtpVerification.deleteOne({ email: cleanEmail });

    const token = signToken(user._id);
    return res.json({
      ok: true,
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error("[Auth] forgot-password/reset error:", err);
    return res
      .status(500)
      .json({ error: err.message || "Password reset failed." });
  }
});

// 6. GET /api/auth/me -> Session Check
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json({ user: formatUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// 7. PATCH /api/auth/profile -> Update User Profile
router.patch("/profile", requireAuth, async (req, res) => {
  try {
    const { name, bio, avatar, gender } = req.body;
    const updates = {};

    if (typeof name === "string") {
      const trimmedName = name.trim();
      if (trimmedName.length < 2 || trimmedName.length > 60) {
        return res
          .status(400)
          .json({ error: "Name must be between 2 and 60 characters." });
      }
      updates.name = trimmedName;
    }

    if (typeof bio === "string") {
      updates.bio = bio.trim().slice(0, 160);
    }

    if (typeof avatar === "string") {
      const trimmedAvatar = avatar.trim();
      if (trimmedAvatar.length > 1_500_000) {
        return res.status(400).json({ error: "Avatar image is too large." });
      }
      updates.avatar = trimmedAvatar;
    }

    if (gender === "male" || gender === "female") {
      updates.gender = gender;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found." });
    }

    return res.json({ user: formatUser(updatedUser) });
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Failed to update profile." });
  }
});

export default router;