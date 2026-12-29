import React, { useEffect, useState } from "react";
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

function FlowLogo({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 9c2.5 0 2.5 4.2 5 4.2S10 9 12 9s2.5 4.2 5 4.2S19.5 9 21.5 9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M2.5 15c2.5 0 2.5 4.2 5 4.2S10 15 12 15s2.5 4.2 5 4.2S19.5 15 21.5 15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

export default function AuthGate({
  onAuthenticated,
  onBackToLanding,
  initialMode = "login",
  initialEmail = "",
}) {
  const [mode, setMode] = useState(
    initialMode === "signup" || initialMode === "forgot" ? initialMode : "login"
  ); // "login" | "signup" | "forgot"
  const [signupStep, setSignupStep] = useState("details"); // "details" | "otp"
  const [forgotStep, setForgotStep] = useState("email"); // "email" | "reset"

  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [gender, setGender] = useState("male");
  const [otp, setOtp] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    const fontId = "apex-onest-font";
    if (!document.getElementById(fontId)) {
      const link = document.createElement("link");
      link.id = fontId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Onest:wght@400;500&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const completeAuth = (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    localStorage.setItem("dash_userName", JSON.stringify(user.name));
    localStorage.setItem(
      "dash_userGender",
      JSON.stringify(user.gender || "male")
    );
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
    <div
      className="min-h-screen w-full bg-[#04050c] text-[#eef0f6] flex flex-col items-center justify-center p-4 pt-24 pb-10 relative overflow-hidden"
      style={{ fontFamily: '"Onest", sans-serif' }}
    >
      {/* Subtle Ambient Glows matching LandingPage */}
      <div className="pointer-events-none absolute -top-36 left-1/4 w-[460px] h-[460px] rounded-full bg-cyan-500/[0.12] blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-36 right-1/4 w-[460px] h-[460px] rounded-full bg-fuchsia-500/[0.12] blur-[140px]" />

      {/* Top Bar with Same LandingPage Logo */}
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-5 sm:px-10 py-5 sm:py-7">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-2.5 text-white font-medium text-lg sm:text-[22px] tracking-[-0.01em] cursor-pointer"
        >
          <FlowLogo size={24} />
          <span>ApexFlow</span>
        </button>

        {onBackToLanding && (
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 h-10 sm:h-11 px-4 sm:px-5 rounded-full border border-white/[0.16] bg-white/[0.08] hover:bg-white/[0.14] text-[13.5px] sm:text-[15px] font-medium text-[#eef0f6] backdrop-blur-md transition cursor-pointer"
          >
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>
        )}
      </header>

      {/* Glassmorphic Auth Card */}
      <div className="w-full max-w-md rounded-3xl bg-white/[0.06] backdrop-blur-2xl border border-white/[0.16] p-6 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.75)] relative overflow-hidden z-10">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="inline-flex items-center gap-2 text-white mb-3">
            <FlowLogo size={26} />
            <span className="text-lg font-medium tracking-[-0.01em]">
              ApexFlow
            </span>
          </div>
          <h1 className="text-2xl sm:text-[28px] font-medium tracking-[-0.02em] text-[#eef0f6]">
            {headerMeta.title}
          </h1>
          <p className="text-xs sm:text-[13.5px] text-[#b9becf] mt-1.5 leading-relaxed">
            {headerMeta.subtitle}
          </p>
        </div>

        {/* Mode Toggle Tabs (hidden during Forgot Password mode) */}
        {mode !== "forgot" ? (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#04050c]/60 border border-white/[0.14] mb-6">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`h-9 rounded-full text-[13.5px] font-medium transition cursor-pointer ${
                mode === "login"
                  ? "bg-white text-[#2f2f33] shadow-sm"
                  : "text-[#b9becf] hover:text-white"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`h-9 rounded-full text-[13.5px] font-medium transition cursor-pointer ${
                mode === "signup"
                  ? "bg-white text-[#2f2f33] shadow-sm"
                  : "text-[#b9becf] hover:text-white"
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
              className="inline-flex items-center gap-1.5 text-xs text-[#b9becf] hover:text-white transition cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Back to Login</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* SIGNUP STEP 2: OTP INPUT */}
          {mode === "signup" && signupStep === "otp" && (
            <>
              <div>
                <label className="block text-[11.5px] font-medium text-[#b9becf] mb-1.5">
                  6-Digit Verification OTP
                </label>
                <div className="relative">
                  <KeyRound
                    size={15}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b9becf]"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="• • • • • •"
                    autoFocus
                    className="w-full h-12 pl-10 pr-4 rounded-full bg-[#04050c]/60 border border-white/[0.22] focus:border-white/50 text-center font-mono text-lg font-medium tracking-[0.45em] text-[#eef0f6] placeholder-zinc-600 focus:outline-none"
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
                  className="inline-flex items-center gap-1 text-[#b9becf] hover:text-white cursor-pointer"
                >
                  <ArrowLeft size={13} />
                  <span>Edit Email</span>
                </button>

                <button
                  type="button"
                  disabled={resendTimer > 0 || loading}
                  onClick={handleSendSignupOtp}
                  className="inline-flex items-center gap-1 text-[#eef0f6] hover:text-white disabled:text-zinc-500 cursor-pointer"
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
              <label className="block text-[11.5px] font-medium text-[#b9becf] mb-1.5">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b9becf]"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoFocus
                  className="w-full h-11 pl-10 pr-4 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* FORGOT PASSWORD STEP 2: ENTER OTP + NEW PASSWORD */}
          {mode === "forgot" && forgotStep === "reset" && (
            <>
              <div>
                <label className="block text-[11.5px] font-medium text-[#b9becf] mb-1.5">
                  6-Digit Reset OTP
                </label>
                <div className="relative">
                  <KeyRound
                    size={15}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b9becf]"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="• • • • • •"
                    autoFocus
                    className="w-full h-12 pl-10 pr-4 rounded-full bg-[#04050c]/60 border border-white/[0.22] focus:border-white/50 text-center font-mono text-lg font-medium tracking-[0.45em] text-[#eef0f6] placeholder-zinc-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-[#b9becf] mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b9becf]"
                  />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full h-11 pl-10 pr-11 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                    title={showNewPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b9becf] hover:text-white cursor-pointer"
                  >
                    {showNewPassword ? <Eye size={15} /> : <EyeOff size={15} />}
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
                  className="inline-flex items-center gap-1 text-[#b9becf] hover:text-white cursor-pointer"
                >
                  <ArrowLeft size={13} />
                  <span>Change Email</span>
                </button>

                <button
                  type="button"
                  disabled={resendTimer > 0 || loading}
                  onClick={handleSendResetOtp}
                  className="inline-flex items-center gap-1 text-[#eef0f6] hover:text-white disabled:text-zinc-500 cursor-pointer"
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
          {(mode === "login" ||
            (mode === "signup" && signupStep === "details")) && (
            <>
              {mode === "signup" && (
                <div>
                  <label className="block text-[11.5px] font-medium text-[#b9becf] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      size={15}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b9becf]"
                    />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Sumit Kumar"
                      className="w-full h-11 pl-10 pr-4 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11.5px] font-medium text-[#b9becf] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b9becf]"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 pl-10 pr-4 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11.5px] font-medium text-[#b9becf]">
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-[11.5px] font-medium text-[#eef0f6] hover:text-white transition cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b9becf]"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full h-11 pl-10 pr-11 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    title={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b9becf] hover:text-white cursor-pointer"
                  >
                    {showPassword ? <Eye size={15} /> : <EyeOff size={15} />}
                  </button>
                </div>
              </div>

              {mode === "signup" && (
                <div>
                  <label className="block text-[11.5px] font-medium text-[#b9becf] mb-1.5">
                    Gender (Sets Apex AI Voice Tone)
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setGender("male")}
                      className={`h-10 rounded-full border text-xs font-medium flex items-center justify-center transition cursor-pointer ${
                        gender === "male"
                          ? "bg-white text-[#2f2f33] border-white"
                          : "bg-white/[0.06] border-white/[0.14] text-[#b9becf] hover:text-white"
                      }`}
                    >
                      <span>Male</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setGender("female")}
                      className={`h-10 rounded-full border text-xs font-medium flex items-center justify-center transition cursor-pointer ${
                        gender === "female"
                          ? "bg-white text-[#2f2f33] border-white"
                          : "bg-white/[0.06] border-white/[0.14] text-[#b9becf] hover:text-white"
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
            <div className="px-4 py-2.5 rounded-2xl bg-cyan-500/12 border border-cyan-400/35 text-xs text-cyan-100">
              {infoMsg}
            </div>
          )}

          {error && (
            <div className="px-4 py-2.5 rounded-2xl bg-rose-500/12 border border-rose-400/35 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="w-full h-11 rounded-full bg-white hover:bg-white/85 disabled:opacity-50 text-[14.5px] font-medium text-[#2f2f33] shadow-sm flex items-center justify-center gap-2 transition cursor-pointer mt-2"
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
      </div>
    </div>
  );
}