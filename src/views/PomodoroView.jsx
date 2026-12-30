import React, { useEffect, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import {
  Play,
  Pause,
  RotateCcw,
  Flame,
  Coffee,
  Brain,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

const TIMER_MODES = [
  {
    id: "focus",
    label: "Deep Focus",
    minutes: 25,
    icon: Brain,
    ring: "#67e8f9",
  },
  {
    id: "short",
    label: "Short Break",
    minutes: 5,
    icon: Coffee,
    ring: "#6ee7b7",
  },
  {
    id: "long",
    label: "Long Break",
    minutes: 15,
    icon: Sparkles,
    ring: "#e879f9",
  },
];

export default function PomodoroView() {
  const {
    pomoSeconds,
    setPomoSeconds,
    isPomoRunning,
    setIsPomoRunning,
    pomoSessions,
    setPomoSessions,
    isDarkMode = true,
  } = useDashboard();

  const [activeModeId, setActiveModeId] = useState("focus");
  const [focusTask, setFocusTask] = useState("");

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

  const activeMode =
    TIMER_MODES.find((m) => m.id === activeModeId) || TIMER_MODES[0];

  const totalModeSeconds = activeMode.minutes * 60;
  const safeSeconds =
    typeof pomoSeconds === "number" && pomoSeconds >= 0
      ? pomoSeconds
      : totalModeSeconds;

  const mins = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
  const secs = String(safeSeconds % 60).padStart(2, "0");

  const progress = Math.min(
    1,
    Math.max(0, (totalModeSeconds - safeSeconds) / totalModeSeconds)
  );

  const handleSelectMode = (mode) => {
    setIsPomoRunning(false);
    setActiveModeId(mode.id);
    setPomoSeconds(mode.minutes * 60);
  };

  const handleToggleRun = () => {
    if (safeSeconds === 0) {
      setPomoSeconds(activeMode.minutes * 60);
    }
    setIsPomoRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsPomoRunning(false);
    setPomoSeconds(activeMode.minutes * 60);
  };

  const cardClass = isDarkMode
    ? "bg-white/[0.06] backdrop-blur-2xl border border-white/[0.16] text-[#eef0f6] shadow-[0_28px_80px_rgba(0,0,0,0.6)]"
    : "bg-white/85 backdrop-blur-xl border border-black/10 text-zinc-900 shadow-2xl";

  // SVG Ring Geometry
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div
      className="min-h-[calc(100vh-115px)] max-w-2xl mx-auto flex flex-col items-center justify-center px-3 pt-10 md:pt-0 pb-6 animate-fade-in"
      style={{ fontFamily: '"Onest", sans-serif' }}
    >
      <div
        className={`relative w-full p-6 sm:p-10 rounded-[2rem] ${cardClass} overflow-hidden flex flex-col items-center text-center space-y-7`}
      >
        {/* Subtle Ambient Glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/[0.12] blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-fuchsia-500/[0.12] blur-[110px]" />

        {/* Mode Switcher Pills */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2">
          {TIMER_MODES.map((mode) => {
            const Icon = mode.icon;
            const isSelected = mode.id === activeModeId;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => handleSelectMode(mode)}
                className={`h-9 px-4 rounded-full text-xs font-medium border flex items-center gap-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-white text-[#2f2f33] border-white shadow-sm"
                    : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.14] text-[#b9becf] hover:text-white"
                }`}
              >
                <Icon size={14} />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        {/* Circular SVG Timer Ring */}
        <div className="relative z-10 flex items-center justify-center">
          <svg
            className="w-[250px] h-[250px] sm:w-[272px] sm:h-[272px] -rotate-90"
            viewBox="0 0 260 260"
          >
            <circle
              cx="130"
              cy="130"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="9"
            />
            <circle
              cx="130"
              cy="130"
              r={radius}
              fill="none"
              stroke={activeMode.ring}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{
                transition: "stroke-dashoffset 0.5s ease",
                filter: `drop-shadow(0 0 12px ${activeMode.ring}55)`,
              }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[11px] uppercase tracking-[0.14em] text-[#b9becf] mb-1">
              {activeMode.label}
            </span>
            <div className="text-5xl sm:text-6xl font-medium tracking-[-0.03em] text-[#eef0f6] tabular-nums">
              {mins}:{secs}
            </div>
            <span className="text-xs text-[#b9becf] mt-2">
              {isPomoRunning ? "Session Active" : "Paused"}
            </span>
          </div>
        </div>

        {/* Optional Current Focus Target Input */}
        <div className="relative z-10 w-full max-w-sm">
          <input
            type="text"
            value={focusTask}
            onChange={(e) => setFocusTask(e.target.value)}
            placeholder="What are you focusing on right now?"
            className="w-full h-11 px-5 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-center text-xs sm:text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
          />
        </div>

        {/* Start / Pause & Reset Controls */}
        <div className="relative z-10 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleToggleRun}
            className="h-12 px-7 rounded-full bg-white hover:bg-white/85 active:scale-95 text-xs sm:text-sm font-medium text-[#2f2f33] flex items-center gap-2 transition-all cursor-pointer shadow-sm"
          >
            {isPomoRunning ? (
              <>
                <Pause size={16} />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play size={16} />
                <span>Start Focus</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset Timer"
            className="h-12 w-12 rounded-full bg-white/[0.08] hover:bg-white/[0.14] active:scale-95 border border-white/[0.16] text-[#eef0f6] flex items-center justify-center transition-all cursor-pointer"
          >
            <RotateCcw size={17} />
          </button>
        </div>

        {/* Clean Session Counter Footer */}
        <div className="relative z-10 w-full pt-5 border-t border-white/[0.12] flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-[#b9becf] font-medium">
            <Flame size={15} className="text-amber-300" />
            <span>Completed Sessions:</span>
            <span className="font-medium text-[#eef0f6] tabular-nums">
              {pomoSessions}
            </span>
          </div>

          {pomoSessions > 0 && (
            <button
              type="button"
              onClick={() => setPomoSessions(0)}
              className="h-8 px-3.5 rounded-full bg-white/[0.06] hover:bg-rose-500/15 border border-white/[0.14] hover:border-rose-400/35 inline-flex items-center gap-1.5 text-xs text-[#b9becf] hover:text-rose-200 transition cursor-pointer"
            >
              <CheckCircle2 size={13} />
              <span>Reset Count</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}