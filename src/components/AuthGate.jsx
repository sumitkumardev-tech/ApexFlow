import React, { useEffect, useState } from "react";
import ApexLogo from "./ApexLogo";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  KeyRound,
  RotateCcw,
  ArrowLeft,
} from "lucide-react";

const RAW_API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
)
  .trim()
  .replace(/\/+$/, "");

const API_BASE = RAW_API_URL.endsWith("/api")
  ? RAW_API_URL
  : `${RAW_API_URL}/api`;

const SESSION_KEY = "apex_active_session_v1";
const TOKEN_KEY = "apex_auth_token_v1";

export function getActiveSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function logoutApexUser() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event("apex:auth-changed"));
}

export default function AuthGate({ onAuthenticated }) {
  const [mode, setMode] = useState("login"); // "login" | "signup" | "forgot"
  const [signupStep, setSignupStep] = useState("details"); // "details" | "otp"
  const [forgotStep, setForgotStep] = useState("email"); // "email" | "reset"

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [gender, setGender] = useState("male");
  const [otp, setOtp] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const completeAuth = (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    localStorage.setItem("dash_userName", JSON.stringify(user.name));
    localStorage.setItem("dash_userGender", JSON.stringify(user.gender || "male"));
    if (user.bio) localStorage.setItem("dash_userBio", JSON.stringify(user.bio));
    window.dispatchEvent(new Event("apex:auth-changed"));
    if (onAuthenticated) onAuthenticated(user);
  };

  const switchMode = (targetMode) => {
    setMode(targetMode);
    setSignupStep("details");
    setForgotStep("email");
    setOtp("");
    setError("");
    setInfoMsg("");
  };

  // Signup Step 1: Send OTP
  const handleSendSignupOtp = async () => {
    setError("");
    setInfoMsg("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP.");

      setSignupStep("otp");
      setOtp("");
      setResendTimer(30);
      setInfoMsg(data.message || "6-digit OTP sent to your email.");
    } catch (err) {
      setError(err.message || "Unable to reach backend server.");
    } finally {
      setLoading(false);
    }
  };

  // Signup Step 2: Verify OTP & Create Account
  const handleVerifySignup = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/verify-signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          gender,
          otp: otp.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP.");

      completeAuth(data.token, data.user);
    } catch (err) {
      setError(err.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password Step 1: Send Reset OTP
  const handleSendResetOtp = async () => {
    setError("");
    setInfoMsg("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send reset OTP.");

      setForgotStep("reset");
      setOtp("");
      setNewPassword("");
      setResendTimer(30);
      setInfoMsg(data.message || "Password reset OTP sent to your email.");
    } catch (err) {
      setError(err.message || "Unable to reach backend server.");
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password Step 2: Verify OTP & Save New Password
  const handleResetPassword = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Password reset failed.");

      completeAuth(data.token, data.user);
    } catch (err) {
      setError(err.message || "Password reset failed.");
    } finally {
      setLoading(false);
    }
  };

  // Login
  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid credentials.");

      completeAuth(data.token, data.user);
    } catch (err) {
      setError(err.message || "Unable to reach backend server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === "login") {
      await handleLogin();
    } else if (mode === "signup") {
      if (signupStep === "details") {
        await handleSendSignupOtp();
      } else {
        await handleVerifySignup();
      }
    } else if (mode === "forgot") {
      if (forgotStep === "email") {
        await handleSendResetOtp();
      } else {
        await handleResetPassword();
      }
    }
  };

  const getHeaderMeta = () => {
    if (mode === "forgot") {
      return forgotStep === "email"
        ? {
            title: "Reset Password",
            subtitle: "Enter your registered email to receive a 6-digit OTP",
          }
        : {
            title: "Set New Password",
            subtitle: `Enter the 6-digit OTP sent to ${email}`,
          };
    }
    if (mode === "signup") {
      return signupStep === "otp"
        ? {
            title: "Verify Your Email",
            subtitle: `Enter the 6-digit OTP sent to ${email}`,
          }
        : {
            title: "Create Your Workspace",
            subtitle: "Protected with Email OTP & encrypted password storage",
          };
    }
    return {
      title: "Welcome Back",
      subtitle: "Sign in to load your cloud chats, profile & voice settings",
    };
  };

  const headerMeta = getHeaderMeta();
  const isSubmitDisabled =
    loading ||
    (mode === "signup" && signupStep === "otp" && otp.length !== 6) ||
    (mode === "forgot" &&
      forgotStep === "reset" &&
      (otp.length !== 6 || newPassword.length < 6));

  return (
    <div className="min-h-screen w-full bg-[#06070B] text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -left-24 w-96 h-96 rounded-full bg-cyan-500/15 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-fuchsia-500/15 blur-[120px]" />

      <div className="w-full max-w-md rounded-3xl bg-[#0B0C12]/90 backdrop-blur-2xl border border-white/15 p-6 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.92)] relative overflow-hidden animate-fade-in">
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500" />

        <div className="flex flex-col items-center text-center mb-6">
          <ApexLogo size={36} showText />
          <h1 className="mt-4 text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 bg-clip-text text-transparent">
            {headerMeta.title}
          </h1>
          <p className="text-xs text-zinc-400 mt-1">{headerMeta.subtitle}</p>
        </div>

        {/* Mode Toggle Tabs (hidden during Forgot Password mode) */}
        {mode !== "forgot" ? (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-white/[0.04] border border-white/10 mb-5">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                mode === "login"
                  ? "bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 border border-cyan-400/40 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                mode === "signup"
                  ? "bg-gradient-to-r from-indigo-500/25 to-fuchsia-500/25 border border-fuchsia-400/40 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>
        ) : (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-cyan-300 transition cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Back to Login</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* SIGNUP STEP 2: OTP INPUT */}
          {mode === "signup" && signupStep === "otp" && (
            <>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">
                  6-Digit Verification OTP
                </label>
                <div className="relative">
                  <KeyRound
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="• • • • • •"
                    autoFocus
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-cyan-400/45 focus:border-cyan-300 text-center font-mono text-lg font-extrabold tracking-[0.45em] text-white placeholder-zinc-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSignupStep("details");
                    setError("");
                    setInfoMsg("");
                  }}
                  className="inline-flex items-center gap-1 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <ArrowLeft size={13} />
                  <span>Edit Email</span>
                </button>

                <button
                  type="button"
                  disabled={resendTimer > 0 || loading}
                  onClick={handleSendSignupOtp}
                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 disabled:text-zinc-500 cursor-pointer"
                >
                  <RotateCcw size={12} />
                  <span>
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                  </span>
                </button>
              </div>
            </>
          )}

          {/* FORGOT PASSWORD STEP 1: ENTER EMAIL */}
          {mode === "forgot" && forgotStep === "email" && (
            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoFocus
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* FORGOT PASSWORD STEP 2: ENTER OTP + NEW PASSWORD */}
          {mode === "forgot" && forgotStep === "reset" && (
            <>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">
                  6-Digit Reset OTP
                </label>
                <div className="relative">
                  <KeyRound
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="• • • • • •"
                    autoFocus
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-cyan-400/45 focus:border-cyan-300 text-center font-mono text-lg font-extrabold tracking-[0.45em] text-white placeholder-zinc-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  New Password
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setForgotStep("email");
                    setError("");
                    setInfoMsg("");
                  }}
                  className="inline-flex items-center gap-1 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <ArrowLeft size={13} />
                  <span>Change Email</span>
                </button>

                <button
                  type="button"
                  disabled={resendTimer > 0 || loading}
                  onClick={handleSendResetOtp}
                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 disabled:text-zinc-500 cursor-pointer"
                >
                  <RotateCcw size={12} />
                  <span>
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                  </span>
                </button>
              </div>
            </>
          )}

          {/* LOGIN OR SIGNUP STEP 1 FIELDS */}
          {(mode === "login" || (mode === "signup" && signupStep === "details")) && (
            <>
              {mode === "signup" && (
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                    />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Sumit Kumar"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-semibold text-zinc-400">
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 transition cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {mode === "signup" && (
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">
                    Gender (Sets Apex AI Voice Tone)
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setGender("male")}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                        gender === "male"
                          ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.2)]"
                          : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span>Male</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setGender("female")}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                        gender === "female"
                          ? "bg-fuchsia-500/20 border-fuchsia-400/60 text-fuchsia-200 shadow-[0_0_16px_rgba(217,70,239,0.2)]"
                          : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span>Female</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {infoMsg && (
            <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-xs text-cyan-200">
              {infoMsg}
            </div>
          )}

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-500 via-cyan-500 to-fuchsia-500 hover:opacity-95 disabled:opacity-50 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(34,211,238,0.28)] flex items-center justify-center gap-2 transition cursor-pointer mt-2"
          >
            <span>
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Sign In to ApexFlow"
                : mode === "signup"
                ? signupStep === "details"
                  ? "Send Verification OTP"
                  : "Verify & Create Account"
                : forgotStep === "email"
                ? "Send Reset OTP"
                : "Reset Password & Sign In"}
            </span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-500">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck size={13} className="text-emerald-400" />
            Bcrypt + JWT Protected
          </span>
          <span className="inline-flex items-center gap-1 text-cyan-300/80">
            <Sparkles size={12} />
            Voice Sync Ready
          </span>
        </div>
      </div>
    </div>
  );
}