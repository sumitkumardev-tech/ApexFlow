import React, { useEffect, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import { ArrowRight, Sparkles, User, Briefcase } from "lucide-react";

const ROLE_PRESETS = [
  "Cyber Security & Full Stack Dev",
  "Full-Stack Developer",
  "Student & Builder",
];

function FlowLogo({ size = 22 }) {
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

export default function WelcomeModal() {
  const { userName, setUserName, setUserBio } = useDashboard();
  const [nameVal, setNameVal] = useState("");
  const [roleVal, setRoleVal] = useState("Cyber Security & Full Stack Dev");

  const isVisible = !userName;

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
    if (!isVisible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isVisible]);

  if (!isVisible) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = nameVal.trim();
    if (!trimmedName) return;

    setUserName(trimmedName);
    if (typeof setUserBio === "function" && roleVal.trim()) {
      setUserBio(roleVal.trim());
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      style={{ fontFamily: '"Onest", sans-serif' }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04050c]/80 backdrop-blur-xl px-4 py-6 animate-fade-in"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-white/[0.06] backdrop-blur-2xl text-[#eef0f6] border border-white/[0.16] p-7 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.68)] overflow-hidden">
        {/* Ambient Corner Glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-56 h-56 rounded-full bg-cyan-500/[0.12] blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-56 h-56 rounded-full bg-fuchsia-500/[0.12] blur-[100px]" />

        {/* Brand Icon & Heading */}
        <div className="relative z-10 flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-white/[0.08] border border-white/[0.18] flex items-center justify-center text-[#eef0f6] mb-4">
            <FlowLogo size={22} />
          </div>

          <span className="inline-flex items-center gap-1.5 h-7 px-3.5 rounded-full bg-white/[0.08] border border-white/[0.16] text-[11px] font-medium text-[#eef0f6] mb-3">
            <Sparkles size={12} className="text-cyan-300" />
            <span>Welcome to ApexFlow</span>
          </span>

          <h2
            id="welcome-modal-title"
            className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#eef0f6]"
          >
            Set Up Your Workspace
          </h2>
          <p className="text-xs sm:text-sm text-[#b9becf] mt-1.5 max-w-xs">
            Enter your name to personalize your focus metrics, rank, and daily
            routine.
          </p>
        </div>

        {/* Onboarding Form */}
        <form onSubmit={handleSubmit} className="relative z-10 space-y-4 text-left">
          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#b9becf] mb-1.5">
              <User size={12} className="text-cyan-300" />
              <span>Your Name</span>
            </label>
            <input
              type="text"
              placeholder="e.g., Sumit"
              value={nameVal}
              onChange={(e) => setNameVal(e.target.value)}
              autoFocus
              required
              className="w-full h-11 px-4 rounded-full bg-[#04050c]/65 border border-white/[0.16] hover:border-white/30 focus:border-white/45 text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#b9becf] mb-1.5">
              <Briefcase size={12} className="text-fuchsia-300" />
              <span>Focus Role (Optional)</span>
            </label>
            <input
              type="text"
              placeholder="Your role or tagline..."
              value={roleVal}
              onChange={(e) => setRoleVal(e.target.value)}
              className="w-full h-11 px-4 rounded-full bg-[#04050c]/65 border border-white/[0.16] hover:border-white/30 focus:border-white/45 text-xs sm:text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none transition-all"
            />

            {/* Quick Role Chips */}
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {ROLE_PRESETS.map((preset) => {
                const isSelected = roleVal === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRoleVal(preset)}
                    className={`h-7 px-3 rounded-full text-[11px] font-medium transition cursor-pointer border ${
                      isSelected
                        ? "bg-white text-[#2f2f33] border-white"
                        : "bg-white/[0.06] border-white/[0.14] text-[#b9becf] hover:text-white hover:bg-white/[0.12]"
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={!nameVal.trim()}
            className="w-full h-12 mt-2 px-5 rounded-full bg-white hover:bg-white/85 disabled:opacity-45 disabled:pointer-events-none text-[#2f2f33] font-medium text-sm shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Launch Dashboard</span>
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}