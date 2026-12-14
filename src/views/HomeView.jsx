import React, { useEffect, useRef } from "react";
import { useDashboard } from "../context/DashboardContext";
import {
  Sparkles,
  CheckSquare,
  Target,
  Flame,
  MessageSquare,
} from "lucide-react";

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
    <div className="h-full w-full flex flex-col items-center justify-center relative overflow-hidden select-none px-4">
      {/* Ambient Cyber-Neural Background */}
      <AmbientOrbCanvas />

      {/* Center Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-xl mx-auto space-y-7">
        {/* Greeting Header */}
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono text-cyan-300">
            <Sparkles size={12} />
            <span>APEX WORKSPACE</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400 bg-clip-text text-transparent">
            {getGreeting()}, {userName || "Sumit"}
          </h1>
        </div>

        {/* Interactive Cyber-Glassmorphic AI Orb (No "Tap orb to speak" text) */}
        <button
          type="button"
          onClick={() => setActiveTab("Apex AI")}
          aria-label="Open Apex AI"
          className="group relative w-44 h-44 sm:w-52 sm:h-52 rounded-full flex items-center justify-center cursor-pointer focus:outline-none transition-transform duration-500 hover:scale-105 active:scale-95"
        >
          {/* Outer Rotating Halo Ring */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-35 blur-xl group-hover:opacity-60 transition-opacity duration-500 animate-pulse" />

          {/* Orbital Border Ring */}
          <div className="absolute inset-2 rounded-full border border-cyan-400/40 group-hover:border-cyan-300/75 transition-colors" />
          <div className="absolute inset-5 rounded-full border border-fuchsia-400/30 group-hover:border-fuchsia-300/65 transition-colors" />

          {/* Core Glass Sphere */}
          <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br from-[#0E1220]/95 via-[#131830]/90 to-[#1B102E]/95 border border-white/20 shadow-[inset_0_0_32px_rgba(34,211,238,0.35),0_0_45px_rgba(99,102,241,0.4)] flex flex-col items-center justify-center gap-1.5 backdrop-blur-2xl">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500/25 to-fuchsia-500/25 border border-cyan-400/40 flex items-center justify-center text-cyan-300 group-hover:scale-110 transition-transform">
              <MessageSquare size={20} />
            </div>
            <span className="text-xs font-extrabold tracking-wider uppercase bg-gradient-to-r from-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              Apex AI
            </span>
          </div>
        </button>

        {/* Quick Workspace Status Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setActiveTab("Todo List")}
            className="px-3.5 py-2 rounded-2xl bg-[#0B0C12]/80 hover:bg-white/[0.08] border border-white/12 text-xs font-semibold text-zinc-200 flex items-center gap-2 transition cursor-pointer backdrop-blur-md"
          >
            <CheckSquare size={14} className="text-cyan-400" />
            <span>{pendingTasksCount} Pending Tasks</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("Daily Goals")}
            className="px-3.5 py-2 rounded-2xl bg-[#0B0C12]/80 hover:bg-white/[0.08] border border-white/12 text-xs font-semibold text-zinc-200 flex items-center gap-2 transition cursor-pointer backdrop-blur-md"
          >
            <Target size={14} className="text-fuchsia-400" />
            <span>{activeGoalsCount} Active Goals</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("Habits")}
            className="px-3.5 py-2 rounded-2xl bg-[#0B0C12]/80 hover:bg-white/[0.08] border border-white/12 text-xs font-semibold text-zinc-200 flex items-center gap-2 transition cursor-pointer backdrop-blur-md"
          >
            <Flame size={14} className="text-amber-400" />
            <span>{streak}d Streak</span>
          </button>
        </div>
      </div>
    </div>
  );
}