import React, { useState } from "react";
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
    accent: "from-cyan-400 via-indigo-500 to-fuchsia-500",
    ring: "#22d3ee",
  },
  {
    id: "short",
    label: "Short Break",
    minutes: 5,
    icon: Coffee,
    accent: "from-emerald-400 to-cyan-500",
    ring: "#34d399",
  },
  {
    id: "long",
    label: "Long Break",
    minutes: 15,
    icon: Sparkles,
    accent: "from-indigo-400 to-fuchsia-500",
    ring: "#a855f7",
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
    isDarkMode,
  } = useDashboard();

  const [activeModeId, setActiveModeId] = useState("focus");
  const [focusTask, setFocusTask] = useState("");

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
    ? "bg-[#0B0C12]/88 glass-ui border border-white/15 text-white shadow-[0_30px_90px_-15px_rgba(0,0,0,0.92)]"
    : "bg-white/85 glass-ui-light border border-black/10 text-zinc-900 shadow-2xl";

  // SVG Ring Geometry
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="min-h-[calc(100vh-115px)] max-w-2xl mx-auto flex flex-col items-center justify-center px-3 pt-10 md:pt-0 pb-6 animate-fade-in">
      <div
        className={`relative w-full p-6 sm:p-10 rounded-[2rem] ${cardClass} overflow-hidden flex flex-col items-center text-center space-y-7`}
      >
        {/* Top Luminous Hairline */}
        <div className="pointer-events-none absolute inset-x-14 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-90" />

        {/* Ambient Corner Glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-56 h-56 rounded-full bg-cyan-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-56 h-56 rounded-full bg-fuchsia-500/12 blur-3xl" />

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
                className={`px-4 py-2 rounded-2xl text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? `bg-gradient-to-r ${mode.accent} border-transparent text-white shadow-lg`
                    : "bg-white/[0.04] hover:bg-white/[0.09] border-white/10 text-zinc-400 hover:text-white"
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
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="10"
            />
            <circle
              cx="130"
              cy="130"
              r={radius}
              fill="none"
              stroke={activeMode.ring}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{
                transition: "stroke-dashoffset 0.5s ease",
                filter: `drop-shadow(0 0 12px ${activeMode.ring}66)`,
              }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-1">
              {activeMode.label}
            </span>
            <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight bg-gradient-to-r from-white via-cyan-100 to-indigo-200 bg-clip-text text-transparent">
              {mins}:{secs}
            </div>
            <span className="text-[11px] font-mono text-cyan-300/80 mt-2">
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
            className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.04] border border-white/12 focus:border-cyan-400/50 text-center text-xs text-white placeholder-zinc-500 focus:outline-none"
          />
        </div>

        {/* Start / Pause & Reset Controls (No Ambient Sound Button) */}
        <div className="relative z-10 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleToggleRun}
            className={`px-7 py-3.5 rounded-2xl bg-gradient-to-r ${activeMode.accent} hover:opacity-95 active:scale-95 text-xs sm:text-sm font-bold text-white flex items-center gap-2 transition-all cursor-pointer shadow-[0_12px_30px_rgba(34,211,238,0.28)]`}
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
            className="p-3.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.12] active:scale-95 border border-white/12 text-zinc-200 transition-all cursor-pointer"
          >
            <RotateCcw size={17} />
          </button>
        </div>

        {/* Clean Session Counter Footer (XP Removed) */}
        <div className="relative z-10 w-full pt-4 border-t border-white/10 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-zinc-300 font-semibold">
            <Flame size={15} className="text-amber-400" />
            <span>Completed Sessions:</span>
            <span className="font-mono font-extrabold text-cyan-300">
              {pomoSessions}
            </span>
          </div>

          {pomoSessions > 0 && (
            <button
              type="button"
              onClick={() => setPomoSessions(0)}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500 hover:text-rose-300 transition cursor-pointer"
            >
              <CheckCircle2 size={12} />
              <span>Reset Count</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}