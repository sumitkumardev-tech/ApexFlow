import React, { useEffect, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import {
  Target,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Sparkles,
  Flag,
} from "lucide-react";

const GOAL_CATEGORIES = ["Career", "Coding", "Health", "Study", "Personal"];

function WaterLevelIndicator({ percentage = 0 }) {
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0));
  const fillBottom = `calc(${clamped}% - 10px)`;

  return (
    <div className="relative flex flex-col items-center shrink-0">
      <style>{`
        @keyframes afWaterDrift {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes afBubbleRise {
          0% {
            transform: translateY(18px) scale(0.7);
            opacity: 0;
          }
          35% { opacity: 0.75; }
          100% {
            transform: translateY(-28px) scale(1.1);
            opacity: 0;
          }
        }
        .af-water-wave {
          animation: afWaterDrift 4.2s linear infinite;
        }
        .af-bubble {
          animation: afBubbleRise 3.2s ease-in infinite;
        }
      `}</style>

      <div
        className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full border border-white/[0.22] bg-[#04050c]/75 overflow-hidden shadow-[inset_0_0_24px_rgba(34,211,238,0.16),0_10px_30px_rgba(0,0,0,0.45)]"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Daily goals completion ${clamped}%`}
      >
        {/* Liquid Body */}
        <div
          className="absolute inset-x-0 bottom-0 transition-all duration-700 ease-out"
          style={{
            height: `${clamped}%`,
            background:
              "linear-gradient(180deg, rgba(34,211,238,0.48) 0%, rgba(99,102,241,0.52) 65%, rgba(217,70,239,0.42) 100%)",
          }}
        >
          {/* Rising Bubbles */}
          {clamped > 8 && (
            <>
              <span
                className="af-bubble absolute bottom-2 left-4 w-1.5 h-1.5 rounded-full bg-cyan-100/80"
                style={{ animationDelay: "0s" }}
              />
              <span
                className="af-bubble absolute bottom-1 left-1/2 w-2 h-2 rounded-full bg-white/70"
                style={{ animationDelay: "1.1s" }}
              />
              <span
                className="af-bubble absolute bottom-3 right-5 w-1 h-1 rounded-full bg-cyan-200/80"
                style={{ animationDelay: "2s" }}
              />
            </>
          )}
        </div>

        {/* Animated Surface Wave */}
        <div
          className="pointer-events-none absolute inset-x-0 transition-all duration-700 ease-out overflow-hidden h-5"
          style={{ bottom: fillBottom }}
        >
          <svg
            viewBox="0 0 240 24"
            preserveAspectRatio="none"
            className="af-water-wave w-[200%] h-full"
            aria-hidden="true"
          >
            <path
              d="M0 12 Q 30 2, 60 12 T 120 12 T 180 12 T 240 12 L 240 24 L 0 24 Z"
              fill="rgba(103, 232, 249, 0.55)"
            />
          </svg>
        </div>

        {/* Glass Specular Highlight */}
        <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/15 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.14]" />

        {/* Centered Percentage Text */}
        <div className="relative z-10 h-full w-full flex flex-col items-center justify-center leading-none">
          <span className="text-lg sm:text-xl font-medium tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            {clamped}%
          </span>
          <span className="text-[9.5px] uppercase tracking-[0.12em] text-[#eef0f6]/80 mt-0.5">
            Level
          </span>
        </div>
      </div>
    </div>
  );
}

