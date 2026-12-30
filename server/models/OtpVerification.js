import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  purpose: {
    type: String,
    enum: ["signup", "reset"],
    default: "signup",
  },
  otpHash: {
    type: String,
    required: true,
  },
  attempts: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 300, // Auto-delete after 5 minutes
  },
});

otpSchema.index({ email: 1, purpose: 1 }, { unique: true });

export default mongoose.models.OtpVerification ||
  mongoose.model("OtpVerification", otpSchema);