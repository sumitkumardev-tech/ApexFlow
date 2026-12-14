import React, { useEffect, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import ApexLogo from "./ApexLogo";
import { ArrowRight, Sparkles, User, Briefcase } from "lucide-react";

const ROLE_PRESETS = [
  "Full-Stack Developer",
  "Student & Builder",
  "Designer & Creator",
];

export default function WelcomeModal() {
  const { userName, setUserName, setUserBio } = useDashboard();
  const [nameVal, setNameVal] = useState("");
  const [roleVal, setRoleVal] = useState("Full-Stack Developer");

  const isVisible = !userName;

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-lg px-4 py-6 animate-fade-in"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-[#0B0C12]/92 glass-panel text-white border border-white/15 p-7 sm:p-8 shadow-[0_25px_80px_-15px_rgba(0,0,0,0.92)] overflow-hidden">
        {/* Top Gradient Accent Hairline */}
        <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-90" />

        {/* Ambient Corner Glows */}
        <div className="pointer-events-none absolute -top-20 -left-20 w-48 h-48 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 w-48 h-48 rounded-full bg-fuchsia-500/15 blur-3xl" />

        {/* Brand Icon & Heading */}
        <div className="relative z-10 flex flex-col items-center text-center mb-6">
          <div className="mb-4">
            <ApexLogo size={42} showText={false} />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/12 border border-cyan-400/30 text-[10px] font-mono font-semibold text-cyan-300 mb-2.5">
            <Sparkles size={11} />
            <span>WELCOME TO APEXFLOW</span>
          </span>

          <h2
            id="welcome-modal-title"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-white to-zinc-300 bg-clip-text text-transparent"
          >
            Set Up Your Workspace
          </h2>
          <p className="text-xs text-zinc-400 mt-1.5 max-w-xs">
            Enter your name to personalize your focus metrics, rank, and daily
            routine.
          </p>
        </div>

        {/* Onboarding Form */}
        <form onSubmit={handleSubmit} className="relative z-10 space-y-4 text-left">
          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              <User size={12} className="text-cyan-400" />
              <span>Your Name</span>
            </label>
            <input
              type="text"
              placeholder="e.g., Sumit"
              value={nameVal}
              onChange={(e) => setNameVal(e.target.value)}
              autoFocus
              required
              className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/12 hover:border-cyan-400/50 focus:border-cyan-400 text-sm text-white placeholder-zinc-500 focus:outline-none focus:bg-white/[0.08] transition-all"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              <Briefcase size={12} className="text-fuchsia-400" />
              <span>Focus Role (Optional)</span>
            </label>
            <input
              type="text"
              placeholder="Your role or tagline..."
              value={roleVal}
              onChange={(e) => setRoleVal(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 hover:border-fuchsia-400/50 focus:border-fuchsia-400 text-xs text-white placeholder-zinc-500 focus:outline-none focus:bg-white/[0.08] transition-all"
            />

            {/* Quick Role Chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {ROLE_PRESETS.map((preset) => {
                const isSelected = roleVal === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRoleVal(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition cursor-pointer border ${
                      isSelected
                        ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-200"
                        : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-zinc-200 hover:border-white/25"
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
            className="w-full mt-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-indigo-500 via-cyan-500 to-fuchsia-500 hover:from-indigo-400 hover:via-cyan-400 hover:to-fuchsia-400 disabled:opacity-45 disabled:pointer-events-none text-white font-bold text-sm shadow-[0_10px_28px_rgba(34,211,238,0.28)] transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Launch Dashboard</span>
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}