export default function GoalsView() {
  const { goals = [], setGoals, isDarkMode = true } = useDashboard();

  const [titleInput, setTitleInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Coding");
  const [filter, setFilter] = useState("all"); // 'all' | 'active' | 'completed'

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

  const safeGoals = Array.isArray(goals) ? goals : [];
  const totalCount = safeGoals.length;
  const completedCount = safeGoals.filter((g) => g.completed).length;
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleAddGoal = (e) => {
    e.preventDefault();
    const cleanTitle = titleInput.trim();
    if (!cleanTitle) return;

    const newGoal = {
      id: Date.now(),
      title: cleanTitle,
      category: selectedCategory,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setGoals((prev) => [newGoal, ...(Array.isArray(prev) ? prev : [])]);
    setTitleInput("");
  };

  const handleToggleGoal = (id) => {
    setGoals((prev) =>
      (Array.isArray(prev) ? prev : []).map((g) =>
        g.id === id ? { ...g, completed: !g.completed } : g
      )
    );
  };

  const handleDeleteGoal = (id) => {
    setGoals((prev) =>
      (Array.isArray(prev) ? prev : []).filter((g) => g.id !== id)
    );
  };

  const handleClearCompleted = () => {
    setGoals((prev) =>
      (Array.isArray(prev) ? prev : []).filter((g) => !g.completed)
    );
  };

  const filteredGoals = safeGoals.filter((g) => {
    if (filter === "active") return !g.completed;
    if (filter === "completed") return g.completed;
    return true;
  });

  const cardClass = isDarkMode
    ? "bg-white/[0.06] backdrop-blur-2xl border border-white/[0.16] text-[#eef0f6] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
    : "bg-white/85 backdrop-blur-xl border border-black/10 text-zinc-900 shadow-lg";

  return (
    <div
      className="max-w-4xl mx-auto space-y-5 pt-11 md:pt-0 pb-8 animate-fade-in"
      style={{ fontFamily: '"Onest", sans-serif' }}
    >
      {/* Top Progress Overview Card with Water Level Indicator */}
      <div className={`relative p-6 rounded-3xl ${cardClass} overflow-hidden`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-white/[0.08] border border-white/[0.16] text-[#eef0f6] flex items-center justify-center shrink-0">
              <Target size={22} />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#eef0f6]">
                Daily Goals
              </h2>
              <p className="text-xs sm:text-sm text-[#b9becf] mt-0.5">
                {completedCount} of {totalCount} milestones completed today
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 self-start sm:self-center">
            <WaterLevelIndicator percentage={completionPct} />
          </div>
        </div>
      </div>

      {/* Add New Goal Form */}
      <form
        onSubmit={handleAddGoal}
        className={`p-4 sm:p-6 rounded-3xl ${cardClass} space-y-3.5`}
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            placeholder="Set a clear goal for today..."
            className="flex-1 h-12 px-5 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-xs sm:text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!titleInput.trim()}
            className="h-12 px-6 rounded-full bg-white hover:bg-white/85 disabled:opacity-40 text-xs sm:text-sm font-medium text-[#2f2f33] flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 shadow-sm"
          >
            <Plus size={16} />
            <span>Add Goal</span>
          </button>
        </div>

        {/* Category Selector Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {GOAL_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-8 px-3.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  active
                    ? "bg-white text-[#2f2f33] border-white"
                    : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.14] text-[#b9becf] hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </form>

      {/* Filter Tabs & Goals List */}
      <div className={`p-5 sm:p-6 rounded-3xl ${cardClass} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "all", label: `All (${totalCount})` },
              {
                id: "active",
                label: `Active (${totalCount - completedCount})`,
              },
              { id: "completed", label: `Completed (${completedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`h-9 px-4 rounded-full text-xs font-medium border transition cursor-pointer ${
                  filter === tab.id
                    ? "bg-white text-[#2f2f33] border-white"
                    : "bg-white/[0.06] border-white/[0.14] text-[#b9becf] hover:text-white hover:bg-white/[0.12]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={handleClearCompleted}
              className="h-9 px-4 rounded-full bg-white/[0.06] hover:bg-rose-500/15 border border-white/[0.14] hover:border-rose-400/35 text-xs font-medium text-[#b9becf] hover:text-rose-200 transition cursor-pointer"
            >
              Clear Completed
            </button>
          )}
        </div>

        {filteredGoals.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Sparkles size={24} className="mx-auto text-cyan-300/80" />
            <p className="text-sm text-[#b9becf]">
              No goals in this view. Add a milestone above to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredGoals.map((goal) => (
              <div
                key={goal.id}
                className={`group p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                  goal.completed
                    ? "bg-emerald-400/[0.08] border-emerald-300/35 opacity-80"
                    : "bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.12]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleGoal(goal.id)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                >
                  {goal.completed ? (
                    <CheckCircle2
                      size={20}
                      className="text-emerald-300 shrink-0"
                    />
                  ) : (
                    <Circle
                      size={20}
                      className="text-[#b9becf] group-hover:text-white shrink-0 transition"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium truncate ${
                        goal.completed
                          ? "line-through text-[#b9becf]"
                          : "text-[#eef0f6]"
                      }`}
                    >
                      {goal.title}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  {goal.category && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/[0.08] border border-white/[0.14] text-[11px] font-medium text-[#b9becf]">
                      <Flag size={10} />
                      <span>{goal.category}</span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteGoal(goal.id)}
                    title="Delete goal"
                    className="h-8 w-8 rounded-full text-[#b9becf] hover:text-rose-200 hover:bg-rose-500/15 flex items-center justify-center transition cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}