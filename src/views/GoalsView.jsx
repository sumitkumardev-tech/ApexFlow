import React, { useState } from "react";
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

export default function GoalsView() {
  const { goals = [], setGoals, isDarkMode } = useDashboard();

  const [titleInput, setTitleInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Coding");
  const [filter, setFilter] = useState("all"); // 'all' | 'active' | 'completed'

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
    ? "bg-[#0B0C12]/88 glass-ui border border-white/15 text-white shadow-2xl"
    : "bg-white/85 glass-ui-light border border-black/10 text-zinc-900 shadow-lg";

  return (
    <div className="max-w-4xl mx-auto space-y-5 pt-11 md:pt-0 pb-8 animate-fade-in">
      {/* Top Progress Overview Card (XP System Removed) */}
      <div className={`relative p-6 rounded-3xl ${cardClass} overflow-hidden`}>
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-85" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-fuchsia-500/20 border border-cyan-400/35 text-cyan-300">
              <Target size={24} />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400 bg-clip-text text-transparent">
                Daily Goals
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {completedCount} of {totalCount} milestones completed today
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <span className="px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-xs font-mono font-bold text-cyan-300">
              {completionPct}% Done
            </span>
          </div>
        </div>

        {/* Clean Progress Bar */}
        <div className="mt-4 w-full h-2.5 rounded-full bg-white/[0.06] border border-white/10 overflow-hidden">
          <div
            style={{ width: `${completionPct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 transition-all duration-500"
          />
        </div>
      </div>

      {/* Add New Goal Form */}
      <form
        onSubmit={handleAddGoal}
        className={`p-4 sm:p-5 rounded-3xl ${cardClass} space-y-3`}
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            placeholder="Set a clear goal for today..."
            className="flex-1 px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!titleInput.trim()}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:opacity-95 disabled:opacity-40 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 shadow-lg"
          >
            <Plus size={16} />
            <span>Add Goal</span>
          </button>
        </div>

        {/* Category Selector Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {GOAL_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-200"
                    : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </form>

      {/* Filter Tabs & Goals List */}
      <div className={`p-5 rounded-3xl ${cardClass} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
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
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  filter === tab.id
                    ? "bg-indigo-500/20 border-indigo-400/50 text-indigo-200"
                    : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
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
              className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 text-[11px] font-semibold text-zinc-400 hover:text-rose-300 transition cursor-pointer"
            >
              Clear Completed
            </button>
          )}
        </div>

        {filteredGoals.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Sparkles size={24} className="mx-auto text-cyan-400/60" />
            <p className="text-xs text-zinc-400">
              No goals in this view. Add a milestone above to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredGoals.map((goal) => (
              <div
                key={goal.id}
                className={`group p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                  goal.completed
                    ? "bg-emerald-500/[0.06] border-emerald-400/25 opacity-75"
                    : "bg-white/[0.03] hover:bg-white/[0.06] border-white/10"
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
                      className="text-emerald-400 shrink-0"
                    />
                  ) : (
                    <Circle
                      size={20}
                      className="text-zinc-500 group-hover:text-cyan-300 shrink-0 transition"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs sm:text-sm font-semibold truncate ${
                        goal.completed
                          ? "line-through text-zinc-400"
                          : "text-zinc-100"
                      }`}
                    >
                      {goal.title}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  {goal.category && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[10px] font-mono text-cyan-300">
                      <Flag size={10} />
                      <span>{goal.category}</span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteGoal(goal.id)}
                    title="Delete goal"
                    className="p-1.5 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/15 transition cursor-pointer"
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