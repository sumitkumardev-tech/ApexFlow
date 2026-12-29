import React, { useEffect, useRef } from "react";
import { useDashboard } from "../context/DashboardContext";
import {
  CheckSquare,
  Target,
  Flame,
  MessageSquare,
} from "lucide-react";

function FlowLogo({ size = 16 }) {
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

function AmbientOrbCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animId;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const COLORS = [
      [34, 211, 238], // Cyan
      [99, 102, 241], // Indigo
      [217, 70, 239], // Fuchsia
    ];

    const particles = Array.from({ length: 42 }, () => {
      const col = COLORS[Math.floor(Math.random() * COLORS.length)];
      return {
        x: Math.random() * (width || 900),
        y: Math.random() * (height || 650),
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.8,
        color: col,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const render = (time) => {
      const t = time * 0.001;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 115) {
            const alpha = (1 - dist / 115) * 0.12;
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        const pulse = 0.4 + Math.sin(t * 2 + p.phase) * 0.25;
        ctx.fillStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${pulse})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-0 opacity-80"
    />
  );
}

export default function HomeView() {
  const {
    userName,
    setActiveTab,
    todos = [],
    goals = [],
    streak = 0,
  } = useDashboard();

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

  const pendingTasksCount = (Array.isArray(todos) ? todos : []).filter(
    (t) => !t.completed
  ).length;
  const activeGoalsCount = (Array.isArray(goals) ? goals : []).filter(
    (g) => !g.completed
  ).length;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <div
      className="h-full w-full flex flex-col items-center justify-center relative overflow-hidden select-none px-4 text-[#eef0f6]"
      style={{ fontFamily: '"Onest", sans-serif' }}
    >
      {/* Ambient Cyber-Neural Background */}
      <AmbientOrbCanvas />

      {/* Radial Scrim matching LandingPage */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(115% 95% at 50% 46%, rgba(4,5,12,0.68) 0%, rgba(4,5,12,0.68) 24%, rgba(4,5,12,0.46) 52%, rgba(4,5,12,0.12) 100%)",
        }}
      />

      {/* Center Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-xl mx-auto space-y-7">
        {/* Greeting Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.16] text-xs font-medium text-[#b9becf] backdrop-blur-md">
            <FlowLogo size={15} />
            <span>ApexFlow Workspace</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.02em] text-[#eef0f6]">
            {getGreeting()}, {userName || "Sumit"}
          </h1>
        </div>

        {/* Interactive Glassmorphic AI Orb */}
        <button
          type="button"
          onClick={() => setActiveTab("Apex AI")}
          aria-label="Open Apex AI"
          className="group relative w-44 h-44 sm:w-52 sm:h-52 rounded-full flex items-center justify-center cursor-pointer focus:outline-none transition-transform duration-500 hover:scale-105 active:scale-95"
        >
          {/* Outer Halo */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400/35 via-indigo-500/25 to-fuchsia-500/35 blur-xl group-hover:opacity-90 opacity-60 transition-opacity duration-500" />

          {/* Orbital Rings */}
          <div className="absolute inset-2 rounded-full border border-white/[0.18] group-hover:border-white/35 transition-colors" />
          <div className="absolute inset-5 rounded-full border border-cyan-300/25 group-hover:border-cyan-200/50 transition-colors" />

          {/* Core Glass Sphere */}
          <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-[#04050c]/85 border border-white/[0.2] shadow-[inset_0_0_28px_rgba(255,255,255,0.08),0_12px_40px_rgba(0,0,0,0.65)] flex flex-col items-center justify-center gap-2 backdrop-blur-2xl">
            <div className="w-10 h-10 rounded-full bg-white text-[#2f2f33] flex items-center justify-center group-hover:scale-105 transition-transform shadow-sm">
              <MessageSquare size={18} />
            </div>
            <span className="text-xs font-medium tracking-wide text-[#eef0f6]">
              Apex AI
            </span>
          </div>
        </button>

        {/* Quick Workspace Status Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setActiveTab("Todo List")}
            className="h-10 px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-[13.5px] font-medium text-[#eef0f6] flex items-center gap-2 transition cursor-pointer backdrop-blur-md"
          >
            <CheckSquare size={14} className="text-cyan-300" />
            <span>{pendingTasksCount} Pending Tasks</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("Daily Goals")}
            className="h-10 px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-[13.5px] font-medium text-[#eef0f6] flex items-center gap-2 transition cursor-pointer backdrop-blur-md"
          >
            <Target size={14} className="text-fuchsia-300" />
            <span>{activeGoalsCount} Active Goals</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("Habits")}
            className="h-10 px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-[13.5px] font-medium text-[#eef0f6] flex items-center gap-2 transition cursor-pointer backdrop-blur-md"
          >
            <Flame size={14} className="text-amber-300" />
            <span>{streak}d Streak</span>
          </button>
        </div>
      </div>
    </div>
  );
}